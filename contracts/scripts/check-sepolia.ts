import assert from "node:assert/strict";
import { JsonRpcProvider, Wallet, formatEther } from "ethers";
import { readSepoliaInput } from "./deployment-input.js";

// Read-only: no signing or broadcasting transactions.
async function main() {
  const missing = ["SEPOLIA_RPC_URL", "SEPOLIA_PRIVATE_KEY", "PAYMENT_DEPLOY_CONFIG"]
    .filter((key) => !process.env[key]);
  if (missing.length) {
    console.error(`Not ready: set ${missing.join(", ")} in contracts/.env`);
    process.exitCode = 1;
    return;
  }
  const input = await readSepoliaInput();
  const provider = new JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
  try {
    const wallet = new Wallet(process.env.SEPOLIA_PRIVATE_KEY!);
    const chain = await provider.getNetwork();
    assert.equal(chain.chainId, 11155111n, "RPC must point to Sepolia");
    assert(!input.demoWallets.includes(wallet.address), "Deployer cannot be a demo wallet");
    const balance = await provider.getBalance(wallet.address);
    assert(balance > 0n, "Deployer needs Sepolia ETH for gas");
    console.log(JSON.stringify({ readyForReview: true, chainId: Number(chain.chainId),
      deployer: wallet.address, balanceETH: formatEther(balance), version: input.version,
      demoWallets: input.demoWallets.length,
      note: "No transaction sent. Verify image CIDs and budget before deploy." }, null, 2));
  } finally {
    provider.destroy();
  }
}
try { await main(); } catch {
  console.error("Preflight failed: check config, wallet, Sepolia RPC and ETH balance. No transaction sent.");
  process.exitCode = 1;
}
