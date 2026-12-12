"""Collect public Sepolia evidence and local DB projections. Never sends transactions."""
import json
import os
import sys
from pathlib import Path

import httpx
import psycopg
from dotenv import dotenv_values
from psycopg.rows import dict_row
from web3 import Web3

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'backend'))
from app.gateway_adapter import GatewayAdapter

runtime = ROOT / 'docs/local/sepolia-e2e'
baseline = json.loads((runtime / 'baseline.json').read_text())
settings = dotenv_values(ROOT / 'backend/.env.sepolia-e2e')
os.environ['GAMEVAULT_NETWORK'] = 'sepolia'
w3 = Web3(Web3.HTTPProvider(settings['SEPOLIA_RPC_URL'], request_kwargs={'timeout': 15}))
adapter = GatewayAdapter.from_file(w3, settings['PAYMENT_DEPLOYMENT_MANIFEST'])
block = adapter._block()
if baseline['chain_id'] != 11155111 or baseline['gateway'] != adapter.gateway.address:
    raise SystemExit('Wrong evidence network or Gateway.')
merchant = baseline['wallets']['merchant']['address']
customer = baseline['wallets']['customer']['address']
invoices = []
with psycopg.connect(settings['PAYMENT_DATABASE_URL'], connect_timeout=8,
                     options='-c default_transaction_read_only=on', row_factory=dict_row) as conn:
    for order in baseline['order_ids']:
        invoice_id = adapter.gateway.functions.findInvoiceId(merchant, order).call(block_identifier=block.number)
        row = {'order_id': order, 'invoice_id': str(invoice_id), 'status': 'not_created'}
        if invoice_id:
            invoice = adapter.gateway.functions.getInvoice(invoice_id).call(block_identifier=block.number)
            row['status'] = ('Unpaid', 'Paid', 'Withdrawn')[invoice[3]]
            row['amount_raw'] = str(invoice[2])
            row['expected_invoice_matches'] = invoice[0].lower() == merchant.lower() and str(invoice[2]) == baseline['amount_raw']
            reward_id = adapter.loyalty.functions.rewardTokenId(adapter.gateway.address, invoice_id).call(block_identifier=block.number)
            row['reward_token_id'] = str(reward_id)
            row['reward_owned_by_customer'] = bool(reward_id) and adapter.loyalty.functions.ownerOf(reward_id).call(block_identifier=block.number).lower() == customer.lower()
            row['events'] = []
            # Only this run's short block range; bounded public RPC log requests.
            for start in range(baseline['block'], block.number + 1, 100):
                for name in ('InvoiceCreated', 'InvoicePaid', 'FundsWithdrawn'):
                    for event in getattr(adapter.gateway.events, name)().get_logs(
                            from_block=start, to_block=min(start + 99, block.number),
                            argument_filters={'invoiceId': invoice_id}):
                        receipt = w3.eth.get_transaction_receipt(event.transactionHash)
                        row['events'].append({'name': name, 'args': dict(event.args),
                                              'hash': event.transactionHash.to_0x_hex(),
                                              'success': receipt.status == 1, 'block': receipt.blockNumber,
                                              'explorer': 'https://sepolia.etherscan.io/tx/' + event.transactionHash.to_0x_hex()})
            identity = (11155111, adapter.gateway.address.lower(), str(invoice_id))
            for table in ('bpg_verified_payments', 'bpg_invoice_documents', 'bpg_receipts'):
                # Allowlisted table names only; never dumps sessions, credentials or document plaintext.
                fields = {'bpg_verified_payments': 'historical_payment',
                          'bpg_invoice_documents': 'invoice_cid',
                          'bpg_receipts': 'receipt_id, receipt_cid, completed_at'}[table]
                row[table] = conn.execute(f'SELECT {fields} FROM {table} WHERE '
                    '(chain_id,gateway_address,invoice_id)=(%s,%s,%s)', identity).fetchone()
            if row['status'] == 'Paid':
                try:
                    adapter.gateway.functions.withdrawFunds(invoice_id).call(
                        {'from': customer}, block_identifier=block.number)
                    row['non_owner_withdraw_rejected'] = False
                except Exception as error:
                    from web3.exceptions import ContractLogicError
                    if not isinstance(error, ContractLogicError):
                        raise
                    row['non_owner_withdraw_rejected'] = True
        invoices.append(row)
with httpx.Client(timeout=8, trust_env=False) as client:
    auth_status = client.get(baseline['origin'] + '/api/operations/session').status_code
result = {'chain_id': 11155111, 'block': block.number, 'gateway': adapter.gateway.address,
          'customer_nfts': adapter.loyalty.functions.balanceOf(customer).call(block_identifier=block.number),
          'unauthenticated_session_rejected': auth_status == 401, 'invoices': invoices,
          'manual_checks_pending': ['MetaMask acceptance screenshots', 'authorized PDF download',
                                    'outsider authenticated document access denied'],
          'note': 'On-chain evidence alone does not certify the manual checks or full E2E.'}
adapter._same_block(block)
(runtime / 'evidence.json').write_text(json.dumps(result, indent=2, default=str) + '\n', encoding='utf-8')
print(json.dumps(result, indent=2, default=str))
