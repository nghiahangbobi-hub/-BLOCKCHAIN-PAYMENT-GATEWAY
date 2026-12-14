import json
from pathlib import Path
from types import SimpleNamespace

import pytest
from eth_abi import encode
from hexbytes import HexBytes
from web3 import Web3
from web3.contract.contract import ContractFunction
from web3.datastructures import AttributeDict
from web3.exceptions import TransactionNotFound

from app.gateway_adapter import GatewayAdapter
from app.gateway import PaymentConfigurationError
from app.operations_models import Identity, OperationalConflict, Principal

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = json.loads((ROOT / 'contracts/ignition/deployments/payments-11155111-sepolia-v1.manifest.json').read_text())
WALLET = '0x' + '12' * 20
HASH = HexBytes('0x' + '11' * 32)
BLOCK_HASH = HexBytes('0x' + '22' * 32)


@pytest.fixture
def chain(monkeypatch):
    real = Web3()
    gateway = MANIFEST['contracts']['PaymentGateway']['address']
    block = AttributeDict({'number': 10, 'hash': BLOCK_HASH, 'timestamp': 1760000000})
    eth = SimpleNamespace(chain_id=11155111, contract=real.eth.contract,
                          get_block=lambda _: block, get_code=lambda *a, **k: b'\x01')
    adapter = GatewayAdapter(SimpleNamespace(eth=eth), MANIFEST)
    state = {'lookup': 0, 'invoice': [WALLET, 'order', 2900, 0, '0x' + '00' * 20, 0, 0]}
    def call(function, *a, **k):
        return {'myUsd': adapter.token.address, 'loyalty': adapter.loyalty.address, 'decimals': 2,
                'MINTER_ROLE': b'\x00' * 32, 'hasRole': True, 'getInvoice': state['invoice'],
                'findInvoiceId': state['lookup']}[function.fn_name]
    monkeypatch.setattr(ContractFunction, 'call', call)
    return adapter, eth, state


def test_manifest_and_pinned_read_and_lookup(chain):
    adapter, eth, state = chain
    identity = Identity(11155111, adapter.gateway.address, '1')
    assert adapter.read_invoice(identity).original_raw == 2900
    draft = {'merchant_address': WALLET.lower(), 'gateway_address': identity.gateway, 'order_id': 'order'}
    actor = Principal(WALLET, 11155111)
    assert adapter.check_create(actor, draft)
    state['lookup'] = 1
    assert not adapter.check_create(actor, draft)
    eth.chain_id = 31337
    with pytest.raises(PaymentConfigurationError):
        adapter.read_invoice(identity)


def create_receipt(chain):
    adapter, eth, state = chain
    contract = adapter.gateway
    topic = contract.events.InvoiceCreated().topic
    log = AttributeDict({'address': contract.address, 'topics': [HexBytes(topic), HexBytes(encode(['uint256'], [1])),
                         HexBytes(encode(['address'], [WALLET]))], 'data': HexBytes(encode(['string', 'uint256'], ['order', 2900])),
                         'transactionHash': HASH, 'blockHash': BLOCK_HASH, 'blockNumber': 10,
                         'transactionIndex': 0, 'logIndex': 0})
    receipt = AttributeDict({'transactionHash': HASH, 'to': contract.address, 'blockHash': BLOCK_HASH,
                            'blockNumber': 10, 'status': 1, 'logs': [log]})
    transaction = {'hash': HASH, 'from': WALLET, 'to': contract.address,
                   'input': contract.encode_abi('createInvoice', args=['order', 2900])}
    eth.get_transaction_receipt = lambda _: receipt
    eth.get_transaction = lambda _: AttributeDict(transaction)
    row = {'chain_id': 11155111, 'gateway_address': contract.address.lower(), 'wallet_address': WALLET.lower(),
           'operation': 'create', 'invoice_id': None, 'tx_hash': HASH.to_0x_hex()}
    return row, transaction, receipt


def test_create_decodes_real_abi_and_never_guesses_counter(chain):
    row, _, _ = create_receipt(chain)
    resolved = chain[0].verify_receipt(row)
    assert resolved.status == 'Success'
    assert resolved.identity.invoice_id == '1'
    assert resolved.invoice.order_id == 'order'


@pytest.mark.parametrize('wrapper_type', [2, 4])
def test_delegated_create_binds_gateway_event_to_draft_and_invoice(chain, wrapper_type):
    row, transaction, receipt = create_receipt(chain)
    row.update(draft_order_id='order', draft_total_amount='29.00')
    wrapper = '0x' + '42' * 20
    transaction.update(type=wrapper_type, to=wrapper, input='0xcef6d209')
    chain[1].get_transaction_receipt = lambda _: AttributeDict(dict(receipt, type=wrapper_type, to=wrapper, **{'from': WALLET}))

    resolved = chain[0].verify_receipt(row)
    assert resolved.status == 'Success'
    assert resolved.identity.invoice_id == '1'

    for wrong in ({'draft_order_id': 'other'}, {'draft_total_amount': '28.00'}):
        with pytest.raises(OperationalConflict):
            chain[0].verify_receipt({**row, **wrong})

    chain[1].get_transaction_receipt = lambda _: AttributeDict(dict(receipt, type=wrapper_type, to=wrapper, status=0, **{'from': WALLET}))
    assert chain[0].verify_receipt(row).status == 'Unknown'


def test_wrong_sender_cannot_complete_persisted_attempt(chain):
    row, transaction, _ = create_receipt(chain)
    transaction['from'] = '0x' + '34' * 20
    with pytest.raises(OperationalConflict):
        chain[0].verify_receipt(row)


def test_wrong_create_event_amount_fails_against_calldata(chain):
    row, transaction, _ = create_receipt(chain)
    transaction['input'] = chain[0].gateway.encode_abi('createInvoice', args=['order', 2800])
    with pytest.raises(OperationalConflict):
        chain[0].verify_receipt(row)


def test_pending_and_reverted_create_never_get_invoice_identity(chain):
    row, _, receipt = create_receipt(chain)
    chain[1].get_transaction_receipt = lambda _: AttributeDict(dict(receipt, status=0))
    assert chain[0].verify_receipt(row).status == 'Failed'
    assert chain[0].verify_receipt(row).identity is None
    def missing(_):
        raise TransactionNotFound('pending')
    chain[1].get_transaction_receipt = missing
    assert chain[0].verify_receipt(row).status == 'Unknown'


def test_missing_expected_event_never_completes_create(chain):
    row, _, receipt = create_receipt(chain)
    chain[1].get_transaction_receipt = lambda _: AttributeDict(dict(receipt, logs=[]))
    with pytest.raises(OperationalConflict):
        chain[0].verify_receipt(row)


@pytest.mark.parametrize('operation,delegated', [('approve', None), ('pay', None), ('withdraw', None),
                                                ('pay', 4), ('withdraw', 4), ('pay', 2), ('withdraw', 2)])
def test_other_operations_are_bound_to_input_sender_identity_and_historical_event(chain, operation, delegated, monkeypatch):
    settings = json.loads((ROOT / 'backend/tests/fixtures/gateway-config.json').read_text())
    monkeypatch.setenv('PAYMENT_EVENT_HISTORY_FIELDS', settings['PAYMENT_EVENT_HISTORY_FIELDS'])
    adapter, eth, state = chain
    merchant = WALLET if operation == 'withdraw' else '0x' + '34' * 20
    state['invoice'] = [merchant, 'order', 2900, 2 if operation == 'withdraw' else 1, WALLET, 290, 2610]
    contract = adapter.token if operation == 'approve' else adapter.gateway
    name = {'approve': 'Approval', 'pay': 'InvoicePaid', 'withdraw': 'FundsWithdrawn'}[operation]
    event = contract.events[name]()
    fields = {'approve': {'owner': WALLET, 'spender': adapter.gateway.address, 'value': 2610},
              'pay': {'invoiceId': 1, 'merchant': merchant, 'customer': WALLET,
                      'originalAmount': 2900, 'discountAmount': 290, 'paidAmount': 2610},
              'withdraw': {'invoiceId': 1, 'merchant': merchant, 'amount': 2610}}[operation]
    indexed = [field for field in event.abi['inputs'] if field['indexed']]
    plain = [field for field in event.abi['inputs'] if not field['indexed']]
    topics = [HexBytes(event.topic)] + [HexBytes(encode([f['type']], [fields[f['name']]])) for f in indexed]
    data = HexBytes(encode([f['type'] for f in plain], [fields[f['name']] for f in plain]))
    log = AttributeDict({'address': contract.address, 'topics': topics, 'data': data, 'transactionHash': HASH,
                         'blockHash': BLOCK_HASH, 'blockNumber': 10, 'transactionIndex': 0, 'logIndex': 0})
    receipt = AttributeDict({'transactionHash': HASH, 'to': contract.address, 'blockHash': BLOCK_HASH,
                            'blockNumber': 10, 'status': 1, 'logs': [log]})
    fn, args = {'approve': ('approve', [adapter.gateway.address, 2610]),
                'pay': ('payInvoice', [1, 2610]), 'withdraw': ('withdrawFunds', [1])}[operation]
    transaction = {'hash': HASH, 'from': WALLET, 'to': contract.address, 'input': contract.encode_abi(fn, args=args)}
    if delegated:
        wrapper = '0x' + '42' * 20
        transaction.update(type=delegated, to=wrapper, input='0xcef6d209')
        receipt = AttributeDict(dict(receipt, type=delegated, to=wrapper, **{'from': WALLET}))
    eth.get_transaction_receipt = lambda _: receipt
    eth.get_transaction = lambda _: AttributeDict(transaction)
    row = {'chain_id': 11155111, 'gateway_address': adapter.gateway.address.lower(), 'wallet_address': WALLET.lower(),
           'operation': operation, 'invoice_id': '1', 'tx_hash': HASH.to_0x_hex()}
    result = adapter.verify_receipt(row)
    assert result.status == 'Success'
    if operation == 'pay':
        assert result.payment_proof['invoice_id'] == '1'
        assert result.payment_proof['tx_hash'] == HASH.to_0x_hex()
        assert result.payment_proof['block_hash'] == BLOCK_HASH.to_0x_hex()
        assert result.payment_proof['historical_payment']['paid_amount'] == '26.10'
        assert result.payment_proof['historical_payment']['customer'] == WALLET
    else:
        assert result.payment_proof is None
    if delegated:
        # A type-4 wrapper does not relax the sender, emitter, historical amount or canonical proof.
        transaction['from'] = '0x' + '56' * 20
        with pytest.raises(OperationalConflict):
            adapter.verify_receipt(row)
        transaction['from'] = WALLET
        eth.get_transaction_receipt = lambda _: AttributeDict(dict(receipt, type=0))
        with pytest.raises(OperationalConflict):
            adapter.verify_receipt(row)
        foreign = AttributeDict(dict(log, address=adapter.token.address))
        eth.get_transaction_receipt = lambda _: AttributeDict(dict(receipt, logs=[foreign]))
        with pytest.raises(OperationalConflict):
            adapter.verify_receipt(row)
        eth.get_transaction_receipt = lambda _: AttributeDict(dict(receipt, logs=[log, log]))
        with pytest.raises(OperationalConflict):
            adapter.verify_receipt(row)
        original_invoice = state['invoice'][:]
        state['invoice'][6] = 2609
        eth.get_transaction_receipt = lambda _: receipt
        with pytest.raises(OperationalConflict):
            adapter.verify_receipt(row)
        state['invoice'] = original_invoice
        eth.get_transaction_receipt = lambda _: AttributeDict(dict(receipt, status=0))
        assert adapter.verify_receipt(row).status == 'Unknown'
        eth.get_transaction_receipt = lambda _: receipt
    row['invoice_id'] = '2'
    if operation != 'approve':
        with pytest.raises(OperationalConflict):
            adapter.verify_receipt(row)


def test_foreign_emitter_is_not_invoice_created(chain):
    row, _, receipt = create_receipt(chain)
    log = AttributeDict(dict(receipt.logs[0], address=chain[0].token.address))
    chain[1].get_transaction_receipt = lambda _: AttributeDict(dict(receipt, logs=[log]))
    with pytest.raises(OperationalConflict):
        chain[0].verify_receipt(row)


def test_changed_canonical_block_keeps_receipt_unknown(chain):
    row, _, _ = create_receipt(chain)
    chain[1].get_block = lambda _: AttributeDict({'number': 10, 'hash': HexBytes('0x' + '33' * 32)})
    assert chain[0].verify_receipt(row).status == 'Unknown'


def test_existing_gateway_loader_consumes_manifest_without_manual_address(monkeypatch):
    from app.gateway import load_gateway
    monkeypatch.setenv('PAYMENT_DEPLOYMENT_MANIFEST', str(ROOT / 'contracts/ignition/deployments/payments-11155111-sepolia-v1.manifest.json'))
    monkeypatch.setenv('SEPOLIA_RPC_URL', 'http://127.0.0.1:1')  # construction does not perform a request
    monkeypatch.delenv('PAYMENT_GATEWAY_ADDRESS', raising=False)
    _, contract = load_gateway()
    assert contract.address == MANIFEST['contracts']['PaymentGateway']['address']
