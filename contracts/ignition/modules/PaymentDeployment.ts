import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export const PAYMENT_MODULE_ID = "PaymentDeployment";
export const DEMO_BALANCE_RAW = 1_000_000n;

export function paymentDeployment(demoWalletCount: number) {
  return buildModule(PAYMENT_MODULE_ID, (m) => {
    const token = m.contract("MyUSD");
    const loyalty = m.contract("MyUSDLoyaltyNFT", [
      m.getParameter("silverImage"),
      m.getParameter("goldImage"),
      m.getParameter("diamondImage"),
    ]);
    const gateway = m.contract("PaymentGateway", [token, loyalty]);
    const minterRole = m.staticCall(loyalty, "MINTER_ROLE", []);
    const grant = m.call(loyalty, "grantRole", [minterRole, gateway], { id: "GrantGatewayMinter" });

    for (let index = 0; index < demoWalletCount; index++) {
      const wallet = m.getParameter(`demoWallet${index}`);
      m.call(token, "transfer", [wallet, DEMO_BALANCE_RAW], {
        id: `FundDemoWallet${index}`,
        after: [grant],
      });
    }

    return { token, loyalty, gateway };
  });
}
