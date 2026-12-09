from decimal import Decimal

import pytest

from app.invoice_policy import configured_rate, reference_vnd, validate_quantities
from app.operations_models import validated_snapshot
from app.operational_service import OperationalService
from app.operations_models import OperationalNotFound, Principal


@pytest.mark.parametrize('quantity', [None, 1, '', '0', '-1', '0.5', '2', 'NaN', '1e0'])
def test_invalid_quantity_never_creates_a_signing_snapshot(quantity):
    items = [{'name': 'acc', 'quantity': quantity, 'unit_price': '29.00'}]
    assert not validate_quantities(items)
    with pytest.raises(ValueError):
        validated_snapshot('order', items, '29.00', '25000.00')


def test_multiple_lines_and_scale_zero_business_value():
    items = [{'name': 'acc A', 'quantity': '1', 'unit_price': '29.00'},
             {'name': 'acc B', 'quantity': '1.0', 'unit_price': '1.50'}]
    assert validated_snapshot('order', items, '30.50', '25000.00')[1] == Decimal('30.50')


def test_rate_and_vnd_are_exact_even_under_low_decimal_precision(monkeypatch):
    from decimal import localcontext
    monkeypatch.delenv('INVOICE_VND_RATE', raising=False)
    assert configured_rate() == '25000.00'
    assert reference_vnd('29.00', configured_rate()) == '725000'
    assert reference_vnd('0.01', '50.00') == '1'
    assert reference_vnd('0.01', '49.99') == '0'
    with localcontext() as ctx:
        ctx.prec = 4
        assert reference_vnd('9007199254740993.01', '25000.00') == '225179981368524825250'
    monkeypatch.setenv('INVOICE_VND_RATE', '25000.001')
    with pytest.raises(ValueError):
        configured_rate()


def test_retry_uses_existing_rate_but_new_snapshot_captures_new_config(monkeypatch):
    from uuid import uuid4
    class Store:
        def __init__(self):
            self.rows, self.attempts = {}, {}
        def get_attempt(self, principal, attempt_id):
            if attempt_id not in self.attempts:
                raise OperationalNotFound()
            return self.attempts[attempt_id]
        def prepare_create(self, principal, gateway, draft_id, attempt_id, order, items, total, rate_provider):
            if draft_id not in self.rows:
                self.rows[draft_id] = {'exchange_rate': Decimal(rate_provider(principal, gateway, draft_id)),
                                       'total_amount': Decimal(total)}
            self.attempts.setdefault(attempt_id, {'status': 'Pending'})
            return {'snapshot': self.rows[draft_id], 'attempt': self.attempts[attempt_id]}
    gateway = '0x' + 'aa' * 20
    actor = Principal('0x' + 'bb' * 20, 11155111)
    store = Store()
    service = OperationalService(store, [(11155111, gateway)], rate_snapshot=configured_rate, check_create=lambda *_: True)
    first, second = str(uuid4()), str(uuid4())
    first_attempt, second_attempt = str(uuid4()), str(uuid4())
    items = [{'name': 'acc', 'quantity': '1', 'unit_price': '29.00'}]
    monkeypatch.setenv('INVOICE_VND_RATE', '25000.00')
    from app.operational_service import OperationsNotConfigured
    with pytest.raises(OperationsNotConfigured):
        service.save_draft(actor, gateway, first, 'old', items, '29.00')
    assert not store.rows  # editing draft did not capture or persist R
    assert service.prepare_create(actor, gateway, first, first_attempt, 'old', items, '29.00')['snapshot']['exchange_rate'] == 25000
    monkeypatch.setenv('INVOICE_VND_RATE', '26000.00')
    service.check_create = lambda *_: False  # chain may already contain the invoice after lost response
    assert service.prepare_create(actor, gateway, first, first_attempt, 'old', items, '29.00')['snapshot']['exchange_rate'] == 25000
    service.check_create = lambda *_: True
    assert service.prepare_create(actor, gateway, second, second_attempt, 'new', items, '29.00')['snapshot']['exchange_rate'] == 26000
