from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from uuid import uuid4

import pytest

from app.marketplace_models import ProductSnapshot
from app.marketplace_store import MarketplaceConflict, MarketplaceForbidden, MarketplaceStore
from app.operations_models import Identity, InvoiceObservation, OperationalConflict, Principal, Resolution
from app.payment_store import PaymentStore
from test_operational_store import operational_db, C, G, M, U, H


@pytest.fixture
def marketplace(operational_db):
    return MarketplaceStore(operational_db.database_url)


def product():
    return ProductSnapshot(uuid4(), 'TFT-01', 'TFT', 'TFT', 'TFT', M, '29.00', {})


def request(store, item=None, wallet=U, key=None):
    return store.create_request(Principal(wallet, C), item or product(), key or str(uuid4()))


def approve(store, row):
    return store.approve(Principal(M, C), row['request_id'], chain_id=C, gateway_address=G, exchange_rate='25000.00')


def resolve(operations, order, *, invoice='1', amount=2900, order_id=None, tx_hash=H):
    actor = Principal(M, C)
    attempt = operations.begin_attempt(actor, G, uuid4(), 'create', draft_id=order['draft_id'])
    operations.attach_hash(actor, attempt['attempt_id'], tx_hash)
    identity = Identity(C, G, invoice)
    observed = InvoiceObservation(identity, M, order_id or str(order['request_id']), amount, 'Unpaid', 10)
    result = Resolution(identity, M, 'create', tx_hash, 'Success', observed)
    return attempt, result


def test_request_idempotency_server_snapshot_and_pending_cancel(marketplace):
    item, key = product(), str(uuid4())
    row = request(marketplace, item, key=key)
    assert row['status'] == 'PENDING' and row['merchant_wallet'] == M
    assert row['product_snapshot']['price'] == '29.00'
    assert request(marketplace, item, key=key)['request_id'] == row['request_id']
    with pytest.raises(MarketplaceConflict):
        request(marketplace, product(), key=key)
    with pytest.raises(MarketplaceForbidden):
        marketplace.cancel_request(Principal(M, C), row['request_id'])
    assert marketplace.cancel_request(Principal(U, C), row['request_id'])['status'] == 'CANCELLED'
    with pytest.raises(MarketplaceConflict):
        marketplace.cancel_request(Principal(U, C), row['request_id'])


def test_approve_atomic_and_customer_cannot_cancel_afterward(marketplace, operational_db):
    row = request(marketplace)
    result = approve(marketplace, row)
    order = result['order']
    assert order['status'] == 'AWAITING_INVOICE' and order['invoice_id'] is None
    draft = operational_db.get_draft(Principal(M, C), order['draft_id'])
    assert draft['order_id'] == str(row['request_id'])
    assert draft['exchange_rate'] == 25000
    with pytest.raises(MarketplaceConflict):
        marketplace.cancel_request(Principal(U, C), row['request_id'])
    with pytest.raises(MarketplaceForbidden):
        marketplace.approve(Principal(G, C), row['request_id'], chain_id=C, gateway_address=G, exchange_rate='25000')


def test_concurrent_same_key_returns_the_same_request(marketplace):
    item, key = product(), str(uuid4())
    with ThreadPoolExecutor(max_workers=3) as pool:
        rows = list(pool.map(lambda _: request(marketplace, item, key=key), range(3)))
    assert len({row['request_id'] for row in rows}) == 1
    assert len(marketplace.list_customer_requests(U)) == 1


def test_concurrent_approval_exactly_one_order_draft_reservation(marketplace, operational_db):
    item = product()
    rows = [request(marketplace, item, wallet=wallet) for wallet in (U, G)]
    def attempt(row):
        try:
            return approve(marketplace, row)['order']['status']
        except MarketplaceConflict:
            return 'blocked'
    with ThreadPoolExecutor(max_workers=2) as pool:
        assert sorted(pool.map(attempt, rows)) == ['AWAITING_INVOICE', 'blocked']
    with operational_db.transaction() as conn:
        for table in ('bpg_invoice_drafts', 'bpg_marketplace_orders', 'bpg_marketplace_reservations'):
            assert conn.execute(f'SELECT count(*) AS n FROM {table}').fetchone()['n'] == 1


def test_bad_rate_rolls_back_all_records(marketplace, operational_db):
    row = request(marketplace)
    with pytest.raises(ValueError):
        marketplace.approve(Principal(M, C), row['request_id'], chain_id=C, gateway_address=G, exchange_rate='0')
    assert marketplace.get_request(row['request_id'])['status'] == 'PENDING'
    with operational_db.transaction() as conn:
        assert conn.execute('SELECT count(*) AS n FROM bpg_invoice_drafts').fetchone()['n'] == 0


def test_only_verified_exact_create_publishes_invoice_and_mapping_is_idempotent(marketplace, operational_db):
    order = approve(marketplace, request(marketplace))['order']
    attempt, result = resolve(operational_db, order)
    assert marketplace.get_order(order['order_id'])['invoice_id'] is None
    operational_db.resolve_attempt(Principal(M, C), attempt['attempt_id'], result)
    published = marketplace.get_order(order['order_id'])
    assert published['status'] == 'AWAITING_PAYMENT' and published['invoice_id'] == '1'
    operational_db.resolve_attempt(Principal(M, C), attempt['attempt_id'], result)
    assert marketplace.list_customer_orders(U)[0]['invoice_id'] == '1'
    assert published['actual_payer'] is None  # Create success never invents payment.
    # A verified index from before the handoff fix is repaired on a scoped read.
    with marketplace.connection() as conn:
        conn.execute("UPDATE bpg_marketplace_orders SET invoice_id=NULL,status='AWAITING_INVOICE' WHERE order_id=%s", (order['order_id'],))
    with pytest.raises(MarketplaceForbidden):
        marketplace.get_order(order['order_id'], wallet=G)
    assert marketplace.list_customer_orders(U)[0]['status'] == 'AWAITING_PAYMENT'


@pytest.mark.parametrize('change', [{'amount': 2800}, {'order_id': 'another-request'}])
def test_mismatched_evidence_never_publishes_marketplace_invoice(marketplace, operational_db, change):
    order = approve(marketplace, request(marketplace))['order']
    attempt, result = resolve(operational_db, order, **change)
    with pytest.raises(OperationalConflict):
        operational_db.resolve_attempt(Principal(M, C), attempt['attempt_id'], result)
    assert marketplace.get_order(order['order_id'])['status'] == 'AWAITING_INVOICE'


def test_pending_unknown_and_manual_create_do_not_publish_an_order(marketplace, operational_db):
    order = approve(marketplace, request(marketplace))['order']
    attempt, result = resolve(operational_db, order)
    operational_db.resolve_attempt(Principal(M, C), attempt['attempt_id'], replace(result, status='Unknown', identity=None, invoice=None))
    assert marketplace.get_order(order['order_id'])['invoice_id'] is None
    with marketplace.connection() as conn:
        assert conn.execute('SELECT status FROM bpg_marketplace_reservations WHERE order_id=%s', (order['order_id'],)).fetchone()['status'] == 'ACTIVE'
    operational_db.resolve_attempt(Principal(M, C), attempt['attempt_id'], result)
    # Existing manual draft has no Marketplace order; mapping cannot infer one.
    manual = operational_db.save_draft(Principal(M, C), G, uuid4(), 'manual', [{'name': 'Manual', 'quantity': '1', 'unit_price': '29.00'}], '29.00', '25000')
    manual_order = {**order, 'draft_id': manual['draft_id'], 'request_id': 'manual'}
    attempt, result = resolve(operational_db, manual_order, invoice='2', tx_hash='0x' + '22' * 32)
    operational_db.resolve_attempt(Principal(M, C), attempt['attempt_id'], result)
    assert [row['invoice_id'] for row in marketplace.list_customer_orders(U)] == ['1']


def payment_proof(payer=U):
    return {'status': 'verified', 'chain_id': C, 'gateway_address': G, 'invoice_id': '1',
        'tx_hash': '0x' + '33' * 32, 'log_index': 0, 'block_number': 11, 'block_hash': '0x' + '44' * 32,
        'historical_payment': {'merchant': M, 'customer': payer, 'decimals': 2,
            'original_base_units': '2900', 'discount_base_units': '0', 'paid_base_units': '2900',
            'original_amount': '29.00', 'discount_amount': '0.00', 'paid_amount': '29.00',
            'paid_at': '2026-12-11T00:00:00+00:00'}}


@pytest.mark.parametrize('payer,expected,reservation', [(U, 'PAID', 'CONSUMED'), (G, 'PAYMENT_REVIEW', 'ACTIVE')])
def test_payment_projection_replays_without_double_transition(marketplace, operational_db, payer, expected, reservation):
    order = approve(marketplace, request(marketplace))['order']
    attempt, result = resolve(operational_db, order)
    operational_db.resolve_attempt(Principal(M, C), attempt['attempt_id'], result)
    payments = PaymentStore(operational_db.database_url)
    proof = payment_proof(payer)
    assert payments.record_batch([proof]) == [proof]
    first = marketplace.get_order(order['order_id'], wallet=U)
    assert first['status'] == expected and first['actual_payer'] == payer
    assert first['reservation_status'] == reservation
    assert first['historical_payment']['paid_amount'] == '29.00'
    assert first['receipt_available'] is False
    assert payments.record_batch([proof]) == []
    again = marketplace.get_order(order['order_id'], wallet=M)
    assert again['updated_at'] == first['updated_at']
    assert again['status'] == expected and again['reservation_status'] == reservation


@pytest.mark.parametrize('payer,previously_resolved,status,reservation', [
    (U, False, 'PAID', 'CONSUMED'),
    (U, True, 'PAID', 'CONSUMED'),
    (G, False, 'PAYMENT_REVIEW', 'ACTIVE'),
])
def test_reconcile_stores_payment_proof_before_listener(
    marketplace, operational_db, payer, previously_resolved, status, reservation,
):
    order = approve(marketplace, request(marketplace))['order']
    attempt, result = resolve(operational_db, order)
    operational_db.resolve_attempt(Principal(M, C), attempt['attempt_id'], result)
    actor = Principal(payer, C)
    pay = operational_db.begin_attempt(actor, G, uuid4(), 'pay', invoice_id='1')
    proof = payment_proof(payer)
    operational_db.attach_hash(actor, pay['attempt_id'], proof['tx_hash'])
    observation = InvoiceObservation(Identity(C, G, '1'), M, str(order['request_id']), 2900, 'Paid', 11)
    receipt = Resolution(observation.identity, payer, 'pay', proof['tx_hash'], 'Success', observation)
    if previously_resolved:
        operational_db.resolve_attempt(actor, pay['attempt_id'], receipt)
        assert marketplace.get_order(order['order_id'], wallet=U)['status'] == 'AWAITING_PAYMENT'

    result = operational_db.resolve_attempt(actor, pay['attempt_id'], replace(receipt, payment_proof=proof))
    assert result['status'] == 'Success'
    updated = marketplace.get_order(order['order_id'], wallet=U)
    assert updated['status'] == status and updated['reservation_status'] == reservation
    assert updated['historical_payment']['paid_amount'] == '29.00'

    payments = PaymentStore(operational_db.database_url)
    assert payments.checkpoint(C, G) is None
    checkpoint = payments.checkpoint(C, G, from_block=11)
    assert payments.commit_range(checkpoint, 11, proof['block_hash'], [proof]) == []
    assert marketplace.get_order(order['order_id'], wallet=U)['updated_at'] == updated['updated_at']


def test_proof_before_invoice_mapping_is_recovered_atomically(marketplace, operational_db):
    order = approve(marketplace, request(marketplace))['order']
    payments = PaymentStore(operational_db.database_url)
    proof = payment_proof()
    payments.record_batch([proof])
    assert marketplace.get_order(order['order_id'])['status'] == 'AWAITING_INVOICE'
    attempt, result = resolve(operational_db, order)
    operational_db.resolve_attempt(Principal(M, C), attempt['attempt_id'], result)
    assert marketplace.get_order(order['order_id'])['status'] == 'PAID'
    checkpoint = payments.checkpoint(C, G, from_block=11)
    assert payments.commit_range(checkpoint, 11, proof['block_hash'], [proof]) == []
    assert marketplace.get_order(order['order_id'])['reservation_status'] == 'CONSUMED'
