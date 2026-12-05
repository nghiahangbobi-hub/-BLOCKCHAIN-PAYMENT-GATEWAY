// SPDX-License-Identifier: MIT
pragma solidity ^0.8.34;

import {Test} from "forge-std/Test.sol";
import {PaymentGatewayCore} from "./PaymentGatewayCore.sol";
import {InvoiceRegistry} from "./InvoiceRegistry.sol";

// Test-only adapter: deliberately bypasses token settlement to exercise state invariants.
contract GatewayCoreHarness is PaymentGatewayCore {
    function recordPayment(uint256 id, address customer, uint256 discount, uint256 paid) external {
        _recordPayment(id, customer, discount, paid);
    }
    function recordWithdrawal(uint256 id) external returns (uint256) {
        return _recordWithdrawal(id);
    }
    function withdrawalThenRevert(uint256 id) external {
        _recordWithdrawal(id);
        revert("simulated token failure");
    }
    function paymentThenRevert(uint256 id, address customer) external {
        _recordPayment(id, customer, 0, 12000);
        revert("simulated mint failure");
    }
}

contract PaymentGatewayCoreTest is Test {
    GatewayCoreHarness gateway;
    address merchant = address(0xA11CE);
    address customer = address(0xB0B);
    address stranger = address(0xCAFE);
    uint256 id;

    function setUp() public {
        gateway = new GatewayCoreHarness();
        vm.prank(merchant);
        id = gateway.createInvoice("ORDER-1", 12000);
    }

    function test_InvoiceCreatedWithImmutableMerchantAndRawAmount() public view {
        PaymentGatewayCore.Invoice memory invoice = gateway.getInvoice(id);
        assertEq(id, 1);
        assertEq(gateway.invoiceCount(), 1);
        assertEq(invoice.merchant, merchant);
        assertEq(invoice.orderId, "ORDER-1");
        assertEq(invoice.amount, 12000);
        assertEq(uint256(invoice.status), 0);
        assertEq(gateway.findInvoiceId(merchant, "ORDER-1"), id);
        assertEq(gateway.withdrawableAmount(id), 0);
    }

    function test_RegistryCanCreateAndReadWithoutTokenContracts() public {
        InvoiceRegistry registry = new InvoiceRegistry();
        uint256 created = registry.createInvoice("REGISTRY", 1);
        assertEq(registry.getInvoice(created).amount, 1);
    }

    function test_CreationEventIdentifiesTheActualInvoice() public {
        vm.expectEmit(true, true, false, true, address(gateway));
        emit PaymentGatewayCore.InvoiceCreated(2, merchant, "ORDER-2", 10005);
        vm.prank(merchant);
        assertEq(gateway.createInvoice("ORDER-2", 10005), 2);
    }

    function test_PaymentAndWithdrawalEventsKeepHistoricalAmounts() public {
        vm.expectEmit(true, true, true, true, address(gateway));
        emit PaymentGatewayCore.InvoicePaid(id, merchant, customer, 12000, 1200, 10800);
        gateway.recordPayment(id, customer, 1200, 10800);
        vm.expectEmit(true, true, false, true, address(gateway));
        emit PaymentGatewayCore.FundsWithdrawn(id, merchant, 10800);
        vm.prank(merchant);
        gateway.recordWithdrawal(id);
    }

    function test_RejectsEmptyOrderAndZeroAmount() public {
        vm.expectRevert(PaymentGatewayCore.EmptyOrderId.selector);
        gateway.createInvoice("", 1);
        vm.expectRevert(PaymentGatewayCore.InvalidAmount.selector);
        gateway.createInvoice("ZERO", 0);
        assertEq(gateway.invoiceCount(), 1);
    }

    function test_DuplicateOrderRejectedOnlyForSameMerchant() public {
        vm.expectRevert(PaymentGatewayCore.DuplicateOrder.selector);
        vm.prank(merchant);
        gateway.createInvoice("ORDER-1", 1);
        vm.prank(stranger);
        assertEq(gateway.createInvoice("ORDER-1", 1), 2);
        assertEq(gateway.findInvoiceId(merchant, "MISSING"), 0);
    }

    function test_MissingInvoiceCannotBeReadPaidOrWithdrawn() public {
        vm.expectRevert(PaymentGatewayCore.InvoiceNotFound.selector);
        gateway.getInvoice(0);
        vm.expectRevert(PaymentGatewayCore.InvoiceNotFound.selector);
        gateway.recordPayment(99, customer, 0, 12000);
        vm.expectRevert(PaymentGatewayCore.InvoiceNotFound.selector);
        gateway.recordWithdrawal(99);
    }

    function test_RejectsInvalidPaymentAmountsAndCustomer() public {
        vm.expectRevert(PaymentGatewayCore.InvalidPayment.selector);
        gateway.recordPayment(id, customer, 0, 11999);
        vm.expectRevert(PaymentGatewayCore.InvalidPayment.selector);
        gateway.recordPayment(id, customer, 12001, 1);
        vm.expectRevert(PaymentGatewayCore.InvalidPayment.selector);
        gateway.recordPayment(id, customer, 12000, 0);
        vm.expectRevert(PaymentGatewayCore.InvalidPayment.selector);
        gateway.recordPayment(id, address(0), 0, 12000);
    }

    function test_PaymentSnapshotIsFrozenAndCannotBePaidTwice() public {
        gateway.recordPayment(id, customer, 1200, 10800);
        PaymentGatewayCore.Invoice memory invoice = gateway.getInvoice(id);
        assertEq(invoice.customer, customer);
        assertEq(invoice.discountAmount, 1200);
        assertEq(invoice.paidAmount, 10800);
        assertEq(invoice.merchant, merchant);
        assertEq(gateway.withdrawableAmount(id), 10800);
        vm.expectRevert(PaymentGatewayCore.InvoiceNotUnpaid.selector);
        gateway.recordPayment(id, stranger, 0, 12000);
    }

    function test_OnlyMerchantCanWithdrawPaidInvoiceOnce() public {
        vm.expectRevert(PaymentGatewayCore.InvoiceNotPaid.selector);
        vm.prank(merchant);
        gateway.recordWithdrawal(id);
        gateway.recordPayment(id, customer, 1200, 10800);
        vm.expectRevert(PaymentGatewayCore.UnauthorizedMerchant.selector);
        vm.prank(stranger);
        gateway.recordWithdrawal(id);
        vm.prank(merchant);
        assertEq(gateway.recordWithdrawal(id), 10800);
        assertEq(uint256(gateway.getInvoice(id).status), 2);
        assertEq(gateway.withdrawableAmount(id), 0);
        vm.expectRevert(PaymentGatewayCore.InvoiceNotPaid.selector);
        vm.prank(merchant);
        gateway.recordWithdrawal(id);
        vm.expectRevert(PaymentGatewayCore.InvoiceNotUnpaid.selector);
        gateway.recordPayment(id, customer, 0, 12000);
    }

    function test_ExternalFailureRollsBackAccounting() public {
        vm.expectRevert(bytes("simulated mint failure"));
        gateway.paymentThenRevert(id, customer);
        assertEq(uint256(gateway.getInvoice(id).status), 0);
        gateway.recordPayment(id, customer, 0, 12000);
        vm.expectRevert(bytes("simulated token failure"));
        vm.prank(merchant);
        gateway.withdrawalThenRevert(id);
        assertEq(gateway.withdrawableAmount(id), 12000);
    }

    function testFuzz_AmountAndDiscountConserveValue(uint256 amount, uint256 discount) public {
        amount = bound(amount, 1, type(uint256).max);
        discount = bound(discount, 0, amount - 1);
        uint256 fuzzId = gateway.createInvoice("FUZZ", amount);
        gateway.recordPayment(fuzzId, customer, discount, amount - discount);
        assertEq(gateway.withdrawableAmount(fuzzId), amount - discount);
    }
}
