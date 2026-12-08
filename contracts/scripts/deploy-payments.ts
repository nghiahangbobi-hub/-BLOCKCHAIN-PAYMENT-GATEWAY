import assert from "node:assert/strict";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { artifacts, network } from "hardhat";
import { DEMO_BALANCE_RAW, PAYMENT_MODULE_ID, paymentDeployment } from "../ignition/modules/PaymentDeployment.js";

import { readSepoliaInput, type DeploymentInput } from "./deployment-input.js";

const outputDirectory = join("ignition", "deployments");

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
    const secondCreate = await (await merchantGateway.createInvoice("EPIC01-LOYALTY-SMOKE", 12_000n)).wait();
    const secondId = await gateway.findInvoiceId(merchant.address, "EPIC01-LOYALTY-SMOKE");
    const [, discountRaw, secondPaidRaw] = await gateway.quoteInvoice(secondId, customer.address);
    assert.equal(discountRaw, 1_200n);
    assert.equal(secondPaidRaw, 10_800n);
    const secondApprove = await (await customerToken.approve(gatewayAddress, secondPaidRaw)).wait();
    const secondPay = await (await customerGateway.payInvoice(secondId, secondPaidRaw)).wait();
    const secondWithdraw = await (await merchantGateway.withdrawFunds(secondId)).wait();
    assert(secondCreate && secondApprove && secondPay && secondWithdraw);
    assert.equal(await loyalty.balanceOf(customer.address), 2n);
    assert.equal(await token.balanceOf(merchant.address), 22_800n);
    assert.equal(await token.balanceOf(customer.address), DEMO_BALANCE_RAW - 22_800n);
    assert.equal(await token.balanceOf(gatewayAddress), 0n);
    // Read both historical invoices after withdrawal, including the first invoice
    // after its reward has changed the customer's discount.
    const paidEvent = gateway.interface.getEvent("InvoicePaid");
    assert(paidEvent, "Compiled Gateway ABI is missing InvoicePaid");
    const paymentSnapshot = async (id: bigint, receipt: typeof pay, expectedPaid: bigint) => {
      assert.equal(receipt.status, 1);
      const logs = receipt.logs.filter((log) =>
        log.address === gatewayAddress && log.topics[0] === paidEvent.topicHash);
      assert.equal(logs.length, 1, "Expected one InvoicePaid from this Gateway");
      const [log] = logs;
      const event = gateway.interface.decodeEventLog(paidEvent, log.data, log.topics);
      const invoice = await gateway.getInvoice(id);
      assert.equal(invoice.status, 2n);
      assert.equal(invoice.merchant, merchant.address);
      assert.equal(invoice.customer, customer.address);
      assert.equal(invoice.amount, 12_000n);
      assert.equal(invoice.paidAmount, expectedPaid);
      assert.equal(invoice.discountAmount, invoice.amount - expectedPaid);
      assert.deepEqual(Array.from(event), [
        id, invoice.merchant, invoice.customer, invoice.amount, invoice.discountAmount, invoice.paidAmount,
      ]);
      const block = await receipt.getBlock();
      return {
        blockNumber: receipt.blockNumber, blockHash: receipt.blockHash, blockTimestamp: block.timestamp,
        transactionIndex: log.transactionIndex, logIndex: log.index, topics: log.topics, data: log.data,
        merchant: invoice.merchant, customer: invoice.customer, originalRaw: invoice.amount.toString(),
        discountRaw: invoice.discountAmount.toString(), paidRaw: invoice.paidAmount.toString(),
      };
    };
    evidence = {
      smoke: {
        invoiceId: invoiceId.toString(), paidRaw: paidRaw.toString(), tokenId: tokenId.toString(),
        create: create.hash, approve: approve.hash, pay: pay.hash, withdraw: withdraw.hash,
        snapshot: await paymentSnapshot(invoiceId, pay, paidRaw),
      },
      discountedPayment: { invoiceId: secondId.toString(), originalRaw: "12000",
        discountRaw: discountRaw.toString(), paidRaw: secondPaidRaw.toString(),
        create: secondCreate.hash, approve: secondApprove.hash, pay: secondPay.hash, withdraw: secondWithdraw.hash,
        snapshot: await paymentSnapshot(secondId, secondPay, secondPaidRaw) },
      balances: { customerNFTs: "2", merchantMyUSD: "228.00", gatewayMyUSD: "0.00" },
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
