"""Prepare an isolated local API database for manual Sepolia/MetaMask acceptance.

Never reads wallet keys, signs transactions, deploys contracts or writes Supabase.
Run from the repository root using backend/.venv/Scripts/python.exe.
"""
import json
import secrets
import sys
from datetime import datetime, timezone
from pathlib import Path

import psycopg
from dotenv import dotenv_values
from psycopg.conninfo import conninfo_to_dict, make_conninfo
from web3 import Web3

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'backend'))
from app.gateway_adapter import GatewayAdapter

runtime = ROOT / 'docs/local/sepolia-e2e'
env_path = ROOT / 'backend/.env.sepolia-e2e'
if env_path.exists():
    raise SystemExit('Already prepared: reuse the existing profile; do not reset the database.')
local = dotenv_values(ROOT / 'backend/.env.hardhat')
db = conninfo_to_dict(local['PAYMENT_DATABASE_URL'])
if db.get('host') != '127.0.0.1' or db.get('port') != '55433' or db.get('user') != 'bpg_backend':
    raise SystemExit('Expected the existing isolated local PostgreSQL runtime.')
manifest_path = ROOT / 'contracts/ignition/deployments/payments-11155111-sepolia-v1.manifest.json'
manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
rpc = 'https://sepolia.gateway.tenderly.co'
web3 = Web3(Web3.HTTPProvider(rpc, request_kwargs={'timeout': 15}))
adapter = GatewayAdapter(web3, manifest)
block = adapter._block()
wallets = {'merchant': '0x9242FA5CCA46596508dC45F9dD2e5086710525e6',
           'customer': '0x47EC9377e23Ae2dB7B2A0D088Ff060D081d134C6',
           'outsider': manifest['deployer']}
balances = {}
for role, wallet in wallets.items():
    balances[role] = {'address': wallet, 'eth_wei': str(web3.eth.get_balance(wallet, block.number)),
                      'myusd_raw': str(adapter.token.functions.balanceOf(wallet).call(block_identifier=block.number)),
                      'nfts': adapter.loyalty.functions.balanceOf(wallet).call(block_identifier=block.number)}
adapter._same_block(block)
if any(int(balances[role]['eth_wei']) == 0 for role in ('merchant', 'customer')):
    raise SystemExit('Merchant and Customer both need free Sepolia ETH before testing.')
if int(balances['customer']['myusd_raw']) < 40000:
    raise SystemExit('Customer needs at least 400.00 demo MyUSD.')
admin = dotenv_values(ROOT / 'docs/local/gamevault-hardhat/.env.postgres')
database = 'gamevault_sepolia_e2e'
with psycopg.connect(host='127.0.0.1', port=55433, dbname='postgres', user='postgres',
                     password=admin['POSTGRES_PASSWORD'], autocommit=True) as conn:
    if conn.execute('SELECT 1 FROM pg_database WHERE datname=%s', (database,)).fetchone():
        raise SystemExit('Database already exists: inspect/recover it; never overwrite.')
    conn.execute('CREATE DATABASE gamevault_sepolia_e2e')
migrations = ('migrations/001_verified_payments.sql', 'migrations/002_payment_amounts.sql',
              'setup/epic03/001_operational.sql', 'setup/epic03/002_runtime_access.sql',
              'setup/epic04/001_siwe.sql', 'setup/epic04/002_documents.sql', 'setup/epic04/003_receipts.sql',
              'migrations/005_payment_listener_checkpoints.sql', 'setup/epic03/003_listener_checkpoint_access.sql',
              'migrations/004_bpg21_document_catalog.sql', 'setup/epic04/004_public_profile_access.sql',
              'migrations/006_marketplace.sql')
with psycopg.connect(host='127.0.0.1', port=55433, dbname=database, user='postgres',
                     password=admin['POSTGRES_PASSWORD'], autocommit=True) as conn:
    for relative in migrations:
        conn.execute((ROOT / 'backend' / relative).read_text(encoding='utf-8'), prepare=False)
db['dbname'] = database
settings = json.loads((ROOT / 'backend/tests/fixtures/gateway-config.json').read_text())
settings.update(GAMEVAULT_NETWORK='sepolia', SEPOLIA_RPC_URL=rpc,
                PAYMENT_DEPLOYMENT_MANIFEST=str(manifest_path), PAYMENT_DATABASE_URL=make_conninfo(**db),
                INVOICE_VND_RATE='25000.00', SIWE_ORIGIN='http://127.0.0.1:5173',
                IPFS_RPC_ORIGIN='http://127.0.0.1:55002', DOCUMENT_ENCRYPTION_KEY_HEX=secrets.token_hex(32))
if local.get('CATALOG_DATABASE_URL'):
    settings['CATALOG_DATABASE_URL'] = local['CATALOG_DATABASE_URL']
runtime.mkdir(parents=True, exist_ok=True)
stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')
baseline = {'chain_id': 11155111, 'block': block.number, 'gateway': adapter.gateway.address,
            'wallets': balances, 'order_ids': [f'SEP-E2E-{stamp}-A', f'SEP-E2E-{stamp}-B'],
            'amount_raw': '20000', 'origin': settings['SIWE_ORIGIN']}
(runtime / 'baseline.json').write_text(json.dumps(baseline, indent=2) + '\n', encoding='utf-8')
# JSON string quoting is also valid for dotenv values, including Windows paths.
env_path.write_text(''.join(f'{k}={json.dumps(v)}\n' for k, v in settings.items()), encoding='utf-8')
print(json.dumps({'status': 'prepared', **baseline}, indent=2))
