import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { getAddress, ZeroAddress } from "ethers";

export type DeploymentInput = {
  version: string;
  silverImage: string;
  goldImage: string;
  diamondImage: string;
  demoWallets: string[];
};

export function validateDeploymentInput(value: unknown): DeploymentInput {
  assert(value && typeof value === "object", "Deployment config must be an object");
  const input = value as DeploymentInput;
  assert(typeof input.version === "string" && /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(input.version),
    "Provide a version using letters, digits, dots, underscores or hyphens");
  const images = [input.silverImage, input.goldImage, input.diamondImage];
  assert(images.every((image) => typeof image === "string" && /^ipfs:\/\/[^/?#\s]+(?:\/[^\s?#]+)?$/.test(image)),
    "Provide an IPFS image URI for Silver, Gold and Diamond");
  assert(images.every((image) => !/^(?:REPLACE_|PLACEHOLDER(?:$|[-_])|local-test-)/i.test(image.slice(7).split("/")[0]!)),
    "Replace all placeholder image URIs with the approved IPFS image URIs before Sepolia deployment");
  assert.equal(new Set(images).size, 3, "Provide three distinct IPFS image URIs");
  assert(Array.isArray(input.demoWallets) && input.demoWallets.length > 0 && input.demoWallets.length <= 1000,
    "Provide 1 to 1000 demo wallet addresses");
  const wallets = input.demoWallets.map((wallet) => getAddress(wallet));
  assert(!wallets.includes(ZeroAddress), "Demo wallets must be nonzero");
  assert.equal(new Set(wallets).size, wallets.length, "Duplicate demo wallet");
  return { ...input, demoWallets: wallets };
}

export async function readSepoliaInput(): Promise<DeploymentInput> {
  const path = process.env.PAYMENT_DEPLOY_CONFIG;
  assert(path, "Set PAYMENT_DEPLOY_CONFIG to the approved public deployment JSON");
  return validateDeploymentInput(JSON.parse(await readFile(path, "utf8")));
}
