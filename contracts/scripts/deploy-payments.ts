import assert from "node:assert/strict";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { artifacts, network } from "hardhat";
import { DEMO_BALANCE_RAW, PAYMENT_MODULE_ID, paymentDeployment } from "../ignition/modules/PaymentDeployment.js";

const outputDirectory = join("ignition", "deployments");

type DeploymentInput = {
  version: string;
  silverImage: string;
  goldImage: string;
  diamondImage: string;
  demoWallets: string[];
};

async function readSepoliaInput(): Promise<DeploymentInput> {
  const configPath = process.env.PAYMENT_DEPLOY_CONFIG;
  assert(configPath, "Set PAYMENT_DEPLOY_CONFIG to the approved public deployment JSON");
  const input: DeploymentInput = JSON.parse(await readFile(configPath, "utf8"));
  assert(input && typeof input.version === "string" && /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(input.version),
    "Provide a version using letters, digits, dots, underscores or hyphens");
  const images = [input.silverImage, input.goldImage, input.diamondImage];
  assert(images.every((image) => typeof image === "string" && /^ipfs:\/\/[^/?#\s]+(?:\/[^\s?#]+)?$/.test(image)),
    "Provide an IPFS image URI for Silver, Gold and Diamond");
  assert.equal(new Set(images).size, 3, "Provide three distinct IPFS image URIs");
  assert(Array.isArray(input.demoWallets) && input.demoWallets.length > 0 && input.demoWallets.length <= 1000,
    "Provide 1 to 1000 demo wallet addresses");
  return input;
}

const connection = await network.create();
try {
  const { ethers, ignition, networkName } = connection;
  const { chainId } = await ethers.provider.getNetwork();
  const local = connection.networkConfig.type === "edr-simulated" && chainId === 31337n;
  assert(local || (networkName === "sepolia" && chainId === 11155111n), "Use a local simulation or Sepolia");
  const [deployer, customer, otherCustomer, merchant, emptyWallet] = await ethers.getSigners();
  assert(deployer, "Configure the deployer account before running this script");

  const input: DeploymentInput = local
    ? {
      version: "local",
      silverImage: "ipfs://local-test-silver",
      goldImage: "ipfs://local-test-gold",
      diamondImage: "ipfs://local-test-diamond",
      demoWallets: [customer.address, otherCustomer.address],
    }
    : await readSepoliaInput();
  const demoWallets = input.demoWallets.map((wallet) => ethers.getAddress(wallet));
  assert.equal(new Set(demoWallets).size, demoWallets.length, "Duplicate demo wallet");
  assert(!demoWallets.includes(ethers.ZeroAddress) && !demoWallets.includes(deployer.address),
    "Demo wallets must be nonzero addresses other than the deployer");

  const { version, silverImage, goldImage, diamondImage } = input;
  const deploymentId = `payments-${chainId}-${version}`;
  const module = paymentDeployment(demoWallets.length);
  const { token, loyalty, gateway } = await ignition.deploy(module, {
    deploymentId,
    defaultSender: deployer.address,
    parameters: {
      [PAYMENT_MODULE_ID]: {
        silverImage,
        goldImage,
        diamondImage,
        ...Object.fromEntries(demoWallets.map((wallet, index) => [`demoWallet${index}`, wallet])),
      },
    },
  });

  const gatewayAddress = await gateway.getAddress();
  assert.equal(await token.decimals(), 2n);
  assert.equal(await token.totalSupply(), 1_000_000_000n);
  assert.equal(await gateway.myUsd(), await token.getAddress());
  assert.equal(await gateway.loyalty(), await loyalty.getAddress());
  assert(await loyalty.hasRole(await loyalty.MINTER_ROLE(), gatewayAddress), "Gateway has no MINTER_ROLE");

  const buildContractEntry = async (name: string, address: string) => ({
    address,
    abi: (await artifacts.readArtifact(name)).abi,
  });
  const contracts = {
    MyUSD: await buildContractEntry("MyUSD", await token.getAddress()),
    MyUSDLoyaltyNFT: await buildContractEntry("MyUSDLoyaltyNFT", await loyalty.getAddress()),
    PaymentGateway: await buildContractEntry("PaymentGateway", gatewayAddress),
  };

  let evidence: object;
  if (local) {
    for (const wallet of demoWallets) assert.equal(await token.balanceOf(wallet), DEMO_BALANCE_RAW);
    assert.equal(await token.balanceOf(emptyWallet.address), 0n);
    const merchantGateway = await ethers.getContractAt("PaymentGateway", gatewayAddress, merchant);
    const customerGateway = await ethers.getContractAt("PaymentGateway", gatewayAddress, customer);
    const customerToken = await ethers.getContractAt("MyUSD", contracts.MyUSD.address, customer);
    const orderId = "EPIC02-LOCAL-SMOKE";
    const create = await (await merchantGateway.createInvoice(orderId, 12_000n)).wait();
    const invoiceId = await gateway.findInvoiceId(merchant.address, orderId);
    const [, , paidRaw] = await gateway.quoteInvoice(invoiceId, customer.address);
    const approve = await (await customerToken.approve(gatewayAddress, paidRaw)).wait();
    const pay = await (await customerGateway.payInvoice(invoiceId, paidRaw)).wait();
    const tokenId = await loyalty.rewardTokenId(gatewayAddress, invoiceId);
    assert(create && approve && pay && tokenId > 0n);
    assert.equal(await loyalty.ownerOf(tokenId), customer.address);
    assert.equal(await token.balanceOf(customer.address), DEMO_BALANCE_RAW - paidRaw);
    const withdraw = await (await merchantGateway.withdrawFunds(invoiceId)).wait();
    assert(withdraw);
    assert.equal((await gateway.getInvoice(invoiceId)).status, 2n);
    assert.equal(await token.balanceOf(merchant.address), paidRaw);
    evidence = {
      smoke: {
        invoiceId: invoiceId.toString(), paidRaw: paidRaw.toString(), tokenId: tokenId.toString(),
        create: create.hash, approve: approve.hash, pay: pay.hash, withdraw: withdraw.hash,
      },
    };
  } else {
    // Ignition persists confirmed transactions on HTTP networks, including resumed deployments.
    const journalPath = join(outputDirectory, deploymentId, "journal.jsonl");
    const journal = await readFile(journalPath, "utf8");
    const confirmed = new Map<string, string>();
    for (const line of journal.trim().split(/\r?\n/)) {
      const event = JSON.parse(line);
      if (event.type === "TRANSACTION_CONFIRM") confirmed.set(event.futureId, event.hash);
    }

    const readEvidence = async (future: string, deployedAddress?: string) => {
      const hash = confirmed.get(`${PAYMENT_MODULE_ID}#${future}`);
      assert(hash, `Missing confirmed Ignition transaction for ${future}`);
      const receipt = await ethers.provider.getTransactionReceipt(hash);
      assert(receipt?.status === 1, `No successful Sepolia receipt for ${future}`);
      if (deployedAddress !== undefined) assert.equal(receipt.contractAddress, deployedAddress);
      return { hash, blockNumber: receipt.blockNumber };
    };

    const gatewayDeployment = await readEvidence("PaymentGateway", gatewayAddress);
    evidence = {
      gatewayDeploymentBlock: gatewayDeployment.blockNumber,
      transactions: {
        MyUSD: await readEvidence("MyUSD", contracts.MyUSD.address),
        MyUSDLoyaltyNFT: await readEvidence("MyUSDLoyaltyNFT", contracts.MyUSDLoyaltyNFT.address),
        PaymentGateway: gatewayDeployment,
        grantGatewayMinter: await readEvidence("GrantGatewayMinter"),
        fundDemoWallets: await Promise.all(demoWallets.map(async (wallet, index) => ({
          wallet,
          ...await readEvidence(`FundDemoWallet${index}`),
        }))),
      },
    };
  }

  const manifest = {
    version,
    network: networkName,
    chainId: Number(chainId),
    environment: local ? "local-simulation" : "sepolia",
    deployer: deployer.address,
    contracts,
    nftImages: { silver: silverImage, gold: goldImage, diamond: diamondImage },
    demoWallets,
    evidence,
  };
  const manifestPath = join(outputDirectory, `${deploymentId}.manifest.json`);
  const tempPath = `${manifestPath}.${process.pid}.tmp`;
  await mkdir(outputDirectory, { recursive: true });
  await writeFile(tempPath, `${JSON.stringify(manifest, null, 2)}\n`, { flag: "wx" });
  await rename(tempPath, manifestPath);
  console.log(JSON.stringify({ manifest: manifestPath, environment: manifest.environment, evidence }, null, 2));
} finally {
  await connection.close();
}
