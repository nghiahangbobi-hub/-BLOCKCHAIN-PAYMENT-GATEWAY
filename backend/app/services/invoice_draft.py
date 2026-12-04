"""BPG-15 draft arithmetic and immutable snapshots, without UI/ABI/storage.

These are internal types, not an agreed API or persistence schema. Quantity
business rules remain TBD; parsing a finite decimal here does not approve a
quantity for submission. No token decimals, discount or exchange rate is assumed.
"""

from dataclasses import dataclass, replace
from decimal import Decimal, InvalidOperation
from fractions import Fraction


class DraftValidationError(ValueError):
    """The draft violates a known rule or cannot be calculated safely."""


class MoneyPrecisionError(DraftValidationError):
    """MyUSD input or the invoice amount needs more than two decimal places."""


class AmountMismatch(DraftValidationError):
    """The declared invoice amount differs from the exact sum of its items."""


def _decimal(value: str | int | Decimal) -> Decimal:
    # Floats may already contain binary rounding error. This is an internal
    # representation choice, not a public request/JSON type decision.
    if isinstance(value, bool) or not isinstance(value, (str, int, Decimal)):
        raise DraftValidationError("Use an exact decimal value, not a float or boolean.")
    try:
        result = value if isinstance(value, Decimal) else Decimal(value)
    except (InvalidOperation, ValueError):
        raise DraftValidationError("The value is not a valid decimal.") from None
    if not result.is_finite():
        raise DraftValidationError("The value must be finite.")
    return result


def parse_myusd(value: str | int | Decimal) -> Decimal:
    """Enforce the accepted input precision; never silently round user input."""
    result = _decimal(value)
    if result.as_tuple().exponent < -2:
        raise MoneyPrecisionError("MyUSD input allows at most two decimal places.")
    return result


def _exact_decimal(value: Fraction) -> Decimal:
    """Convert sums/products of finite decimals without the global context.

    A decimal's reduced denominator contains only factors 2 and 5. Constructing
    a Decimal tuple avoids rounding even when the caller uses low precision.
    """
    denominator = value.denominator
    twos = fives = 0
    while denominator % 2 == 0:
        denominator //= 2
        twos += 1
    while denominator % 5 == 0:
        denominator //= 5
        fives += 1
    if denominator != 1:
        raise DraftValidationError("The total does not have a finite decimal representation.")
    places = max(twos, fives)
    coefficient = value.numerator * (10 ** places // value.denominator)
    digits = tuple(int(digit) for digit in str(abs(coefficient)))
    return Decimal((int(coefficient < 0), digits, -places))


@dataclass(frozen=True)
class DraftLineItem:
    label: str
    quantity: Decimal
    unit_price: Decimal

    def __post_init__(self):
        if not isinstance(self.label, str):
            raise DraftValidationError("An item label must be text.")
        object.__setattr__(self, "quantity", _decimal(self.quantity))
        object.__setattr__(self, "unit_price", parse_myusd(self.unit_price))

    @property
    def total(self) -> Decimal:
        return _exact_decimal(Fraction(self.quantity) * Fraction(self.unit_price))


@dataclass(frozen=True)
class DraftSnapshot:
    """Captured draft only: not persisted, signed, submitted or chain-verified."""

    order_id: str
    items: tuple[DraftLineItem, ...]
    amount: Decimal


@dataclass(frozen=True)
class InvoiceDraft:
    order_id: str = ""
    items: tuple[DraftLineItem, ...] = ()

    def __post_init__(self):
        if not isinstance(self.order_id, str):
            raise DraftValidationError("Order ID must be text in this internal draft.")
        try:
            items = tuple(self.items)
        except TypeError:
            raise DraftValidationError("Items must be a collection of draft line items.") from None
        if not all(isinstance(item, DraftLineItem) for item in items):
            raise DraftValidationError("Items must contain only draft line items.")
        # Detach from caller-owned lists. Items themselves are immutable as well.
        object.__setattr__(self, "items", items)

    def with_order_id(self, order_id: str) -> "InvoiceDraft":
        # Do not strip/case-fold or invent Order ID length/charset restrictions.
        return replace(self, order_id=order_id)

    def add_item(self, item: DraftLineItem) -> "InvoiceDraft":
        return replace(self, items=(*self.items, item))

    def replace_item(self, index: int, item: DraftLineItem) -> "InvoiceDraft":
        items = list(self.items)
        items[index] = item
        return replace(self, items=tuple(items))

    def remove_item(self, index: int) -> "InvoiceDraft":
        items = list(self.items)
        del items[index]
        return replace(self, items=tuple(items))

    @property
    def total(self) -> Decimal:
        # No float arithmetic and no per-line or invoice rounding.
        return _exact_decimal(sum(
            (Fraction(item.quantity) * Fraction(item.unit_price) for item in self.items),
            Fraction(0),
        ))

    def capture_snapshot(self, invoice_amount: str | int | Decimal) -> DraftSnapshot:
        """Check only known Order ID/amount rules and capture immutable data.

        The future submission flow must separately apply the agreed quantity
        policy, check Merchant/chain/gateway and Order ID availability, persist
        this snapshot, and then ask the wallet to sign. This method does none
        of those operations and cannot certify readiness or on-chain creation.
        """
        if not self.order_id:
            raise DraftValidationError("Order ID has not been provided.")
        expected = parse_myusd(invoice_amount)
        total = self.total
        if total <= 0 or expected <= 0:
            raise DraftValidationError("The invoice amount must be greater than zero.")
        if total != expected:
            raise AmountMismatch("The invoice amount must equal the exact item total.")
        return DraftSnapshot(self.order_id, self.items, total)
