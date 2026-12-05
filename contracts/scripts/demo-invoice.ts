import assert from "node:assert/strict";
import { artifacts, network } from "hardhat";
import { mkdir, writeFile } from "node:fs/promises";

const connection = await network.create("hardhatMainnet");
try {
  const { ethers } = connection;
  const [merchant, otherMerchant] = await ethers.getSigners();
  const registry = await ethers.deployContract("InvoiceRegistry");
  await registry.waitForDeployment();
  const tx = await registry.createInvoice("DEMO-EPIC01", 12000n);
  await tx.wait();
  const id = await registry.findInvoiceId(merchant.address, "DEMO-EPIC01");
  const invoice = await registry.getInvoice(id);
  assert.equal(invoice.amount, 12000n);
  assert.equal(invoice.merchant, merchant.address);
  assert.equal(invoice.status, 0n);
  assert.equal(await registry.withdrawableAmount(id), 0n);

  let duplicateRejected = false;
  try {
    await registry.createInvoice("DEMO-EPIC01", 12000n);
  } catch {
    duplicateRejected = true;
  }
  assert.equal(duplicateRejected, true);
  await (await registry.connect(otherMerchant).createInvoice("DEMO-EPIC01", 12000n)).wait();
  assert.equal(await registry.invoiceCount(), 2n);

  const artifact = await artifacts.readArtifact("InvoiceRegistry");
  await mkdir("abi", { recursive: true });
  await writeFile("abi/InvoiceRegistry.json", JSON.stringify({
    stage: "EPIC-01 standalone create/read registry",
    contractName: artifact.contractName,
    sourceName: artifact.sourceName,
    abi: artifact.abi,
  }, null, 2) + "\n");
  console.log(JSON.stringify({
    environment: "Hardhat local simulated network",
    scope: "Create/read invoice registry, token settlement pending EPIC-02",
    registry: await registry.getAddress(),
    invoiceId: id.toString(),
    merchant: invoice.merchant,
    orderId: invoice.orderId,
    amountRaw: invoice.amount.toString(),
    amountMyUSD: "120.00",
    status: "Unpaid",
    transactionHash: tx.hash,
    duplicateRejected,
    sameOrderDifferentMerchantAllowed: true,
    abi: "abi/InvoiceRegistry.json",
  }, null, 2));
} finally {
  await connection.close();
}
