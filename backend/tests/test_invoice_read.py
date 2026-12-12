from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient
from requests.exceptions import Timeout
from web3 import Web3
from web3.providers import BaseProvider

from app.gateway import CHAIN_ID, PaymentConfigurationError
from app.invoice_read import InvalidInvoiceData, InvoiceReader
from app.main import app, invoice_reader


def test_only_official_getter_custom_error_becomes_not_found():
    from app.invoice_read import InvoiceNotFound
    from web3.exceptions import ContractCustomError
    getter = MagicMock()
    getter.abi = {'name': 'getInvoice', 'inputs': [{'type': 'uint256'}]}
    selector = Web3.keccak(text='InvoiceNotFound()')[:4].hex().removeprefix('0x')
    getter.return_value.call.side_effect = ContractCustomError('reverted', data='0x' + selector)
    web3 = MagicMock()
    web3.eth.chain_id = CHAIN_ID
    web3.is_encodable.return_value = True
    reader = InvoiceReader(web3, getter, {}, {}, 2)
    with pytest.raises(InvoiceNotFound):
        reader.read('1')
    getter.abi['name'] = 'anotherGetter'
    with pytest.raises(ContractCustomError):
        reader.read('1')


GATEWAY = Web3.to_checksum_address('0x' + '11' * 20)
MERCHANT = Web3.to_checksum_address('0x' + '22' * 20)
OUTPUTS = [
    {'name': 'seller', 'type': 'address'},
    {'name': 'gross', 'type': 'uint256'},
    {'name': 'state', 'type': 'uint8'},
    {'name': 'orderRef', 'type': 'string'},
]


class InvoiceRPC(BaseProvider):
    chain_id = CHAIN_ID
    values = (MERCHANT, 900719925474099301, 7, 'ORDER-7')

    def make_request(self, method, params):
        if method == 'eth_chainId':
            result = hex(self.chain_id)
        elif method == 'eth_call':
            assert params[0]['to'] == GATEWAY
            assert params[0]['data'] == Web3.to_hex(Web3.keccak(text='readInvoice(uint256)')[:4] + (7).to_bytes(32, 'big'))
            outputs = [field['type'] for field in OUTPUTS]
            values = self.values
            if self.tuple_output:
                outputs = ['(' + ','.join(outputs) + ')']
                values = [values]
            result = Web3.to_hex(Web3().codec.encode(outputs, values))
        else:
            raise AssertionError(f'Unexpected RPC method {method}')
        return {'jsonrpc': '2.0', 'id': 1, 'result': result}


@pytest.fixture
def setup_reader(monkeypatch):
    provider = InvoiceRPC()
    w3 = Web3(provider)

    def load_gateway():
        outputs = OUTPUTS
        if provider.tuple_output:
            outputs = [{'name': 'invoice', 'type': 'tuple', 'components': OUTPUTS}]
        abi = [{
            'type': 'function', 'name': 'readInvoice', 'stateMutability': 'view',
            'inputs': [{'name': 'id', 'type': 'uint256'}],
            'outputs': outputs,
        }]
        return w3, w3.eth.contract(address=GATEWAY, abi=abi)

    provider.tuple_output = False
    monkeypatch.setattr('app.invoice_read.load_gateway', load_gateway)
    monkeypatch.setenv('INVOICE_GETTER_SIGNATURE', 'readInvoice(uint256)')
    monkeypatch.setenv('INVOICE_GETTER_FIELDS', '{"merchant":0,"amount":1,"status":2,"order_id":3}')
    monkeypatch.setenv('INVOICE_STATUS_MAP', '{"7":"unpaid","9":"paid","11":"withdrawn"}')
    monkeypatch.setenv('MYUSD_DECIMALS', '2')
    return provider


@pytest.mark.parametrize('tuple_output', [False, True])
def test_reads_onchain_invoice_without_rounding(setup_reader, tuple_output):
    setup_reader.tuple_output = tuple_output
    reader = InvoiceReader.from_config()

    assert reader.read('7') == {
        'chain_id': CHAIN_ID, 'gateway_address': GATEWAY, 'invoice_id': '7',
        'merchant': MERCHANT, 'amount_base_units': '900719925474099301',
        'amount': '9007199254740993.01', 'decimals': 2, 'status': 'unpaid', 'order_id': 'ORDER-7',
    }


def test_invalid_mapping_fails_before_rpc(setup_reader, monkeypatch):
    monkeypatch.setenv('INVOICE_GETTER_FIELDS', '{"merchant":1,"amount":0,"status":2}')
    with pytest.raises(PaymentConfigurationError):
        InvoiceReader.from_config()


def test_old_six_decimal_config_requires_explicit_update(setup_reader, monkeypatch):
    monkeypatch.setenv('MYUSD_DECIMALS', '6')
    with pytest.raises(PaymentConfigurationError):
        InvoiceReader.from_config()


def test_api_distinguishes_missing_invalid_and_unavailable(setup_reader):
    app.dependency_overrides[invoice_reader] = InvoiceReader.from_config
    try:
        with TestClient(app) as client:
            def lookup(invoice_id):
                return client.get('/invoices', params={'invoice_id': invoice_id})

            assert lookup('7').json()['status'] == 'unpaid'
            assert lookup('07').status_code == 422
            setup_reader.values = ('0x' + '00' * 20, 0, 7, '')
            assert lookup('7').status_code == 404
            setup_reader.values = (MERCHANT, 123, 3, '')
            assert lookup('7').status_code == 503
            setup_reader.chain_id = 1
            assert lookup('7').status_code == 503
    finally:
        del app.dependency_overrides[invoice_reader]


def test_timeout_is_reported_separately():
    reader = MagicMock()
    reader.read.side_effect = Timeout()
    app.dependency_overrides[invoice_reader] = lambda: reader
    try:
        with TestClient(app) as client:
            assert client.get('/invoices', params={'invoice_id': '7'}).status_code == 504
    finally:
        del app.dependency_overrides[invoice_reader]


@pytest.mark.parametrize('status,discount,paid', [
    (7, 0, 0), (9, 1200, 10800), (11, 0, 12000), (11, 1200, 10800),
    (7, 0, 12000), (9, 0, 0), (11, 1200, 10801),
])
def test_public_payment_history(setup_reader, monkeypatch, status, discount, paid):
    # Reversed fields exercise mapping by ABI name, not fixed positions.
    monkeypatch.setattr(__name__ + '.OUTPUTS', OUTPUTS + [
        {'name': 'paidAmount', 'type': 'uint256'}, {'name': 'discountAmount', 'type': 'uint256'},
    ])
    setup_reader.tuple_output = True
    setup_reader.values = (MERCHANT, 12000, status, 'ORDER-7', paid, discount)
    reader = InvoiceReader.from_config()
    if (status == 7 and paid) or (status != 7 and paid + discount != 12000):
        with pytest.raises(InvalidInvoiceData):
            reader.read('7')
        return
    invoice = reader.read('7')
    if status == 7:
        assert 'paid_amount' not in invoice and 'discount_amount' not in invoice
    else:
        assert invoice['paid_base_units'] == str(paid)
        assert invoice['discount_base_units'] == str(discount)
        assert invoice['paid_amount'] == ('108.00' if discount else '120.00')
        assert invoice['discount_amount'] == ('12.00' if discount else '0.00')


def test_partial_history_is_not_a_legacy_getter(setup_reader, monkeypatch):
    monkeypatch.setattr(__name__ + '.OUTPUTS', OUTPUTS + [{'name': 'paidAmount', 'type': 'uint256'}])
    with pytest.raises(PaymentConfigurationError):
        InvoiceReader.from_config()
