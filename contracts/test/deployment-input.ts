import assert from "node:assert/strict";
import { validateDeploymentInput } from "../scripts/deployment-input.js";

const valid = () => ({ version: "sepolia-v1", silverImage: "ipfs://silver", goldImage: "ipfs://gold",
  diamondImage: "ipfs://diamond", demoWallets: ["0x0000000000000000000000000000000000000001"] });
describe("Deployment config validation", function () {
  it("accepts a valid public config", function () { assert.equal(validateDeploymentInput(valid()).version, "sepolia-v1"); });
  it("rejects path traversal in deployment version", function () { assert.throws(() => validateDeploymentInput({ ...valid(), version: "../bad" })); });
  it("rejects missing or duplicate image URIs", function () {
    assert.throws(() => validateDeploymentInput({ ...valid(), goldImage: "" }));
    assert.throws(() => validateDeploymentInput({ ...valid(), goldImage: "ipfs://silver" }));
  });
  it("rejects template and local-demo images even with a real customer wallet", function () {
    for (const image of ["ipfs://REPLACE_SILVER_CID/image.png", "ipfs://placeholder/silver.png", "ipfs://local-test-silver"]) {
      assert.throws(() => validateDeploymentInput({ ...valid(), silverImage: image }), /placeholder/);
    }
  });
  it("allows placeholder wording in a filename under a real CID", function () {
    const silverImage = "ipfs://bafkreidvbhs33ighmljlvr7zbv2ywwzcmp5adtf4kqvlly67cy56bdtmve/placeholder.png";
    assert.equal(validateDeploymentInput({ ...valid(), silverImage }).silverImage, silverImage);
  });
  it("rejects invalid, zero or duplicate demo wallets", function () {
    for (const wallets of [["not-an-address"], ["0x" + "0".repeat(40)], [...valid().demoWallets, ...valid().demoWallets]]) {
      assert.throws(() => validateDeploymentInput({ ...valid(), demoWallets: wallets }));
    }
  });
});
