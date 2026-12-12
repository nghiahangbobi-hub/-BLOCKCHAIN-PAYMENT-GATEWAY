"""Validate the exported real Gateway interface against the backend adapters, without RPC."""
import json
from pathlib import Path

from hexbytes import HexBytes
from web3.datastructures import AttributeDict

from app.invoice_read import InvoiceReader
from app.payment_verification import PaymentVerifier


def test_exported_gateway_abi_matches_backend_configuration(monkeypatch):
    tests = Path(__file__).resolve().parent
    sample = json.loads((tests / 'fixtures/local-invoice-paid.json').read_text(encoding='utf-8'))
    monkeypatch.chdir(tests.parent)
    # Public ABI mapping fixture only; never read the developer's private .env.
    config = json.loads((tests / 'fixtures/gateway-config.json').read_text(encoding='utf-8'))
    for key, value in config.items():
        if value:
            monkeypatch.setenv(key, value)
    monkeypatch.setenv('SEPOLIA_RPC_URL', 'http://127.0.0.1:1')
    # This test replays the local ABI fixture, not the separate Sepolia deployment.
    monkeypatch.delenv('PAYMENT_DEPLOYMENT_MANIFEST', raising=False)
    monkeypatch.setenv('PAYMENT_GATEWAY_ADDRESS', sample['log']['address'])
    reader = InvoiceReader.from_config()
    verifier = PaymentVerifier.from_config()
    assert reader.getter.abi['outputs'][0]['components'][reader.fields['amount']]['name'] == 'amount'

    for name in ('discountAmount', 'paidAmount'):
        assert reader.getter.abi['outputs'][0]['components'][reader.fields[name]]['name'] == name

    # Replay a Gateway log captured by the Hardhat local deployment, with Web3's
    # usual byte types. The expected amounts came from a separate getInvoice call.
    assert sample['chainId'] == 31337
    raw = sample['log']
    log = AttributeDict({
        **raw, 'topics': [HexBytes(topic) for topic in raw['topics']],
        'data': HexBytes(raw['data']), 'transactionHash': HexBytes(raw['transactionHash']),
        'blockHash': HexBytes(raw['blockHash']),
    })
    assert verifier.is_payment_log(log)
    decoded = verifier.event.process_log(log)
    assert verifier.invoice_id(decoded) == sample['invoiceId']
    history = verifier.read_history(decoded, sample['timestamp'])
    invoice = sample['getInvoiceAfterWithdrawal']
    assert (history['merchant'], history['customer']) == (invoice['merchant'], invoice['customer'])
    assert (history['original_base_units'], history['discount_base_units'], history['paid_base_units']) == (
        invoice['originalRaw'], invoice['discountRaw'], invoice['paidRaw'],
    )
    assert (history['original_amount'], history['discount_amount'], history['paid_amount']) == (
        '120.00', '12.00', '108.00',
    )
