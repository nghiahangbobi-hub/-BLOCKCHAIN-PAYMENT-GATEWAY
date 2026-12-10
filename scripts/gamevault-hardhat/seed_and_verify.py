import json
import time
from pathlib import Path
from urllib.parse import urlencode
from uuid import uuid4

import httpx
from dotenv import dotenv_values
from eth_account import Account
from eth_account.messages import encode_defunct
from web3 import Web3

runtime = Path(__file__).resolve().parents[2] / 'docs' / 'local' / 'gamevault-hardhat'
settings = dotenv_values(runtime / '.env.wallets')
manifest = json.loads((runtime / 'deployment.json').read_text(encoding='utf-8'))
origin = 'http://127.0.0.1:5175'
web3 = Web3(Web3.HTTPProvider('http://127.0.0.1:8545', request_kwargs={'timeout': 8}))
assert web3.eth.chain_id == manifest['chainId'] == 31337
assert 'hardhat' in web3.client_version.lower()
merchant = Account.from_key(settings['MERCHANT_PRIVATE_KEY'])
customer = Account.from_key(settings['CUSTOMER_PRIVATE_KEY'])

def contract(name):
    entry = manifest['contracts'][name]
    return web3.eth.contract(address=entry['address'], abi=entry['abi'])

gateway, token = contract('PaymentGateway'), contract('MyUSD')

def call(client, method, path, **kwargs):
    response = client.request(method, '/api/' + path, **kwargs)
    if not response.is_success:
        raise RuntimeError(f'{method} {path}: {response.status_code} {response.text}')
    return response

def login(client, wallet):
    challenge = call(client, 'POST', 'auth/challenge', json={'wallet': wallet.address, 'chain_id': 31337}).json()
    signature = wallet.sign_message(encode_defunct(text=challenge['message'])).signature.to_0x_hex()
    auth = call(client, 'POST', 'auth/verify', json={'nonce': challenge['nonce'], 'signature': signature}).json()
    assert auth['wallet'] == wallet.address.lower() and auth['chain_id'] == 31337

def execute(client, wallet, attempt, function):
    transaction = function.build_transaction({'chainId': 31337, 'from': wallet.address,
                                              'nonce': web3.eth.get_transaction_count(wallet.address, 'pending')})
    sent = web3.eth.send_raw_transaction(wallet.sign_transaction(transaction).raw_transaction)
    if web3.eth.wait_for_transaction_receipt(sent).status != 1:
        raise RuntimeError(f'Local transaction {sent.to_0x_hex()} reverted')
    call(client, 'PUT', f'operations/attempts/{attempt}/hash', json={'tx_hash': sent.to_0x_hex()})
    result = call(client, 'POST', f'operations/attempts/{attempt}/reconcile', json={}).json()
    assert result['status'] == 'Success', result
    return (result, sent.to_0x_hex())

def create(client, order_id, amount):
    attempt, draft = str(uuid4()), str(uuid4())
    body = {'draft_id': draft, 'attempt_id': attempt, 'gateway_address': gateway.address, 'order_id': order_id,
            'items': [{'name': 'Gói demo GameVault', 'quantity': '1', 'unit_price': amount}], 'total_amount': amount}
    call(client, 'POST', 'operations/prepare-create', json=body)
    row, _ = execute(client, merchant, attempt, gateway.functions.createInvoice(order_id, int(amount.replace('.', ''))))
    invoice_id = row['invoice_id']
    doc = call(client, 'PUT', f'documents/invoices/{gateway.address}/{invoice_id}', json={}).json()
    assert doc['cid'] and doc['invoice_id'] == invoice_id
    return invoice_id

with httpx.Client(base_url=origin, headers={'Origin': origin}, timeout=20, trust_env=False) as seller, \
        httpx.Client(base_url=origin, headers={'Origin': origin}, timeout=20, trust_env=False) as buyer:
    login(seller, merchant)
    login(buyer, customer)
    call(seller, 'PUT', f'documents/merchant-profiles/{merchant.address}', json={
        'store_name': 'GameVault Local Demo', 'identification': 'Hồ sơ thử nghiệm',
        'refund_policy': 'Dữ liệu mô phỏng', 'publish_store_name': True,
    })
    existing = gateway.functions.findInvoiceId(merchant.address, 'LOCAL-RECEIPT-001').call()
    paid_id = str(existing) if existing else create(seller, 'LOCAL-RECEIPT-001', '29.00')
    if gateway.functions.getInvoice(int(paid_id)).call()[3] == 0:
        _, _, raw, _ = gateway.functions.quoteInvoice(int(paid_id), customer.address).call()
        for op, function in [('approve', token.functions.approve(gateway.address, raw)),
                             ('pay', gateway.functions.payInvoice(int(paid_id), raw))]:
            attempt = str(uuid4())
            call(buyer, 'POST', 'operations/attempts', json={'attempt_id': attempt, 'operation': op,
                 'gateway_address': gateway.address, 'invoice_id': paid_id})
            _, tx_hash = execute(buyer, customer, attempt, function)
    else:
        [log] = gateway.events.InvoicePaid().get_logs(
            from_block=manifest['evidence']['gatewayDeploymentBlock'], to_block='latest',
            argument_filters={'invoiceId': int(paid_id)},
        )
        assert log.args.customer == customer.address
        tx_hash = log.transactionHash.to_0x_hex()
    receipt_path = f'documents/receipts/{gateway.address}/{paid_id}/pdf'
    for _ in range(20):
        response = buyer.get(f'/api/{receipt_path}')
        if response.status_code == 200:
            break
        if response.status_code not in {403, 404}:
            response.raise_for_status()
        time.sleep(1)
    response.raise_for_status()
    assert response.headers['content-type'].split(';')[0] == 'application/pdf' and response.content.startswith(b'%PDF-')
    pdf = runtime / f'receipt-{paid_id}.pdf'
    pdf.write_bytes(response.content)
    history = call(buyer, 'GET', 'documents/history').json()
    assert any(row['invoice_id'] == paid_id and row['receipt_available'] and row['tx_hash'] == tx_hash for row in history), history
    existing = gateway.functions.findInvoiceId(merchant.address, 'LOCAL-CHECKOUT-001').call()
    unpaid_id = str(existing) if existing else create(seller, 'LOCAL-CHECKOUT-001', '29.00')
    assert call(buyer, 'GET', f'invoices?invoice_id={unpaid_id}').json()['status'] == 'unpaid'

result = {'paid_invoice_id': paid_id, 'unpaid_invoice_id': unpaid_id, 'payment_tx_hash': tx_hash,
          'receipt_pdf_bytes': pdf.stat().st_size, 'pdf': pdf.name,
          'checkout': f"{origin}/#/customer/checkout?{urlencode({'invoice': unpaid_id, 'chain': 31337, 'gateway': gateway.address})}",
          'receipt': f"{origin}/#/customer/documents?{urlencode({'invoice': paid_id, 'chain': 31337, 'gateway': gateway.address})}"}
(runtime / 'sample.json').write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
print(json.dumps(result))
