"""Repeatable local API demo using a deliberately small EVM event fixture.

The fixture stores a Paid flag and emits historical payment fields. It does not
transfer tokens or implement the group's PaymentGateway business logic.
Run from backend with: python -m demo.local_api
"""

import argparse
import json
import os
from pathlib import Path
from uuid import uuid4

import psycopg
import uvicorn
from psycopg import sql
from psycopg.conninfo import make_conninfo
from fastapi.testclient import TestClient
from web3 import EthereumTesterProvider, Web3

from app.invoice_read import InvoiceReader
from app.main import app, invoice_reader, payment_verifier
from app.payment_store import PaymentStore
from app.payment_verification import PaymentVerifier


FIELDS = [
    ('merchant', 'address'), ('customer', 'address'),
    ('original_base_units', 'uint256'), ('discount_base_units', 'uint256'),
    ('paid_base_units', 'uint256'),
]
ABI = [
    {
        'type': 'function', 'name': 'readInvoice', 'stateMutability': 'view',
        'inputs': [{'name': 'id', 'type': 'uint256'}],
        'outputs': [
            {'name': 'merchant', 'type': 'address'}, {'name': 'amount', 'type': 'uint256'},
            {'name': 'status', 'type': 'uint8'}, {'name': 'orderId', 'type': 'string'},
        ],
    },
    {
        'type': 'function', 'name': 'payInvoice', 'stateMutability': 'nonpayable',
        'inputs': [{'name': 'id', 'type': 'uint256'}], 'outputs': [],
    },
    {
        'type': 'event', 'name': 'InvoicePaid', 'anonymous': False,
        'inputs': [{'name': 'invoiceId', 'type': 'uint256', 'indexed': True}] + [
            {'name': name, 'type': field_type, 'indexed': False}
            for name, field_type in FIELDS
        ],
    },
]


def fixture_bytecode(w3, merchant, customer):
    """Assemble only the fixed invoice-7 fixture required by this demo."""
    code = bytearray()
    labels = {}
    jumps = []
    copies = []

    def emit(hex_bytes):
        code.extend(bytes.fromhex(hex_bytes))

    def jump(label, conditional=False):
        emit('61')
        jumps.append((len(code), label))
        code.extend(b'\0\0')
        emit('57' if conditional else '56')

    def label(name):
        labels[name] = len(code)
        emit('5b')

    def payload(name, data):
        emit('61')
        code.extend(len(data).to_bytes(2, 'big'))
        emit('61')
        copies.append((len(code), name))
        code.extend(b'\0\0')
        emit('600039')

    # Only invoice 7 exists. All other IDs revert.
    emit('600435600714')
    jump('dispatch', True)
    label('revert')
    emit('60006000fd')
    label('dispatch')
    emit('60003560e01c63' + w3.keccak(text='readInvoice(uint256)')[:4].hex() + '14')
    jump('read', True)
    emit('60003560e01c63' + w3.keccak(text='payInvoice(uint256)')[:4].hex() + '14')
    jump('pay', True)
    jump('revert')

    invoice_data = w3.codec.encode(
        ['address', 'uint256', 'uint8', 'string'], [merchant, 12000, 0, 'DEMO-ORDER-7'],
    )
    label('read')
    payload('invoice_data', invoice_data)
    emit('600054604052')  # Replace the status output with storage slot 0.
    emit('61' + len(invoice_data).to_bytes(2, 'big').hex() + '6000f3')

    history_data = w3.codec.encode(
        [field_type for _, field_type in FIELDS], [merchant, customer, 12000, 1200, 10800],
    )
    label('pay')
    emit('60005415')
    jump('pay_once', True)
    jump('revert')
    label('pay_once')
    emit('6001600055')
    payload('history_data', history_data)
    signature = 'InvoicePaid(uint256,' + ','.join(t for _, t in FIELDS) + ')'
    emit('60077f' + w3.keccak(text=signature).hex())
    emit('61' + len(history_data).to_bytes(2, 'big').hex() + '6000a200')

    labels['invoice_data'] = len(code)
    code.extend(invoice_data)
    labels['history_data'] = len(code)
    code.extend(history_data)
    for position, name in jumps + copies:
        code[position:position + 2] = labels[name].to_bytes(2, 'big')
    size = len(code).to_bytes(2, 'big').hex()
    # Fifteen bytes of creation code copy the runtime and return it.
    creation = bytes.fromhex('61' + size + '61000f60003961' + size + '6000f3')
    return creation + code


def prepare_demo(database_url=None):
    w3 = Web3(EthereumTesterProvider())
    merchant, customer = w3.eth.accounts[:2]
    deployment = w3.eth.wait_for_transaction_receipt(w3.eth.send_transaction({
        'from': merchant, 'data': fixture_bytecode(w3, merchant, customer),
    }))
    contract = w3.eth.contract(address=deployment.contractAddress, abi=ABI)
    reader = InvoiceReader(
        w3, contract.get_function_by_signature('readInvoice(uint256)'),
        {'merchant': 0, 'amount': 1, 'status': 2, 'order_id': 3},
        {'0': 'unpaid', '1': 'paid', '2': 'withdrawn'}, 2, w3.eth.chain_id,
    )
    event = contract.events.InvoicePaid()
    verifier = PaymentVerifier(
        w3, contract.address, w3.eth.chain_id, event, 'invoiceId',
        {name: name for name, _ in FIELDS},
    )
    app.dependency_overrides[invoice_reader] = lambda: reader
    app.dependency_overrides[payment_verifier] = lambda: verifier

    with TestClient(app) as client:
        before = client.get('/invoices', params={'invoice_id': '7'}).json()
        tx = contract.functions.payInvoice(7).transact({'from': customer})
        receipt = w3.eth.wait_for_transaction_receipt(tx)
        tx_hash = Web3.to_hex(tx)
        after = client.get('/invoices', params={'invoice_id': '7'}).json()
        verified = client.get('/payments/verify', params={'invoice_id': '7', 'tx_hash': tx_hash})
        wrong = client.get('/payments/verify', params={'invoice_id': '8', 'tx_hash': tx_hash})
        assert before['status'] == 'unpaid' and after['status'] == 'paid'
        assert before['amount'] == after['amount'] == '120.00'
        assert receipt.status == 1 and verified.json()['status'] == 'verified'
        assert wrong.status_code == 422

    proof = verifier.verify(tx_hash, '7', include_history=True)
    assert proof['historical_payment']['paid_amount'] == '108.00'
    evidence = {
        'environment': 'Local EthereumTester EVM fixture, no token transfer',
        'invoice_before': before, 'invoice_after': after,
        'verified': verified.json(),
        'historical_payment': proof['historical_payment'],
        'wrong_invoice': {'http_status': wrong.status_code, 'body': wrong.json()},
    }
    if database_url:
        schema = 'bpg_demo_' + uuid4().hex
        with psycopg.connect(database_url, autocommit=True) as admin:
            admin.execute(sql.SQL('CREATE SCHEMA {}').format(sql.Identifier(schema)))
        scoped_url = make_conninfo(database_url, options=f'-c search_path={schema}')
        store = PaymentStore(scoped_url)
        store.initialize()
        first = store.record_batch([proof])
        repeated = PaymentStore(scoped_url).record_batch([proof])
        assert len(first) == 1 and len(repeated) == 0
        with psycopg.connect(scoped_url) as conn:
            original, discount, paid = conn.execute(
                'SELECT original_amount, discount_amount, paid_amount FROM bpg_verified_payments'
            ).fetchone()
        assert tuple(map(str, (original, discount, paid))) == ('120.00', '12.00', '108.00')
        evidence['postgresql'] = {
            'schema': schema, 'first_insert_count': len(first), 'replayed_insert_count': len(repeated),
            'original_amount': str(original), 'discount_amount': str(discount), 'paid_amount': str(paid),
        }
    return evidence


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8012)
    parser.add_argument('--evidence', type=Path, help='Write demo results as JSON')
    parser.add_argument('--check-only', action='store_true')
    args = parser.parse_args()
    evidence = prepare_demo(os.getenv('BPG_DEMO_DATABASE_URL'))
    if args.evidence:
        args.evidence.write_text(json.dumps(evidence, indent=2), encoding='utf-8')
    print(json.dumps(evidence, indent=2), flush=True)
    if not args.check_only:
        app.add_api_route('/demo/results', lambda: evidence, methods=['GET'], tags=['Local demo evidence'])
        app.title = 'BPG API Demo — Local EVM'
        app.description = (
            'Local EVM fixture with invoice 7 and a mined InvoicePaid event. '
            'Invoice amount 120 MyUSD, fixture discount 12 MyUSD, recorded amount 108 MyUSD. '
            'Token transfers and Sepolia deployment require the group contracts. '
            'Use invoice_id 7 and tx_hash ' + evidence['verified']['tx_hash']
        )
        uvicorn.run(app, host='127.0.0.1', port=args.port)


if __name__ == '__main__':
    main()
