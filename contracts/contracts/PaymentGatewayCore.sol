// SPDX-License-Identifier: MIT
pragma solidity ^0.8.34;

/// @notice Invoice state and accounting. Token transfer and rewards belong in a derived Gateway.
abstract contract PaymentGatewayCore {
    enum InvoiceStatus { Unpaid, Paid, Withdrawn }

    struct Invoice {
        address merchant;
        string orderId;
        uint256 amount;
        InvoiceStatus status;
        address customer;
        uint256 discountAmount;
        uint256 paidAmount;
    }

    uint256 public invoiceCount;
    mapping(uint256 => Invoice) private invoices;
    mapping(address => mapping(bytes32 => uint256)) private orderInvoices;

    error EmptyOrderId();
    error InvalidAmount();
    error DuplicateOrder();
    error InvoiceNotFound();
    error InvoiceNotUnpaid();
    error InvalidPayment();
    error UnauthorizedMerchant();
    error InvoiceNotPaid();

    event InvoiceCreated(uint256 indexed invoiceId, address indexed merchant, string orderId, uint256 amount);
    event InvoicePaid(
        uint256 indexed invoiceId,
        address indexed merchant,
        address indexed customer,
        uint256 originalAmount,
        uint256 discountAmount,
        uint256 paidAmount
    );
    event FundsWithdrawn(uint256 indexed invoiceId, address indexed merchant, uint256 amount);

    /// @param amount MyUSD raw units, where 100 raw = 1 MyUSD.
    function createInvoice(string calldata orderId, uint256 amount) external returns (uint256 invoiceId) {
        if (bytes(orderId).length == 0) revert EmptyOrderId();
        if (amount == 0) revert InvalidAmount();
        bytes32 orderKey = keccak256(bytes(orderId));
        if (orderInvoices[msg.sender][orderKey] != 0) revert DuplicateOrder();

        invoiceId = ++invoiceCount;
        invoices[invoiceId] = Invoice({
            merchant: msg.sender,
            orderId: orderId,
            amount: amount,
            status: InvoiceStatus.Unpaid,
            customer: address(0),
            discountAmount: 0,
            paidAmount: 0
        });
        orderInvoices[msg.sender][orderKey] = invoiceId;
        emit InvoiceCreated(invoiceId, msg.sender, orderId, amount);
    }

    function getInvoice(uint256 invoiceId) external view returns (Invoice memory) {
        return _invoice(invoiceId);
    }

    /// @return invoiceId Zero when this merchant has never used this exact order ID.
    function findInvoiceId(address merchant, string calldata orderId) external view returns (uint256 invoiceId) {
        return orderInvoices[merchant][keccak256(bytes(orderId))];
    }

    function withdrawableAmount(uint256 invoiceId) external view returns (uint256) {
        Invoice storage invoice = _invoice(invoiceId);
        return invoice.status == InvoiceStatus.Paid ? invoice.paidAmount : 0;
    }

    /// @dev Derived Gateway must compute the quote, transfer tokens and mint atomically.
    /// Historical amounts are immutable after the first successful call.
    function _recordPayment(uint256 invoiceId, address customer, uint256 discount, uint256 paid) internal {
        Invoice storage invoice = _invoice(invoiceId);
        if (invoice.status != InvoiceStatus.Unpaid) revert InvoiceNotUnpaid();
        if (customer == address(0) || discount > invoice.amount || paid == 0 || paid != invoice.amount - discount) {
            revert InvalidPayment();
        }
        invoice.customer = customer;
        invoice.discountAmount = discount;
        invoice.paidAmount = paid;
        invoice.status = InvoiceStatus.Paid;
        emit InvoicePaid(invoiceId, invoice.merchant, customer, invoice.amount, discount, paid);
    }

    /// @dev Call before the token transfer inside a guarded withdrawFunds implementation.
    /// A reverted transfer must revert this state change in the same transaction.
    function _recordWithdrawal(uint256 invoiceId) internal returns (uint256 amount) {
        Invoice storage invoice = _invoice(invoiceId);
        if (msg.sender != invoice.merchant) revert UnauthorizedMerchant();
        if (invoice.status != InvoiceStatus.Paid) revert InvoiceNotPaid();
        amount = invoice.paidAmount;
        invoice.status = InvoiceStatus.Withdrawn;
        emit FundsWithdrawn(invoiceId, invoice.merchant, amount);
    }

    function _invoice(uint256 invoiceId) internal view returns (Invoice storage invoice) {
        invoice = invoices[invoiceId];
        if (invoice.merchant == address(0)) revert InvoiceNotFound();
    }
}
