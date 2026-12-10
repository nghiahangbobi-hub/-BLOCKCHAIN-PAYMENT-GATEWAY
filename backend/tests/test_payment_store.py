import os
from decimal import Decimal
from concurrent.futures import ThreadPoolExecutor
from uuid import uuid4

import psycopg
import pytest
from psycopg import sql
from psycopg.types.json import Jsonb
from psycopg.conninfo import make_conninfo

from app.payment_store import PaymentEvidenceConflict, PaymentStore, SCHEMA


@pytest.fixture
def database(request):
    dsn = os.getenv('BPG_TEST_DATABASE_URL')
    if not dsn:
        pytest.skip('Set BPG_TEST_DATABASE_URL to run PostgreSQL integration tests')
    schema = 'bpg_test_' + uuid4().hex
    with psycopg.connect(dsn, autocommit=True) as admin:
        admin.execute(sql.SQL('CREATE SCHEMA {}').format(sql.Identifier(schema)))
        scoped_dsn = make_conninfo(dsn, options=f'-c search_path={schema}')
        try:
            store = PaymentStore(scoped_dsn)
            if getattr(request, 'param', None) == 'v1':
                with psycopg.connect(scoped_dsn) as conn:
                    conn.execute(SCHEMA.read_text(encoding='utf-8'))
            else:
                store.initialize()
            yield store
        finally:
            admin.execute(sql.SQL('DROP SCHEMA {} CASCADE').format(sql.Identifier(schema)))


@pytest.fixture
def proof():
    return {
        'status': 'verified',
        'chain_id': 11155111,
        'gateway_address': '0x' + 'Aa' * 20,
        'invoice_id': 'invoice-7',
        'tx_hash': '0x' + 'bb' * 32,
        'log_index': 3,
        'block_number': 42,
        'block_hash': '0x' + 'cc' * 32,
    }


def rows(database):
    with psycopg.connect(database.database_url) as conn:
        return conn.execute(
            'SELECT invoice_id, historical_payment FROM bpg_verified_payments ORDER BY invoice_id'
        ).fetchall()


def test_repeat_and_restart_do_not_emit_duplicate(database, proof):
    assert database.record_batch([proof, proof]) == [proof]
    assert PaymentStore(database.database_url).record_batch([proof]) == []
    assert rows(database) == [('invoice-7', None)]


def test_parallel_writers_record_once(database, proof):
    with ThreadPoolExecutor(max_workers=4) as executor:
        sizes = [len(result) for result in executor.map(database.record_batch, [[proof]] * 4)]
    assert sorted(sizes) == [0, 0, 0, 1]
    assert rows(database) == [('invoice-7', None)]


def test_conflicting_payment_rolls_back_full_batch(database, proof):
    assert database.record_batch([proof]) == [proof]
    other = dict(proof, invoice_id='invoice-8', log_index=4)
    conflict = dict(proof, tx_hash='0x' + 'dd' * 32)

    with pytest.raises(PaymentEvidenceConflict):
        database.record_batch([other, conflict])
    with pytest.raises(PaymentEvidenceConflict):
        database.record_batch([dict(proof, invoice_id='wrong-invoice')])
    assert rows(database) == [('invoice-7', None)]


def test_history_can_be_filled_once_without_another_new_payment(database, proof):
    assert database.record_batch([proof]) == [proof]
    history = {'original_base_units': '900719925474099301', 'paid_base_units': '900719925474099301'}
    assert database.record_batch([dict(proof, historical_payment=history)]) == []
    assert database.record_batch([proof, dict(proof, historical_payment=history)]) == []
    with pytest.raises(PaymentEvidenceConflict):
        database.record_batch([dict(proof, historical_payment={'paid_base_units': '1'})])
    assert rows(database) == [('invoice-7', history)]


@pytest.mark.parametrize('database', ['v1'], indirect=True)
def test_migration_preserves_old_raw_history_until_units_are_verified(database, proof):
    history = {'original_base_units': '12000', 'discount_base_units': '1200', 'paid_base_units': '10800'}
    with psycopg.connect(database.database_url) as conn:
        conn.execute(
            """
            INSERT INTO bpg_verified_payments
            (chain_id, gateway_address, invoice_id, tx_hash, log_index, block_number, block_hash, historical_payment)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (proof['chain_id'], proof['gateway_address'].lower(), proof['invoice_id'], proof['tx_hash'],
             proof['log_index'], proof['block_number'], proof['block_hash'], Jsonb(history)),
        )
    database.initialize()
    database.initialize()
    with psycopg.connect(database.database_url) as conn:
        assert conn.execute('SELECT paid_amount FROM bpg_verified_payments').fetchone() == (None,)
    enriched = dict(history, decimals=2)
    assert database.record_batch([dict(proof, historical_payment=enriched)]) == []
    assert database.record_batch([dict(proof, historical_payment=history)]) == []
    with psycopg.connect(database.database_url) as conn:
        assert conn.execute(
            'SELECT payment_decimals, original_amount, discount_amount, paid_amount FROM bpg_verified_payments'
        ).fetchone() == (2, Decimal('120.00'), Decimal('12.00'), Decimal('108.00'))
    assert rows(database) == [('invoice-7', enriched)]


def test_postgres_money_keeps_all_uint256_digits(database, proof):
    raw = str(2 ** 256 - 1)
    history = {'decimals': 2, 'original_base_units': raw, 'discount_base_units': '0', 'paid_base_units': raw}
    database.record_batch([dict(proof, historical_payment=history)])
    with psycopg.connect(database.database_url) as conn:
        assert conn.execute('SELECT paid_amount FROM bpg_verified_payments').fetchone()[0] == Decimal(raw[:-2] + '.' + raw[-2:])


@pytest.mark.parametrize('changes', [
    {'decimals': 6}, {'paid_amount': '108.01'}, {'paid_base_units': '10799'},
])
def test_conflicting_money_rejects_batch(database, proof, changes):
    history = dict(decimals=2, original_base_units='12000', discount_base_units='1200', paid_base_units='10800')
    history.update(changes)
    with pytest.raises(PaymentEvidenceConflict):
        database.record_batch([dict(proof, historical_payment=history)])
    assert rows(database) == []


def test_receipt_workers_recover_committed_payment_and_share_one_completion(database, proof, monkeypatch):
    from types import SimpleNamespace

    from eth_account import Account
    from eth_account.messages import encode_defunct
    from fastapi.testclient import TestClient

    from app import document_api, document_receipts, main
    from app.document_contracts import InvoiceDocument
    from app.document_crypto import decrypt_document, encrypt_document
    from app.document_reads import DocumentReadService
    from app.document_receipts import ReceiptService
    from app.document_store import DocumentCIDMapping, DocumentStore

    monkeypatch.setenv('DOCUMENT_ENCRYPTION_KEY_HEX', 'ab' * 32)
    canvas = document_receipts.Canvas
    monkeypatch.setattr(document_receipts, 'Canvas', lambda *args, **kwargs: canvas(
        *args, **kwargs, pageCompression=0,
    ))
    payer_wallet = Account.create()
    merchant, customer = '0x' + '11' * 20, payer_wallet.address.lower()
    history = {
        'decimals': 2, 'original_base_units': '10005', 'discount_base_units': '1000',
        'paid_base_units': '9005', 'merchant': merchant, 'customer': customer,
        'paid_at': '2026-12-09T01:00:00Z',
    }
    database.record_batch([dict(proof, historical_payment=history)])
    store = DocumentStore(database.database_url)
    assert store.pending_receipt_identities() == []
    invoice = InvoiceDocument(
        identity={key: proof[key] for key in ('chain_id', 'gateway_address', 'invoice_id')},
        merchant_address=merchant, order_id='ORDER-7', total_myusd='100.05',
        r_snapshot_vnd_per_myusd='10',
        items=[{'name': 'Fixture', 'quantity': '1', 'unit_price_myusd': '100.05'}],
    )
    context = {'document_type': 'invoice', **invoice.identity.model_dump()}
    cipher = encrypt_document(invoice.model_dump_json().encode(), context).model_dump()
    store.record_mapping(DocumentCIDMapping(
        merchant_address=merchant, cid='invoice-cid', **context,
    ))

    class FixtureIPFS:
        pins = []

        def fetch_json(self, cid):
            if cid == 'receipt-cid':
                return self.pins[0]
            assert cid == 'invoice-cid'
            return cipher

        def pin_json(self, envelope):
            self.pins.append(envelope)
            return 'receipt-cid'

    ipfs = FixtureIPFS()
    with ThreadPoolExecutor(2) as pool:
        service_a = ReceiptService(store, ipfs)
        service_b = ReceiptService(DocumentStore(database.database_url), ipfs)
        first = pool.submit(service_a.complete, invoice.identity)
        second = pool.submit(service_b.complete, invoice.identity)
        assert first.result() == second.result() == service_a.lookup(invoice.identity)
    assert len(ipfs.pins) == 1
    pdf = decrypt_document(ipfs.pins[0], {**context, 'document_type': 'receipt'})
    for expected in (b'100.05', b'10.00', b'90.05', b'901', proof['tx_hash'].encode()):
        assert expected in pdf
    assert store.pending_receipt_identities() == []
    assert store.get_verified_payment_customer(
        invoice.identity.chain_id, invoice.identity.gateway_address, invoice.identity.invoice_id,
    ) == customer

    for key, value in {
        'PAYMENT_DATABASE_URL': database.database_url,
        'AUTH_DOMAIN': 'testserver', 'AUTH_URI': 'http://testserver',
        'AUTH_CHAIN_ID': str(invoice.identity.chain_id), 'SIWE_NONCE_TTL_SECONDS': '300',
        'AUTH_SESSION_TTL_SECONDS': '3600', 'AUTH_COOKIE_SECURE': 'false',
    }.items():
        monkeypatch.setenv(key, value)
    reader = SimpleNamespace(
        chain_id=invoice.identity.chain_id,
        getter=SimpleNamespace(address=invoice.identity.gateway_address),
        read=lambda _: {'merchant': merchant, 'amount': '100.05', 'status': 'paid'},
    )
    monkeypatch.setitem(main.app.dependency_overrides, main.invoice_reader, lambda: reader)
    monkeypatch.setattr(document_api, 'document_read_service', lambda: DocumentReadService(store, ipfs))
    client = TestClient(main.app)
    receipt_url = (
        f'/v1/documents/invoices/{invoice.identity.chain_id}/'
        f'{invoice.identity.gateway_address}/{invoice.identity.invoice_id}/receipt'
    )

    def sign_in(wallet):
        challenge = client.post('/v1/auth/challenge', json={'wallet_address': wallet.address})
        assert challenge.status_code == 200
        message = challenge.json()['message']
        signature = wallet.sign_message(encode_defunct(text=message)).signature.hex()
        payload = {'message': message, 'signature': '0x' + signature.removeprefix('0x')}
        verified = client.post('/v1/auth/verify', json=payload)
        assert verified.status_code == 200
        operation_session = client.get('/operations/session')
        assert operation_session.status_code == 200, operation_session.text
        assert operation_session.json()['wallet'] == wallet.address.lower()
        assert 'HttpOnly' in verified.headers['set-cookie']
        assert client.post('/v1/auth/verify', json=payload).status_code == 401

    assert client.get(receipt_url).status_code == 401
    sign_in(Account.create())
    denied = client.get(receipt_url)
    assert denied.status_code == 403
    assert denied.json()["error"]["code"] == "resource_forbidden"
    browser_headers = {"Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"}
    denied_page = client.get(receipt_url, headers=browser_headers)
    assert denied_page.status_code == 403
    assert denied_page.headers["content-type"].startswith("text/html")
    assert denied_page.headers["cache-control"] == "private, no-store"
    assert denied_page.headers["vary"] == "Accept"
    assert "Ví này không có quyền xem biên nhận" in denied_page.text
    assert f'href="/?invoice={invoice.identity.invoice_id}">Quay lại Checkout</a>' in denied_page.text
    assert client.get('/v1/documents/history').json() == []
    sign_in(payer_wallet)
    history_response = client.get('/v1/documents/history')
    assert history_response.status_code == 200
    assert history_response.json() == [{
        'identity': invoice.identity.model_dump(), 'merchant_address': merchant,
        'document_types': ['invoice', 'receipt'], 'receipt_available': True,
    }]
    download = client.get(receipt_url, headers=browser_headers)
    assert download.status_code == 200
    assert download.headers['content-type'] == 'application/pdf'
    assert download.headers['cache-control'] == 'private, no-store'
    assert download.content == pdf
    assert client.post('/v1/auth/logout').status_code == 204
    assert client.get(receipt_url).status_code == 401
