// SPDX-License-Identifier: MIT
pragma solidity ^0.8.34;

import {Test} from "forge-std/Test.sol";
import {IAccessControl} from "@openzeppelin/contracts/access/IAccessControl.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IERC721Receiver} from "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";
import {MyUSD} from "./MyUSD.sol";
import {MyUSDLoyaltyNFT} from "./MyUSDLoyaltyNFT.sol";
import {PaymentGatewayCore} from "./PaymentGatewayCore.sol";
import {PaymentGateway} from "./PaymentGateway.sol";

contract ReenteringCustomer is IERC721Receiver {
    PaymentGateway private immutable gateway;
    uint256 private invoiceId;

    constructor(PaymentGateway target) {
        gateway = target;
    }

    function pay(MyUSD token, uint256 id) external {
        invoiceId = id;
        token.approve(address(gateway), 12_000);
        gateway.payInvoice(id, 12_000);
    }

    function onERC721Received(address, address, uint256, bytes calldata) external override returns (bytes4) {
        gateway.payInvoice(invoiceId, 12_000);
        return IERC721Receiver.onERC721Received.selector;
    }
}

contract PaymentGatewayTest is Test {
    address private constant MERCHANT = address(0xA11CE);
    address private constant CUSTOMER = address(0xB0B);
    address private constant EMPTY_WALLET = address(0xCAFE);
    uint256 private constant DEMO_BALANCE = 1_000_000;

    MyUSD private token;
    MyUSDLoyaltyNFT private loyalty;
    PaymentGateway private gateway;

    function setUp() public {
        token = new MyUSD();
        loyalty = new MyUSDLoyaltyNFT("ipfs://silver-test", "ipfs://gold-test", "ipfs://diamond-test");
        gateway = new PaymentGateway(token, loyalty);
        loyalty.grantRole(loyalty.MINTER_ROLE(), address(gateway));
        token.transfer(CUSTOMER, DEMO_BALANCE);
    }

    function test_PaymentMintsOnceAndMerchantWithdrawsExactlyThePaidAmount() public {
        uint256 id = _create("order", 12_000);
        vm.prank(CUSTOMER);
        token.approve(address(gateway), 15_000);
        vm.expectEmit(true, true, true, true, address(gateway));
        emit PaymentGatewayCore.InvoicePaid(id, MERCHANT, CUSTOMER, 12_000, 0, 12_000);
        vm.prank(CUSTOMER);
        gateway.payInvoice(id, 12_000);

        assertEq(token.balanceOf(CUSTOMER), DEMO_BALANCE - 12_000);
        assertEq(token.allowance(CUSTOMER, address(gateway)), 3_000);
        assertEq(token.balanceOf(address(gateway)), 12_000);
        assertEq(gateway.withdrawableAmount(id), 12_000);
        assertEq(loyalty.ownerOf(loyalty.rewardTokenId(address(gateway), id)), CUSTOMER);

        vm.expectRevert(PaymentGatewayCore.InvoiceNotUnpaid.selector);
        vm.prank(CUSTOMER);
        gateway.payInvoice(id, 12_000);
        vm.expectRevert(PaymentGatewayCore.UnauthorizedMerchant.selector);
        vm.prank(CUSTOMER);
        gateway.withdrawFunds(id);

        vm.expectEmit(true, true, false, true, address(gateway));
        emit PaymentGatewayCore.FundsWithdrawn(id, MERCHANT, 12_000);
        vm.prank(MERCHANT);
        gateway.withdrawFunds(id);
        assertEq(token.balanceOf(MERCHANT), 12_000);
        assertEq(token.balanceOf(address(gateway)), 0);
        assertEq(gateway.withdrawableAmount(id), 0);
        assertEq(uint256(gateway.getInvoice(id).status), uint256(PaymentGatewayCore.InvoiceStatus.Withdrawn));
        vm.expectRevert(PaymentGatewayCore.InvoiceNotPaid.selector);
        vm.prank(MERCHANT);
        gateway.withdrawFunds(id);
    }

    function test_RoundsFinalAmountHalfUpAndRetainsHistoricalAmounts() public {
        uint256 first = _create("reward", 12_000);
        _pay(first, 12_000);
        uint256 second = _create("rounded", 10_005);
        (uint256 original, uint256 discount, uint256 paid, uint16 bps) = gateway.quoteInvoice(second, CUSTOMER);
        assertEq(original, 10_005);
        assertEq(discount, 1_000);
        assertEq(paid, 9_005);
        assertEq(bps, 1_000);
        _pay(second, paid);

        PaymentGatewayCore.Invoice memory old = gateway.getInvoice(first);
        assertEq(old.paidAmount, 12_000);
        assertEq(old.discountAmount, 0);
        assertEq(gateway.getInvoice(second).discountAmount, 1_000);
        assertEq(loyalty.balanceOf(CUSTOMER), 1);
        vm.prank(MERCHANT);
        gateway.withdrawFunds(second);
        assertEq(token.balanceOf(MERCHANT), 9_005);
        assertEq(token.balanceOf(address(gateway)), 12_000);
    }

    function test_GatewayAppliesEachTierBeforeMintingTheCurrentReward() public {
        uint256[6] memory expectedPaid = [uint256(20_000), 18_000, 18_000, 17_000, 17_000, 16_000];
        for (uint256 count = 0; count < expectedPaid.length; ++count) {
            vm.prank(MERCHANT);
            uint256 id = gateway.createInvoice(string.concat("tier-", Strings.toString(count)), 20_000);
            (,, uint256 quote,) = gateway.quoteInvoice(id, CUSTOMER);
            assertEq(quote, expectedPaid[count]);
            _pay(id, quote);
            assertEq(loyalty.balanceOf(CUSTOMER), count + 1);
            assertEq(gateway.getInvoice(id).paidAmount, expectedPaid[count]);
        }
    }

    function test_TwoGatewaysCanRewardTheSameInvoiceIdUsingOneCollection() public {
        PaymentGateway secondGateway = new PaymentGateway(token, loyalty);
        loyalty.grantRole(loyalty.MINTER_ROLE(), address(secondGateway));
        uint256 firstId = _create("same-order", 12_000);
        vm.prank(MERCHANT);
        uint256 secondId = secondGateway.createInvoice("same-order", 12_000);
        assertEq(firstId, secondId);

        _pay(firstId, 12_000);
        vm.startPrank(CUSTOMER);
        token.approve(address(secondGateway), 10_800);
        secondGateway.payInvoice(secondId, 10_800);
        vm.stopPrank();
        assertEq(loyalty.rewardTokenId(address(gateway), firstId), 1);
        assertEq(loyalty.rewardTokenId(address(secondGateway), secondId), 2);
    }

    function test_RewardThresholdUsesActualPaymentAfterDiscount() public {
        _pay(_create("below", 9_999), 9_999);
        _pay(_create("at", 10_000), 10_000);
        assertEq(loyalty.balanceOf(CUSTOMER), 0);
        _pay(_create("above", 10_001), 10_001);
        _pay(_create("discounted-to-threshold", 11_111), 10_000);
        assertEq(loyalty.balanceOf(CUSTOMER), 1);
        _pay(_create("discounted-above-threshold", 11_112), 10_001);
        assertEq(loyalty.balanceOf(CUSTOMER), 2);
    }

    function test_QuoteChangesAfterAnotherRewardAndOldQuoteDoesNotCollect() public {
        uint256 target = _create("quoted-before-reward", 12_000);
        (,, uint256 oldQuote,) = gateway.quoteInvoice(target, CUSTOMER);
        _pay(_create("other-invoice", 12_000), 12_000);
        vm.prank(CUSTOMER);
        token.approve(address(gateway), oldQuote);

        vm.expectRevert(abi.encodeWithSelector(PaymentGateway.QuoteChanged.selector, oldQuote, 10_800));
        vm.prank(CUSTOMER);
        gateway.payInvoice(target, oldQuote);
        assertEq(token.allowance(CUSTOMER, address(gateway)), oldQuote);
        assertEq(token.balanceOf(address(gateway)), 12_000);
        assertEq(uint256(gateway.getInvoice(target).status), uint256(PaymentGatewayCore.InvoiceStatus.Unpaid));
    }

    function test_RejectsMissingInvoiceInsufficientBalanceAndInsufficientAllowance() public {
        vm.expectRevert(PaymentGatewayCore.InvoiceNotFound.selector);
        vm.prank(CUSTOMER);
        gateway.payInvoice(1, 100);
        uint256 id = _create("needs-funds", 100);
        vm.prank(EMPTY_WALLET);
        token.approve(address(gateway), 100);
        vm.expectRevert(abi.encodeWithSelector(PaymentGateway.InsufficientBalance.selector, 0, 100));
        vm.prank(EMPTY_WALLET);
        gateway.payInvoice(id, 100);
        vm.prank(CUSTOMER);
        token.approve(address(gateway), 99);
        vm.expectRevert(abi.encodeWithSelector(PaymentGateway.InsufficientAllowance.selector, 99, 100));
        vm.prank(CUSTOMER);
        gateway.payInvoice(id, 100);
        assertEq(token.balanceOf(address(gateway)), 0);
        assertEq(uint256(gateway.getInvoice(id).status), uint256(PaymentGatewayCore.InvoiceStatus.Unpaid));
    }

    function test_MintFailureRollsBackPaymentButLeavesEarlierApproval() public {
        uint256 id = _create("no-minter", 12_000);
        bytes32 role = loyalty.MINTER_ROLE();
        loyalty.revokeRole(role, address(gateway));
        vm.prank(CUSTOMER);
        token.approve(address(gateway), 15_000);
        vm.expectRevert(
            abi.encodeWithSelector(IAccessControl.AccessControlUnauthorizedAccount.selector, address(gateway), role)
        );
        vm.prank(CUSTOMER);
        gateway.payInvoice(id, 12_000);

        assertEq(token.balanceOf(CUSTOMER), DEMO_BALANCE);
        assertEq(token.balanceOf(address(gateway)), 0);
        assertEq(token.allowance(CUSTOMER, address(gateway)), 15_000);
        assertEq(loyalty.rewardTokenId(address(gateway), id), 0);
        PaymentGatewayCore.Invoice memory invoice = gateway.getInvoice(id);
        assertEq(uint256(invoice.status), uint256(PaymentGatewayCore.InvoiceStatus.Unpaid));
        assertEq(invoice.customer, address(0));
        assertEq(invoice.paidAmount, 0);
    }

    function test_RewardCallbackCannotReenterPayment() public {
        uint256 id = _create("receiver", 12_000);
        ReenteringCustomer receiver = new ReenteringCustomer(gateway);
        token.transfer(address(receiver), 12_000);
        vm.expectRevert(ReentrancyGuard.ReentrancyGuardReentrantCall.selector);
        receiver.pay(token, id);
        assertEq(token.balanceOf(address(receiver)), 12_000);
        assertEq(loyalty.balanceOf(address(receiver)), 0);
        assertEq(gateway.withdrawableAmount(id), 0);
    }

    function test_WithdrawalTransferFailureLeavesInvoicePaidAndRetryable() public {
        uint256 id = _create("withdraw-retry", 12_000);
        _pay(id, 12_000);
        bytes memory call = abi.encodeCall(IERC20.transfer, (MERCHANT, 12_000));
        bytes memory failure = abi.encodeWithSignature("Error(string)", "test transfer failure");
        vm.mockCallRevert(address(token), call, failure);
        vm.expectRevert(failure);
        vm.prank(MERCHANT);
        gateway.withdrawFunds(id);
        assertEq(gateway.withdrawableAmount(id), 12_000);
        assertEq(token.balanceOf(MERCHANT), 0);

        vm.clearMockedCalls();
        vm.prank(MERCHANT);
        gateway.withdrawFunds(id);
        assertEq(gateway.withdrawableAmount(id), 0);
        assertEq(token.balanceOf(MERCHANT), 12_000);
    }

    function test_MaximumRawInvoiceCanStillBeQuoted() public {
        uint256 id = _create("maximum", type(uint256).max);
        (,, uint256 standardPaid,) = gateway.quoteInvoice(id, CUSTOMER);
        assertEq(standardPaid, type(uint256).max);
        _pay(_create("silver", 12_000), 12_000);
        (, uint256 discount, uint256 paid,) = gateway.quoteInvoice(id, CUSTOMER);
        assertEq(discount, type(uint256).max / 10);
        assertEq(paid, type(uint256).max - discount);
    }

    function _create(string memory orderId, uint256 amount) private returns (uint256) {
        vm.prank(MERCHANT);
        return gateway.createInvoice(orderId, amount);
    }

    function _pay(uint256 id, uint256 amount) private {
        vm.startPrank(CUSTOMER);
        token.approve(address(gateway), amount);
        gateway.payInvoice(id, amount);
        vm.stopPrank();
    }
}
