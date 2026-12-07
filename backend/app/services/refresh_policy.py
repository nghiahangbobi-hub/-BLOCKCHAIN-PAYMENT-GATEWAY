"""BPG-18/36 pure refresh policy, not persistence or permission to send.

Inputs must already belong to the same trusted invoice/attempt context. The
caller supplies chain-read invoice status, never a status inferred from a tx.
These enums/results are internal Python values, not an agreed API schema.
"""

from dataclasses import dataclass
from enum import Enum

from app.services.invoice_reader import InvoiceStatus


class Operation(str, Enum):
    CREATE = "create"
    APPROVE = "approve"
    PAY = "pay"
    WITHDRAW = "withdraw"


class AttemptStatus(str, Enum):
    PENDING = "Pending"
    SUCCESS = "Success"
    FAILED = "Failed"
    REJECTED = "Rejected"
    UNKNOWN = "Unknown"


@dataclass(frozen=True)
class RefreshDecision:
    invoice_status: InvoiceStatus | None
    attempt_status: AttemptStatus
    resend_blocked: bool
    reason: str
    # Deliberately no send callback or automatic send branch.
    read_invoice: bool
    read_transaction: bool
    read_allowance: bool


def plan_refresh(
    operation: Operation,
    attempt_status: AttemptStatus,
    *,
    invoice_status: InvoiceStatus | None,
    has_invoice_reference: bool,
    has_transaction_hash: bool,
) -> RefreshDecision:
    """Plan reads and conservative resend guards without performing I/O.

    False resend_blocked only means no block established by this policy; it
    never authorizes a transaction. Wallet/network/owner/allowance/snapshot and
    contract checks remain required. Missing references are not fabricated.
    """
    if not isinstance(operation, Operation) or not isinstance(attempt_status, AttemptStatus):
        raise ValueError("An internal operation and attempt status are required.")
    if invoice_status is not None and not isinstance(invoice_status, InvoiceStatus):
        raise ValueError("Invoice status must come from a chain read or be unknown.")
    if type(has_invoice_reference) is not bool or type(has_transaction_hash) is not bool:
        raise ValueError("Reference availability must be explicit booleans.")
    if invoice_status is not None and not has_invoice_reference:
        raise ValueError("An invoice status requires an invoice reference.")

    # An unrelated failed attempt must not override a verified invoice state.
    completed = (
        operation is Operation.CREATE and has_invoice_reference
        or operation in (Operation.APPROVE, Operation.PAY)
        and invoice_status in (InvoiceStatus.PAID, InvoiceStatus.WITHDRAWN)
        or operation is Operation.WITHDRAW and invoice_status is InvoiceStatus.WITHDRAWN
    )
    if completed:
        blocked, reason = True, "already_completed"
    elif attempt_status in (AttemptStatus.PENDING, AttemptStatus.UNKNOWN):
        blocked, reason = True, "attempt_unresolved"
    elif attempt_status is AttemptStatus.SUCCESS:
        # A successful create without its ID needs lookup, not another create.
        # Approval success needs allowance/quote re-reading, never automatic pay.
        blocked, reason = True, "reconcile_success"
    elif operation is not Operation.CREATE and invoice_status is None:
        blocked, reason = True, "invoice_unresolved"
    elif operation is Operation.WITHDRAW and invoice_status is not InvoiceStatus.PAID:
        blocked, reason = True, "invoice_not_paid"
    else:
        blocked, reason = False, "requires_preflight"

    return RefreshDecision(
        invoice_status=invoice_status,
        attempt_status=attempt_status,
        resend_blocked=blocked,
        reason=reason,
        read_invoice=has_invoice_reference,
        read_transaction=has_transaction_hash,
        read_allowance=operation is Operation.APPROVE and has_invoice_reference,
    )
