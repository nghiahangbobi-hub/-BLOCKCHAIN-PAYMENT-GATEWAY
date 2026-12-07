"""Validate the exported real Gateway interface against the backend adapters, without RPC."""
from pathlib import Path

from app.invoice_read import InvoiceReader
from app.payment_verification import PaymentVerifier


def test_exported_gateway_abi_matches_backend_configuration(monkeypatch):
    abi = Path(__file__).resolve().parents[2] / 'contracts/abi/PaymentGateway.json'
    settings = {
        'SEPOLIA_RPC_URL': 'http://127.0.0.1:1',
        'PAYMENT_GATEWAY_ADDRESS': '0x0000000000000000000000000000000000000001',
        'PAYMENT_GATEWAY_ABI_PATH': str(abi),
        'PAYMENT_EVENT_SIGNATURE': 'InvoicePaid(uint256,address,address,uint256,uint256,uint256)',
        'PAYMENT_EVENT_INVOICE_FIELD': 'invoiceId',
        'PAYMENT_EVENT_HISTORY_FIELDS': '{"merchant":"merchant","customer":"customer","original_base_units":"originalAmount","discount_base_units":"discountAmount","paid_base_units":"paidAmount"}',
        'INVOICE_GETTER_SIGNATURE': 'getInvoice(uint256)',
        'INVOICE_GETTER_FIELDS': '{"merchant":0,"order_id":1,"amount":2,"status":3}',
        'INVOICE_STATUS_MAP': '{"0":"unpaid","1":"paid","2":"withdrawn"}',
        'MYUSD_DECIMALS': '2',
    }
    for key, value in settings.items():
        monkeypatch.setenv(key, value)
    reader = InvoiceReader.from_config()
    verifier = PaymentVerifier.from_config()
    assert reader.getter.abi['outputs'][0]['components'][reader.fields['amount']]['name'] == 'amount'
    assert verifier.historical_fields['paid_base_units'] == 'paidAmount'
