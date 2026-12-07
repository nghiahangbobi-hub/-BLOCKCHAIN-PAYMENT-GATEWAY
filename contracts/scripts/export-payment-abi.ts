import { mkdir, writeFile } from "node:fs/promises";
import { artifacts } from "hardhat";

await mkdir("abi", { recursive: true });
for (const name of ["MyUSD", "MyUSDLoyaltyNFT", "PaymentGateway"]) {
  const artifact = await artifacts.readArtifact(name);
  await writeFile(`abi/${name}.json`, JSON.stringify({ contractName: name,
    sourceName: artifact.sourceName, abi: artifact.abi }, null, 2) + "\n");
}
console.log("Exported MyUSD, MyUSDLoyaltyNFT and PaymentGateway ABI; deployment addresses come from the manifest.");
