from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient
from hexbytes import HexBytes
from web3 import Web3
from web3.datastructures import AttributeDict
from web3.exceptions import BlockNotFound, TransactionNotFound

from app.main import app, payment_verifier
from app.payment_verification import (
    InvalidPaymentHistory, NoMatchingPayment, PaymentConfigurationError, PaymentRangeUnavailable, PaymentVerifier,
)


GATEWAY = Web3.to_checksum_address('0x' + '11' * 20)
OTHER = Web3.to_checksum_address('0x' + '22' * 20)
TX = '0x' + 'ab' * 32
BLOCK = HexBytes('0x' + 'bc' * 32)
CHAIN_ID = 11155111
ABI = [{
    'type': 'event',
    'name': 'InvoicePaid',
    'anonymous': False,
    'inputs': [{'name': 'invoiceId', 'type': 'uint256', 'indexed': True}],
}]


@pytest.fixture
def deployment():
    event = Web3().eth.contract(address=GATEWAY, abi=ABI).events.InvoicePaid()
    log = {
        'address': GATEWAY,
        'topics': [HexBytes(event.topic), HexBytes((7).to_bytes(32, 'big'))],
        'data': HexBytes('0x'),
        'transactionHash': HexBytes(TX),
        'transactionIndex': 0,
        'blockNumber': 17,
        'blockHash': BLOCK,
        'logIndex': 0,
    }
    receipt = {
        'to': GATEWAY, 'status': 1, 'blockNumber': 17, 'blockHash': BLOCK,
        'transactionHash': HexBytes(TX), 'logs': [log],
    }
    web3 = MagicMock()
    web3.eth.chain_id = CHAIN_ID
    web3.eth.get_block.return_value = AttributeDict({'hash': BLOCK})
    web3.eth.get_transaction_receipt.side_effect = lambda _hash: AttributeDict.recursive(receipt)
    return PaymentVerifier(web3, GATEWAY, CHAIN_ID, event, 'invoiceId'), receipt


def test_verified_log_and_repeated_read_have_the_same_identity(deployment):
    verifier, _ = deployment
    proof = verifier.verify(TX, '7')
    assert proof == {
        'status': 'verified',
        'chain_id': CHAIN_ID,
        'gateway_address': GATEWAY,
        'invoice_id': '7',
        'tx_hash': TX,
        'block_number': 17,
        'block_hash': Web3.to_hex(BLOCK),
        'log_index': 0,
    }
    assert verifier.verify(TX, '7') == proof


@pytest.mark.parametrize('case', ['reverted', 'wrong_contract', 'wrong_emitter', 'wrong_invoice', 'duplicate'])
def test_invalid_payment_evidence_is_rejected(deployment, case):
    verifier, receipt = deployment
    invoice = '7'
    if case == 'reverted':
        receipt['status'] = 0
    elif case == 'wrong_contract':
        receipt['to'] = OTHER
    elif case == 'wrong_emitter':
        receipt['logs'][0]['address'] = OTHER
    elif case == 'wrong_invoice':
        invoice = '8'
    else:
        receipt['logs'].append(dict(receipt['logs'][0], logIndex=1))

    with pytest.raises(NoMatchingPayment):
        verifier.verify(TX, invoice)


def test_receipt_missing_and_noncanonical_receipt_are_unconfirmed(deployment):
    verifier, _ = deployment
    verifier.web3.eth.get_block.return_value = AttributeDict({'hash': HexBytes('0x00')})
    assert verifier.verify(TX, '7') == {'status': 'unconfirmed'}
    verifier.web3.eth.get_block.side_effect = BlockNotFound('missing block')
    assert verifier.verify(TX, '7') == {'status': 'unconfirmed'}
    verifier.web3.eth.get_transaction_receipt.side_effect = TransactionNotFound("missing")
    assert verifier.verify(TX, '7') == {'status': 'unconfirmed'}


def test_wrong_rpc_chain_fails_before_reading_evidence(deployment):
    verifier, _ = deployment
    verifier.web3.eth.chain_id = 1
    with pytest.raises(PaymentConfigurationError):
        verifier.verify(TX, '7')
    verifier.web3.eth.get_transaction_receipt.assert_not_called()


def test_scan_yields_only_verified_matching_logs(deployment, monkeypatch):
    verifier, receipt = deployment
    log = verifier.event.process_log(AttributeDict.recursive(receipt['logs'][0]))
    other_log = AttributeDict({**log, 'args': AttributeDict({'invoiceId': 8})})
    read_logs = MagicMock(return_value=[log, other_log])
    monkeypatch.setattr(verifier.event, 'get_logs', read_logs)

    assert list(verifier.scan(16, 17)) == [verifier.verify(TX, '7')]
    read_logs.assert_called_once_with(from_block=16, to_block=17)


def test_checkpoint_scan_refuses_to_skip_an_unconfirmed_event(deployment, monkeypatch):
    verifier, receipt = deployment
    log = verifier.event.process_log(AttributeDict.recursive(receipt['logs'][0]))
    monkeypatch.setattr(verifier.event, 'get_logs', lambda **_: [log])
    verifier.web3.eth.get_transaction_receipt.side_effect = TransactionNotFound('not ready')
    with pytest.raises(PaymentRangeUnavailable):
        list(verifier.scan(16, 17, require_complete=True))


def test_checkpoint_scan_binds_indirect_payment_to_exact_gateway_log(deployment, monkeypatch):
    verifier, receipt = deployment
    receipt['to'] = OTHER
    log = verifier.event.process_log(AttributeDict.recursive(receipt['logs'][0]))
    monkeypatch.setattr(verifier.event, 'get_logs', lambda **_: [log])
    proof, = verifier.scan(16, 17, require_complete=True)
    assert proof['gateway_address'] == GATEWAY and proof['log_index'] == log.logIndex
    receipt['logs'][0]['logIndex'] += 1
    with pytest.raises(PaymentRangeUnavailable):
        list(verifier.scan(16, 17, require_complete=True))


def test_route_reports_verification_rejection_and_invalid_hash(deployment):
    verifier, _ = deployment
    app.dependency_overrides[payment_verifier] = lambda: verifier
    try:
        with TestClient(app) as client:
            assert client.get('/payments/verify', params={'invoice_id': '7', 'tx_hash': TX}).json()['status'] == 'verified'
            wrong_invoice = client.get('/payments/verify', params={'invoice_id': '8', 'tx_hash': TX})
            assert wrong_invoice.status_code == 422
            assert 'matching InvoicePaid' in wrong_invoice.json()['detail']
            invalid_hash = client.get('/payments/verify', params={'invoice_id': '7', 'tx_hash': '0x1'})
            assert invalid_hash.status_code == 422
    finally:
        app.dependency_overrides.clear()


def test_historical_amounts_are_exact_and_read_only_when_requested(deployment):
    verifier, receipt = deployment
    history_fields = {
        'merchant': 'seller', 'customer': 'payer', 'original_base_units': 'gross',
        'discount_base_units': 'discount', 'paid_base_units': 'net',
    }
    abi = [{
        **ABI[0],
        'inputs': ABI[0]['inputs'] + [
            {'name': name, 'type': abi_type, 'indexed': False}
            for name, abi_type in zip(history_fields.values(), ['address', 'address', 'uint256', 'uint256', 'uint256'])
        ],
    }]
    w3 = Web3()
    event = w3.eth.contract(address=GATEWAY, abi=abi).events.InvoicePaid()
    log = receipt['logs'][0]
    log['topics'][0] = HexBytes(event.topic)
    gross = 900719925474099301

    def encode_amounts(paid):
        return HexBytes(w3.codec.encode(
            ['address', 'address', 'uint256', 'uint256', 'uint256'],
            [GATEWAY, OTHER, gross, 301, paid],
        ))

    log['data'] = encode_amounts(gross - 301)
    verifier.web3.eth.get_block.return_value = AttributeDict({'hash': BLOCK, 'timestamp': 0})
    with_history = PaymentVerifier(verifier.web3, GATEWAY, CHAIN_ID, event, 'invoiceId', history_fields)
    assert 'historical_payment' not in with_history.verify(TX, '7')
    assert with_history.verify(TX, '7', include_history=True)['historical_payment'] == {
        'merchant': GATEWAY,
        'customer': OTHER,
        'original_base_units': str(gross),
        'discount_base_units': '301',
        'paid_base_units': str(gross - 301),
        'decimals': 2,
        'original_amount': '9007199254740993.01',
        'discount_amount': '3.01',
        'paid_amount': '9007199254740990.00',
        'paid_at': '1970-01-01T00:00:00+00:00',
    }

    log['data'] = encode_amounts(gross)
    assert with_history.verify(TX, '7')['status'] == 'verified'
    with pytest.raises(InvalidPaymentHistory):
        with_history.verify(TX, '7', include_history=True)


def test_listener_rejects_old_decimals_config(deployment, monkeypatch):
    verifier, _ = deployment
    contract = Web3().eth.contract(address=GATEWAY, abi=ABI)
    monkeypatch.setattr('app.payment_verification.load_gateway', lambda: (verifier.web3, contract))
    monkeypatch.setenv('MYUSD_DECIMALS', '6')
    monkeypatch.setenv('PAYMENT_EVENT_SIGNATURE', 'InvoicePaid(uint256)')
    monkeypatch.setenv('PAYMENT_EVENT_INVOICE_FIELD', 'invoiceId')
    with pytest.raises(PaymentConfigurationError):
        PaymentVerifier.from_config()
    monkeypatch.setenv('MYUSD_DECIMALS', '2')
    monkeypatch.delenv('PAYMENT_EVENT_HISTORY_FIELDS', raising=False)
    assert PaymentVerifier.from_config().gateway == GATEWAY
