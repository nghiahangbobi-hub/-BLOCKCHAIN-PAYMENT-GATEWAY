"""BPG-15 known draft rules; no UI, database, quantity policy or chain evidence."""

from dataclasses import FrozenInstanceError
from decimal import Decimal, localcontext

import pytest

from app.services.invoice_draft import (
    AmountMismatch,
    DraftLineItem,
    DraftValidationError,
    InvoiceDraft,
    MoneyPrecisionError,
    parse_myusd,
)


def item(quantity="1", price="1.00", label="Fixture item"):
    # Quantities are arithmetic fixtures, not an accepted quantity policy.
    return DraftLineItem(label, quantity, price)


def test_manage_order_and_items_without_mutating_previous_draft():
    original = InvoiceDraft()
    added = original.with_order_id("Order-A").add_item(item("2", "10.25"))
    added = added.add_item(item("1", "0.50", "Second"))
    assert added.total == Decimal("21.00")
    changed = added.replace_item(0, item("3", "10.25"))
    assert changed.total == Decimal("31.25")
    removed = changed.remove_item(1)
    assert removed.total == Decimal("30.75")
    assert added.total == Decimal("21.00")
    assert original.order_id == ""
    assert original.items == ()


def test_decimal_total_avoids_binary_float_error():
    draft = InvoiceDraft("Order", (item(price="0.10"), item(price="0.20")))
    assert draft.total == Decimal("0.30")
    assert draft.capture_snapshot("0.30").amount == Decimal("0.30")


@pytest.mark.parametrize("value", ["1", "1.2", "1.23", Decimal("100.05"), 2])
def test_accepts_at_most_two_money_decimal_places(value):
    assert parse_myusd(value) == Decimal(value)


@pytest.mark.parametrize("value", ["1.234", "1.230", "0.001", Decimal("2.000")])
def test_rejects_extra_money_input_places_without_rounding(value):
    with pytest.raises(MoneyPrecisionError):
        parse_myusd(value)
    with pytest.raises(MoneyPrecisionError):
        item(price=value)


@pytest.mark.parametrize("value", [0.1, True, None, "NaN", "Infinity", "-Infinity", "not-money"])
def test_rejects_inexact_or_nonfinite_values(value):
    with pytest.raises(DraftValidationError):
        parse_myusd(value)


def test_mismatched_amount_is_not_silently_replaced():
    draft = InvoiceDraft("Order", (item("2", "10.00"),))
    with pytest.raises(AmountMismatch):
        draft.capture_snapshot("19.99")
    assert draft.total == Decimal("20")


def test_invoice_amount_must_be_positive():
    for draft, declared in [
        (InvoiceDraft("Order"), "0"),
        (InvoiceDraft("Order", (item(price="0"),)), "0"),
        (InvoiceDraft("Order", (item(price="-1"),)), "-1"),
    ]:
        with pytest.raises(DraftValidationError):
            draft.capture_snapshot(declared)


def test_quantity_math_is_not_silently_rounded_or_restricted_to_integers():
    # Business acceptance of fractional quantities is TBD. Test exact math only.
    draft = InvoiceDraft("Order", (item("0.5", "0.01"),))
    assert draft.total == Decimal("0.005")
    with pytest.raises(AmountMismatch):
        draft.capture_snapshot("0.01")
    with pytest.raises(MoneyPrecisionError):
        draft.capture_snapshot("0.005")


def test_sum_is_exact_before_any_precision_validation():
    draft = InvoiceDraft("Order", (item("0.5", "0.01"), item("0.5", "0.01")))
    assert draft.total == Decimal("0.01")
    assert draft.capture_snapshot("0.01").amount == Decimal("0.01")


def test_large_values_and_global_decimal_context_do_not_round_total():
    with localcontext() as context:
        context.prec = 3
        draft = InvoiceDraft("Order", (item("3", "123456789012345678901234567890.12"),))
        assert draft.total == Decimal("370370367037037036703703703670.36")
        assert draft.capture_snapshot("370370367037037036703703703670.36").amount == draft.total


def test_snapshot_survives_later_edits_and_caller_list_changes():
    caller_items = [item("2", "3.25")]
    draft = InvoiceDraft("Original", caller_items)
    snapshot = draft.capture_snapshot("6.50")
    caller_items.clear()
    edited = draft.with_order_id("New").replace_item(0, item("1", "99.99"))
    assert snapshot.order_id == "Original"
    assert snapshot.amount == Decimal("6.50")
    assert snapshot.items[0].quantity == Decimal("2")
    assert edited.total == Decimal("99.99")
    with pytest.raises(FrozenInstanceError):
        snapshot.order_id = "Changed"
    with pytest.raises(FrozenInstanceError):
        snapshot.items[0].quantity = Decimal("9")


def test_order_id_is_preserved_without_unapproved_length_or_charset_rules():
    order_id = "  Đơn/長-" + "x" * 60
    snapshot = InvoiceDraft(order_id, (item(),)).capture_snapshot("1")
    assert snapshot.order_id == order_id
    with pytest.raises(DraftValidationError):
        InvoiceDraft(items=(item(),)).capture_snapshot("1")


def test_invalid_edit_does_not_change_original():
    draft = InvoiceDraft("Order", (item(),))
    with pytest.raises(IndexError):
        draft.remove_item(2)
    with pytest.raises(DraftValidationError):
        draft.replace_item(0, "not-an-item")
    assert draft.total == Decimal("1")


@pytest.mark.parametrize("quantity", [True, 0.1, "NaN", "Infinity"])
def test_quantity_parser_only_accepts_exact_finite_numbers(quantity):
    with pytest.raises(DraftValidationError):
        item(quantity=quantity)
