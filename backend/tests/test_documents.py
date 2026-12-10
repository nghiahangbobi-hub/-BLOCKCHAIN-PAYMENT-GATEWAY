import json
import os
from concurrent.futures import ThreadPoolExecutor
from uuid import uuid4

import psycopg
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from psycopg import sql
from psycopg.conninfo import make_conninfo

from app.document_storage import (
    DocumentBlockMissing, DocumentStorageError, DocumentStorageTimeout, EncryptedDocuments, _raw_cid,
)
from app.documents import Documents, catalog_database, documents_service, mount_documents, receipts_service
from app.operational_store import OperationalStore
from app.operations_models import Identity, InvoiceObservation, Principal, Resolution
from app.payment_store import PaymentStore
from app.receipts import Receipts


CHAIN = 11155111
GATEWAY = '0x' + 'ab' * 20
MERCHANT = Principal('0x' + '11' * 20, CHAIN)
CUSTOMER = Principal('0x' + '22' * 20, CHAIN)
INVOICE_URL = f'/documents/invoices/{GATEWAY}/7'
PROFILE_URL = f'/documents/merchant-profiles/{MERCHANT.wallet}'
PROFILE = {'store_name': 'Cửa hàng thử', 'identification': 'Private merchant data', 'refund_policy': 'Hoàn tiền theo điều khoản'}
ITEMS = [{'name': 'Mặt hàng thử', 'quantity': '1', 'unit_price': '29.00'}]


class MemoryKubo(EncryptedDocuments):
    def __init__(self):
        super().__init__('http://127.0.0.1:5001', '11' * 32)
        self.blocks = {}
        self.upload_timeout = False

    def _post(self, path, params, *, limit, files=None):
        if path == 'block/put':
            if self.upload_timeout:
                raise DocumentStorageTimeout()
            assert params == {'cid-codec': 'raw', 'mhtype': 'sha2-256', 'pin': 'true'}
            block = files['file'][1]
            cid = _raw_cid(block)
            self.blocks[cid] = block
            return json.dumps({'Key': cid}).encode()
        try:
            return self.blocks[params['arg']]
        except KeyError:
            raise DocumentBlockMissing() from None


@pytest.fixture
def document_db():
    dsn = os.getenv('BPG_TEST_DATABASE_URL')
    if not dsn:
        pytest.skip('Set BPG_TEST_DATABASE_URL to an isolated test database')
    schema = 'bpg_documents_test_' + uuid4().hex
    with psycopg.connect(dsn, autocommit=True) as owner:
        owner.execute(sql.SQL('CREATE SCHEMA {}').format(sql.Identifier(schema)))
        scoped = make_conninfo(dsn, options=f'-c search_path={schema}')
        try:
            PaymentStore(scoped).initialize()
            yield scoped
        finally:
            owner.execute(sql.SQL('DROP SCHEMA {} CASCADE').format(sql.Identifier(schema)))


def browser(dsn, storage, actor=None):
    app = FastAPI()
    if actor is not None:
        app.state.wallet_auth = lambda request: actor
    app.dependency_overrides[documents_service] = lambda: Documents(dsn, storage)
    app.dependency_overrides[receipts_service] = lambda: Receipts(dsn, storage)
    app.dependency_overrides[catalog_database] = lambda: dsn
    mount_documents(app)
    return TestClient(app)


def test_ciphertext_authenticates_content_and_resource():
    storage = MemoryKubo()
    context = ['merchant_profile', MERCHANT.wallet]
    first = storage.upload(context, PROFILE)
    second = storage.upload(context, PROFILE)
    assert first != second
    assert PROFILE['identification'].encode() not in storage.blocks[first]
    assert storage.read(context, first) == PROFILE
    with pytest.raises(DocumentStorageError):
        storage.read(['merchant_profile', CUSTOMER.wallet], first)
    storage.blocks[first] = storage.blocks[second]
    with pytest.raises(DocumentStorageError):
        storage.read(context, first)


def test_invoice_requires_verified_create_and_reuses_cid(document_db):
    storage = MemoryKubo()
    merchant = browser(document_db, storage, MERCHANT)
    customer = browser(document_db, storage, CUSTOMER)
    store = OperationalStore(document_db)
    draft = uuid4()
    tx = '0x' + '11' * 32
    prepared = store.prepare_create(MERCHANT, GATEWAY, draft, uuid4(), 'order-7', ITEMS,
                                    '29.00', lambda *_: '25000.00')
    attempt = prepared['attempt']['attempt_id']
    assert merchant.put(INVOICE_URL).status_code == 403
    assert not storage.blocks
    store.attach_hash(MERCHANT, attempt, tx)
    identity = Identity(CHAIN, GATEWAY, '7')
    observation = InvoiceObservation(identity, MERCHANT.wallet, 'order-7', 2900, 'Unpaid', 1)
    store.resolve_attempt(MERCHANT, attempt, Resolution(identity, MERCHANT.wallet, 'create', tx, 'Success', observation))
    assert browser(document_db, storage).put(INVOICE_URL).status_code == 401
    assert customer.put(INVOICE_URL).status_code == 403
    assert merchant.get(INVOICE_URL).status_code == 404
    assert merchant.put(INVOICE_URL, json={'total_myusd': '1.00'}).status_code == 422
    storage.upload_timeout = True
    assert merchant.put(INVOICE_URL).status_code == 504
    assert merchant.get(INVOICE_URL).status_code == 404
    storage.upload_timeout = False
    with ThreadPoolExecutor(max_workers=2) as pool:
        uploads = list(pool.map(lambda _: merchant.put(INVOICE_URL), range(2)))
    assert all(response.status_code == 200 for response in uploads)
    assert uploads[0].json() == uploads[1].json()
    assert len(storage.blocks) == 1
    saved = merchant.get(INVOICE_URL).json()
    assert saved['cid'] == uploads[0].json()['cid']
    assert saved['document'] == {
        'schema_version': 1, 'chain_id': CHAIN, 'gateway_address': GATEWAY, 'invoice_id': '7',
        'merchant_address': MERCHANT.wallet, 'order_id': 'order-7',
        'items': ITEMS, 'total_myusd': '29.00', 'vnd_per_myusd': '25000.00',
    }
    assert customer.get(INVOICE_URL).status_code == 403
    PaymentStore(document_db).record_batch([{
        'status': 'verified', 'chain_id': CHAIN, 'gateway_address': GATEWAY, 'invoice_id': '7',
        'tx_hash': '0x' + '22' * 32, 'block_number': 2, 'block_hash': '0x' + '33' * 32, 'log_index': 0,
        'historical_payment': {'merchant': MERCHANT.wallet, 'customer': CUSTOMER.wallet},
    }])
    assert customer.get(INVOICE_URL).json() == saved


def test_private_profile_retries_updates_and_preserves_mapping_on_failure(document_db):
    storage = MemoryKubo()
    merchant = browser(document_db, storage, MERCHANT)
    customer = browser(document_db, storage, CUSTOMER)
    assert customer.put(PROFILE_URL, json=PROFILE).status_code == 403
    assert merchant.get(PROFILE_URL).status_code == 404
    first = merchant.put(PROFILE_URL, json=PROFILE).json()
    assert merchant.put(PROFILE_URL, json=PROFILE).json() == first
    assert customer.get(PROFILE_URL).status_code == 403
    assert merchant.get(PROFILE_URL).json()['document'] == {
        **PROFILE, 'merchant_address': MERCHANT.wallet, 'schema_version': 1,
    }
    updated = {**PROFILE, 'refund_policy': 'New policy'}
    storage.upload_timeout = True
    assert merchant.put(PROFILE_URL, json=updated).status_code == 504
    assert merchant.get(PROFILE_URL).json()['cid'] == first['cid']
    storage.upload_timeout = False
    second = merchant.put(PROFILE_URL, json=updated).json()
    assert second['cid'] != first['cid']
    with psycopg.connect(document_db) as conn:
        assert conn.execute('SELECT merchant_address, profile_cid FROM bpg_merchant_profiles').fetchall() == [
            (MERCHANT.wallet, second['cid']),
        ]


RECEIPT_URL = f'/documents/receipts/{GATEWAY}/8'


def receipt_evidence(dsn, *, complete=True):
    store = OperationalStore(dsn)
    draft, attempt = uuid4(), uuid4()
    creation = '0x' + '11' * 32
    items = [{'name': 'Test', 'quantity': '1', 'unit_price': '100.05'}]
    store.prepare_create(MERCHANT, GATEWAY, draft, attempt, 'order-8', items, '100.05', lambda *_: '25010.00')
    store.attach_hash(MERCHANT, attempt, creation)
    identity = Identity(CHAIN, GATEWAY, '8')
    observed = InvoiceObservation(identity, MERCHANT.wallet, 'order-8', 10005, 'Unpaid', 1)
    store.resolve_attempt(MERCHANT, attempt, Resolution(identity, MERCHANT.wallet, 'create', creation, 'Success', observed))
    history = {
        'merchant': MERCHANT.wallet, 'customer': CUSTOMER.wallet,
        'original_base_units': '10005', 'discount_base_units': '1000', 'paid_base_units': '9005',
        'original_amount': '100.05', 'discount_amount': '10.00', 'paid_amount': '90.05',
        'decimals': 2,
    }
    if complete:
        history['paid_at'] = '2026-12-10T08:30:00+00:00'
    proof = {
        'status': 'verified', 'chain_id': CHAIN, 'gateway_address': GATEWAY, 'invoice_id': '8',
        'tx_hash': '0x' + '22' * 32, 'block_number': 2, 'block_hash': '0x' + '33' * 32, 'log_index': 0,
        'historical_payment': history,
    }
    assert PaymentStore(dsn).record_batch([proof]) == [proof]
    return proof


def test_receipt_worker_discovers_verified_proof_after_restart(document_db):
    storage = MemoryKubo()
    proof = receipt_evidence(document_db)
    assert PaymentStore(document_db).record_batch([proof]) == []
    assert Receipts(document_db, storage).process_pending() == (1, 0)
    assert Receipts(document_db, storage).process_pending() == (0, 0)
    assert len(storage.blocks) == 1
    with psycopg.connect(document_db) as conn:
        canonical = conn.execute('SELECT receipt_id, receipt_cid FROM bpg_receipts').fetchone()
        assert conn.execute('SELECT receipt_id_ref, receipt_cid_ref FROM bpg_receipt_handoffs').fetchall() == [canonical]


def test_receipt_storage_failure_and_parallel_retries_return_one_ack(document_db):
    storage = MemoryKubo()
    merchant = browser(document_db, storage, MERCHANT)
    customer = browser(document_db, storage, CUSTOMER)
    unrelated = browser(document_db, storage, Principal('0x' + 'ff' * 20, CHAIN))
    receipt_evidence(document_db)
    assert unrelated.put(RECEIPT_URL).status_code == 403
    assert unrelated.get(RECEIPT_URL + '/pdf').status_code == 403
    storage.upload_timeout = True
    assert merchant.put(RECEIPT_URL).status_code == 504
    with psycopg.connect(document_db) as conn:
        assert conn.execute('SELECT count(*) FROM bpg_verified_payments').fetchone() == (1,)
        assert conn.execute('SELECT count(*) FROM bpg_receipts').fetchone() == (0,)
        assert conn.execute('SELECT last_error, receipt_cid_ref FROM bpg_receipt_handoffs').fetchone() == ('ipfs_timeout', None)
    assert merchant.get(RECEIPT_URL).status_code == 404
    storage.upload_timeout = False
    with ThreadPoolExecutor(max_workers=2) as pool:
        replies = list(pool.map(lambda client: client.put(RECEIPT_URL), (merchant, customer)))
    assert all(response.status_code == 200 for response in replies)
    result = replies[0].json()
    assert replies[1].json() == result == customer.get(RECEIPT_URL).json()
    assert merchant.put(RECEIPT_URL).json() == result
    assert len(storage.blocks) == 1
    assert not storage.blocks[result['cid']].startswith(b'%PDF-')
    pdf = customer.get(RECEIPT_URL + '/pdf')
    assert pdf.status_code == 200 and pdf.headers['Content-Type'] == 'application/pdf'
    assert pdf.headers['Cache-Control'] == 'private, no-store'
    assert pdf.content.startswith(b'%PDF-')
    with psycopg.connect(document_db) as conn:
        assert conn.execute('SELECT count(*) FROM bpg_receipts').fetchone() == (1,)
        assert conn.execute('SELECT last_error, receipt_cid_ref FROM bpg_receipt_handoffs').fetchall() == [(None, result['cid'])]


def test_incomplete_historical_payment_never_issues_pdf(document_db):
    storage = MemoryKubo()
    merchant = browser(document_db, storage, MERCHANT)
    assert merchant.put(RECEIPT_URL).status_code == 403
    proof = receipt_evidence(document_db, complete=False)
    assert merchant.put(RECEIPT_URL).status_code == 409
    assert not storage.blocks
    proof['historical_payment']['paid_at'] = '2026-12-10T08:30:00+00:00'
    assert PaymentStore(document_db).record_batch([proof]) == []
    assert merchant.put(RECEIPT_URL).status_code == 200


def test_history_shows_only_verified_payments_for_this_wallet_and_chain(document_db):
    storage = MemoryKubo()
    merchant = browser(document_db, storage, MERCHANT)
    customer = browser(document_db, storage, CUSTOMER)
    receipt = receipt_evidence(document_db)
    PaymentStore(document_db).record_batch([
        {**receipt, 'invoice_id': '9', 'tx_hash': '0x' + 'aa' * 32,
         'historical_payment': {**receipt['historical_payment'], 'customer': MERCHANT.wallet}},
        {**receipt, 'chain_id': 1, 'tx_hash': '0x' + 'bb' * 32},
    ])
    assert browser(document_db, storage).get('/documents/history').status_code == 401
    assert customer.get('/documents/history', headers={'X-BPG-Wallet': MERCHANT.wallet}).status_code == 401
    assert [row['invoice_id'] for row in merchant.get('/documents/history').json()] == ['9']
    history = customer.get('/documents/history')
    assert history.headers['Cache-Control'] == 'no-store'
    assert history.json() == [{
        'chain_id': CHAIN, 'gateway_address': GATEWAY, 'invoice_id': '8',
        'merchant_address': MERCHANT.wallet, 'paid_at': '2026-12-10T08:30:00+00:00',
        'tx_hash': receipt['tx_hash'], 'original_amount': '100.05', 'discount_amount': '10.00',
        'paid_amount': '90.05', 'invoice_available': False, 'receipt_available': False,
    }]
    assert merchant.put(f'/documents/invoices/{GATEWAY}/8').status_code == 200
    result = merchant.put(RECEIPT_URL).json()
    item, = customer.get('/documents/history').json()
    assert item['invoice_available'] and item['receipt_available']
    storage.blocks.pop(result['cid'])
    missing_block = customer.get(RECEIPT_URL + '/pdf')
    assert missing_block.status_code == 503 and missing_block.json()['detail']['code'] == 'document_block_missing'


def test_public_profile_requires_explicit_name_publication(document_db):
    storage = MemoryKubo()
    merchant = browser(document_db, storage, MERCHANT)
    anonymous = browser(document_db, storage)
    private_record = merchant.put(PROFILE_URL, json=PROFILE).json()
    assert merchant.get(PROFILE_URL).json()['publish_store_name'] is False
    assert anonymous.get(PROFILE_URL + '/public').status_code == 404
    assert merchant.put(PROFILE_URL, json={**PROFILE, 'publish_store_name': True}).json() == private_record
    assert merchant.get(PROFILE_URL).json()['publish_store_name'] is True
    assert anonymous.get(PROFILE_URL + '/public').json() == {
        'merchant_address': MERCHANT.wallet, 'store_name': PROFILE['store_name'],
    }
    assert anonymous.get(PROFILE_URL).status_code == 401
    assert merchant.put(PROFILE_URL, json={**PROFILE, 'publish_store_name': False}).json() == private_record
    assert merchant.get(PROFILE_URL).json()['publish_store_name'] is False
    assert anonymous.get(PROFILE_URL + '/public').status_code == 404
