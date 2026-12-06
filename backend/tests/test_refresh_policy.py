"""Local policy checks only; no chain, DB, wallet or recovery evidence."""

import pytest

from app.services.invoice_reader import InvoiceStatus as Invoice
from app.services.refresh_policy import AttemptStatus as Attempt, Operation, plan_refresh


def refresh(operation, attempt, invoice=Invoice.UNPAID, *, reference=True, tx_hash=True):
    return plan_refresh(
        operation, attempt, invoice_status=invoice,
        has_invoice_reference=reference, has_transaction_hash=tx_hash,
    )


@pytest.mark.parametrize("operation", list(Operation))
@pytest.mark.parametrize("attempt", [Attempt.PENDING, Attempt.UNKNOWN])
def test_unresolved_attempt_blocks_resend_without_changing_invoice(operation, attempt):
    result = refresh(operation, attempt)
    assert result.resend_blocked
    assert result.invoice_status is Invoice.UNPAID
    assert result.attempt_status is attempt


@pytest.mark.parametrize("operation", [Operation.APPROVE, Operation.PAY])
@pytest.mark.parametrize("invoice", [Invoice.PAID, Invoice.WITHDRAWN])
@pytest.mark.parametrize("attempt", list(Attempt))
def test_completed_payment_wins_over_attempt_result(operation, invoice, attempt):
    result = refresh(operation, attempt, invoice)
    assert result.resend_blocked
    assert result.invoice_status is invoice
    assert result.reason == "already_completed"


def test_approve_success_only_requests_reads_and_does_not_mark_paid():
    result = refresh(Operation.APPROVE, Attempt.SUCCESS)
    assert result.invoice_status is Invoice.UNPAID
    assert result.read_allowance and result.read_invoice and result.read_transaction
    assert result.resend_blocked


@pytest.mark.parametrize("operation", list(Operation))
def test_success_without_invoice_reference_does_not_fabricate_id_or_resend(operation):
    result = refresh(operation, Attempt.SUCCESS, None, reference=False, tx_hash=False)
    assert result.resend_blocked
    assert not result.read_invoice and not result.read_transaction
    assert result.invoice_status is None


def test_missing_hash_does_not_become_failed():
    result = refresh(Operation.PAY, Attempt.UNKNOWN, tx_hash=False)
    assert result.attempt_status is Attempt.UNKNOWN
    assert not result.read_transaction
    assert result.read_invoice and result.resend_blocked


@pytest.mark.parametrize("attempt", [Attempt.FAILED, Attempt.REJECTED])
def test_failed_or_rejected_pay_requires_explicit_preflight(attempt):
    result = refresh(Operation.PAY, attempt)
    assert not result.resend_blocked
    assert result.reason == "requires_preflight"
    assert result.invoice_status is Invoice.UNPAID


def test_withdraw_only_paid_and_not_already_withdrawn():
    assert refresh(Operation.WITHDRAW, Attempt.FAILED).resend_blocked
    assert refresh(Operation.WITHDRAW, Attempt.FAILED, Invoice.WITHDRAWN).resend_blocked
    assert not refresh(Operation.WITHDRAW, Attempt.FAILED, Invoice.PAID).resend_blocked


def test_create_reference_prevents_repeat_even_if_attempt_failed():
    assert refresh(Operation.CREATE, Attempt.FAILED).reason == "already_completed"


@pytest.mark.parametrize("operation", [Operation.PAY, Operation.APPROVE, Operation.WITHDRAW])
def test_no_invoice_evidence_blocks_preflight(operation):
    assert refresh(operation, Attempt.FAILED, None, reference=False).resend_blocked


def test_inconsistent_context_is_rejected():
    with pytest.raises(ValueError):
        refresh(Operation.PAY, Attempt.PENDING, reference=False)
    with pytest.raises(ValueError):
        refresh("pay", Attempt.PENDING)
    with pytest.raises(ValueError):
        refresh(Operation.PAY, "Success")
    with pytest.raises(ValueError):
        refresh(Operation.PAY, Attempt.PENDING, "Paid")
    with pytest.raises(ValueError):
        refresh(Operation.PAY, Attempt.PENDING, tx_hash=1)
