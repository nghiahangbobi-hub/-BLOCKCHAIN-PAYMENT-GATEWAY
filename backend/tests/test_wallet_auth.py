import os
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from uuid import uuid4

import psycopg
import pytest
from eth_account import Account
from eth_account.messages import encode_defunct
from fastapi import FastAPI
from fastapi.testclient import TestClient
from psycopg import sql
from psycopg.conninfo import make_conninfo

from app.document_access import DocumentAccess, DocumentAction
from app.operations_models import Identity, OperationalForbidden, Principal
from app.payment_store import PaymentStore
from app.transaction_runtime import mount_transactions
from app.wallet_auth import mount_wallet_auth, token_hash


ORIGIN = 'https://wallet.example.test'
CHAIN = 11155111
GATEWAY = '0x' + 'ab' * 20


@pytest.fixture
def local_api(monkeypatch):
    dsn = os.getenv('BPG_TEST_DATABASE_URL')
    if not dsn:
        pytest.skip('Set BPG_TEST_DATABASE_URL to an isolated test database')
    schema = 'bpg_siwe_test_' + uuid4().hex
    with psycopg.connect(dsn, autocommit=True) as owner:
        owner.execute(sql.SQL('CREATE SCHEMA {}').format(sql.Identifier(schema)))
        scoped = make_conninfo(dsn, options=f'-c search_path={schema}')
        try:
            PaymentStore(scoped).initialize()
            monkeypatch.setenv('PAYMENT_DATABASE_URL', scoped)
            monkeypatch.setenv('SIWE_ORIGIN', ORIGIN)
            app = FastAPI()
            mount_wallet_auth(app)
            mount_transactions(app)
            yield app, scoped
        finally:
            owner.execute(sql.SQL('DROP SCHEMA {} CASCADE').format(sql.Identifier(schema)))


def browser(app):
    return TestClient(app, base_url=ORIGIN, headers={'Origin': ORIGIN})


def challenge(client, account):
    response = client.post('/auth/challenge', json={'wallet': account.address, 'chain_id': CHAIN})
    assert response.status_code == 200
    return response.json()


def signed(account, challenge_response, *, message=None):
    message = message or challenge_response['message']
    signature = account.sign_message(encode_defunct(text=message)).signature.hex()
    return {'nonce': challenge_response['nonce'], 'signature': '0x' + signature}


def test_wallet_signature_cookie_and_logout(local_api):
    app, dsn = local_api
    signer = Account.create()
    client = browser(app)
    request = challenge(client, signer)
    proof = signed(signer, request)
    assert client.get('/operations/session', headers={'X-Wallet': signer.address}).status_code == 401
    assert browser(app).post('/auth/verify', json=proof).status_code == 401
    assert client.post('/auth/verify', json=signed(Account.create(), request)).status_code == 401
    assert client.post('/auth/verify', json=signed(
        signer, request, message=request['message'].replace(ORIGIN, 'https://wrong.example'))).status_code == 401
    response = client.post('/auth/verify', json=proof)
    assert response.status_code == 200
    cookie = next(value for value in response.headers.get_list('set-cookie')
                  if value.startswith('__Host-bpg_session='))
    assert all(flag in cookie for flag in ('HttpOnly', 'Secure', 'SameSite=strict', 'Max-Age=3600'))
    token = client.cookies['__Host-bpg_session']
    with psycopg.connect(dsn) as conn:
        assert conn.execute('SELECT token_hash, expires_at - issued_at FROM bpg_auth_sessions').fetchall() == [
            (token_hash(token), timedelta(hours=1))]
    session = client.get('/operations/session').json()
    assert session['wallet'] == signer.address.lower() and session['chain_id'] == CHAIN
    assert session['expires_at'].endswith('Z')
    assert client.post('/auth/logout', headers={'Origin': 'https://wrong.example'}).status_code == 403
    assert client.post('/auth/logout').status_code == 200
    assert browser(app).get('/operations/session', headers={'Cookie': f'__Host-bpg_session={token}'}).status_code == 401


def test_replay_race_and_expiration(local_api):
    app, dsn = local_api
    client, signer = browser(app), Account.create()
    request = challenge(client, signer)
    proof = signed(signer, request)
    cookie = {'Cookie': f"__Host-bpg_siwe_challenge={client.cookies['__Host-bpg_siwe_challenge']}"}
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = pool.map(lambda _: browser(app).post('/auth/verify', json=proof, headers=cookie), range(2))
    results = list(results)
    assert sorted(response.status_code for response in results) == [200, 401]
    token = next(response.cookies['__Host-bpg_session'] for response in results if response.status_code == 200)
    request = challenge(client, signer)
    with psycopg.connect(dsn) as conn:
        assert conn.execute('SELECT count(*) FROM bpg_auth_sessions').fetchone() == (1,)
        conn.execute("""UPDATE bpg_auth_nonces SET issued_at = now() - interval '6 minutes',
            expires_at = now() - interval '1 minute' WHERE nonce = %s""", (request['nonce'],))
        conn.execute("""UPDATE bpg_auth_sessions SET issued_at = now() - interval '61 minutes',
            expires_at = now() - interval '1 minute'""")
    assert client.post('/auth/verify', json=signed(signer, request)).status_code == 401
    assert browser(app).get('/operations/session', headers={'Cookie': f'__Host-bpg_session={token}'}).status_code == 401


def test_document_access_uses_merchant_and_verified_payer(local_api):
    _, dsn = local_api
    merchant, payer, stranger = (Principal(Account.create().address, CHAIN) for _ in range(3))
    invoice = Identity(CHAIN, GATEWAY, '12')
    draft = uuid4()
    with psycopg.connect(dsn) as conn:
        conn.execute('''INSERT INTO bpg_invoice_drafts
            (draft_id, chain_id, gateway_address, merchant_address, order_id, items, total_amount, exchange_rate)
            VALUES (%s,%s,%s,%s,'test-order','[{}]',120,25000)''', (draft, CHAIN, GATEWAY, merchant.wallet))
        conn.execute('''INSERT INTO bpg_invoice_index
            (chain_id, gateway_address, invoice_id, draft_id, merchant_address, order_id, original_amount,
             observed_status, observed_block, create_tx_hash, created_at)
            VALUES (%s,%s,'12',%s,%s,'test-order',120,'Unpaid',1,%s,now())''',
            (CHAIN, GATEWAY, draft, merchant.wallet, '0x' + '11' * 32))
    access = DocumentAccess(dsn)
    access.require(merchant, DocumentAction.UPLOAD_INVOICE, invoice=invoice)
    with pytest.raises(OperationalForbidden):
        access.require(payer, DocumentAction.READ_INVOICE, invoice=invoice)
    PaymentStore(dsn).record_batch([{
        'status': 'verified', 'chain_id': CHAIN, 'gateway_address': GATEWAY, 'invoice_id': '12',
        'tx_hash': '0x' + '22' * 32, 'block_number': 2, 'block_hash': '0x' + '33' * 32, 'log_index': 0,
        'historical_payment': {'merchant': merchant.wallet, 'customer': payer.wallet},
    }])
    for actor in (merchant, payer):
        access.require(actor, DocumentAction.READ_INVOICE, invoice=invoice)
        access.require(actor, DocumentAction.READ_RECEIPT, invoice=invoice)
    denied = (
        (stranger, DocumentAction.READ_RECEIPT, {'invoice': invoice}),
        (payer, DocumentAction.UPLOAD_INVOICE, {'invoice': invoice}),
        (payer, DocumentAction.READ_PROFILE, {'merchant': merchant.wallet}),
        (payer, DocumentAction.READ_INVOICE, {'invoice': Identity(CHAIN, stranger.wallet, '12')}),
        (Principal(payer.wallet, 1), DocumentAction.READ_INVOICE, {'invoice': invoice}),
    )
    for actor, action, resource in denied:
        with pytest.raises(OperationalForbidden):
            access.require(actor, action, **resource)
    access.require(merchant, DocumentAction.READ_PROFILE, merchant=merchant.wallet)
