// SPDX-License-Identifier: MIT
pragma solidity ^0.8.34;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {MyUSD} from "./MyUSD.sol";
import {MyUSDLoyaltyNFT} from "./MyUSDLoyaltyNFT.sol";
import {PaymentGatewayCore} from "./PaymentGatewayCore.sol";

/// @notice MyUSD settlement and Loyalty NFT rewards for invoices on this Gateway.
contract PaymentGateway is PaymentGatewayCore, ReentrancyGuard {
    using SafeERC20 for IERC20;

    uint256 private constant BPS_DENOMINATOR = 10_000;

    IERC20 public immutable myUsd;
    MyUSDLoyaltyNFT public immutable loyalty;

    error InvalidDependency(address dependency);
    error QuoteChanged(uint256 expectedPaidRaw, uint256 currentPaidRaw);
    error InsufficientBalance(uint256 available, uint256 required);
    error InsufficientAllowance(uint256 approved, uint256 required);
    error UnexpectedTokenReceipt(uint256 expected);

    constructor(MyUSD token, MyUSDLoyaltyNFT collection) {
        if (address(token).code.length == 0 || token.decimals() != 2) {
            revert InvalidDependency(address(token));
        }
        if (address(collection).code.length == 0) revert InvalidDependency(address(collection));
        myUsd = IERC20(address(token));
        loyalty = collection;
    }

    /// @notice Current quote for an Unpaid invoice; historical amounts are available via getInvoice.
    function quoteInvoice(uint256 invoiceId, address customer)
        public
        view
        returns (uint256 originalRaw, uint256 discountRaw, uint256 paidRaw, uint16 discountBps)
    {
        Invoice storage invoice = _invoice(invoiceId);
        if (invoice.status != InvoiceStatus.Unpaid) revert InvoiceNotUnpaid();
        originalRaw = invoice.amount;
        discountBps = loyalty.discountBps(customer);
        uint256 payableBps = BPS_DENOMINATOR - discountBps;

        // Full-precision division keeps the calculation safe for any uint256 invoice amount.
        paidRaw = Math.mulDiv(originalRaw, payableBps, BPS_DENOMINATOR);
        if (mulmod(originalRaw, payableBps, BPS_DENOMINATOR) >= BPS_DENOMINATOR / 2) ++paidRaw;
        discountRaw = originalRaw - paidRaw;
    }

    function payInvoice(uint256 invoiceId, uint256 expectedPaidRaw) external nonReentrant {
        (, uint256 discountRaw, uint256 paidRaw,) = quoteInvoice(invoiceId, msg.sender);
        if (paidRaw != expectedPaidRaw) revert QuoteChanged(expectedPaidRaw, paidRaw);

        uint256 balance = myUsd.balanceOf(msg.sender);
        if (balance < paidRaw) revert InsufficientBalance(balance, paidRaw);
        uint256 approved = myUsd.allowance(msg.sender, address(this));
        if (approved < paidRaw) revert InsufficientAllowance(approved, paidRaw);

        _recordPayment(invoiceId, msg.sender, discountRaw, paidRaw);
        uint256 previousBalance = myUsd.balanceOf(address(this));
        myUsd.safeTransferFrom(msg.sender, address(this), paidRaw);
        if (myUsd.balanceOf(address(this)) - previousBalance != paidRaw) revert UnexpectedTokenReceipt(paidRaw);

        if (paidRaw > loyalty.REWARD_THRESHOLD_RAW()) loyalty.mintReward(msg.sender, invoiceId, paidRaw);
    }

    function withdrawFunds(uint256 invoiceId) external nonReentrant {
        uint256 amount = _recordWithdrawal(invoiceId);
        myUsd.safeTransfer(msg.sender, amount);
    }
}
