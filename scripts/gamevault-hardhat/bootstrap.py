import json
import secrets
from pathlib import Path

import psycopg
from psycopg import sql
from dotenv import dotenv_values
from eth_account import Account
from web3 import Web3

root = Path(__file__).resolve().parents[2]
runtime = root / 'docs' / 'local' / 'gamevault-hardhat'
backend = root / 'backend'
manifest_path = runtime / 'deployment.json'
if manifest_path.exists() or (backend / '.env.hardhat').exists():
    raise SystemExit('The local environment was already provisioned.')

rpc = 'http://127.0.0.1:8545'
web3 = Web3(Web3.HTTPProvider(rpc, request_kwargs={'timeout': 8}))
if web3.eth.chain_id != 31337 or 'hardhat' not in web3.client_version.lower():
    raise SystemExit('Expected the local Hardhat node on chain 31337.')

postgres = dotenv_values(runtime / '.env.postgres')
db = 'postgresql://{}:{}@127.0.0.1:55433/gamevault_hardhat'
backend_password = secrets.token_hex(24)
migrations = (
    'migrations/001_verified_payments.sql', 'migrations/002_payment_amounts.sql',
    'setup/epic03/001_operational.sql', 'setup/epic03/002_runtime_access.sql',
    'setup/epic04/001_siwe.sql', 'setup/epic04/002_documents.sql', 'setup/epic04/003_receipts.sql',
    'migrations/005_payment_listener_checkpoints.sql', 'setup/epic03/003_listener_checkpoint_access.sql',
    'migrations/004_bpg21_document_catalog.sql', 'setup/epic04/004_public_profile_access.sql',
    'migrations/006_marketplace.sql',
)
with psycopg.connect(db.format('postgres', postgres['POSTGRES_PASSWORD']), connect_timeout=8, autocommit=True) as conn:
    for relative in migrations:
        conn.execute((backend / relative).read_text(encoding='utf-8'), prepare=False)
    conn.execute(sql.SQL('ALTER ROLE bpg_backend LOGIN PASSWORD {}').format(sql.Literal(backend_password)))

merchant, customer = Account.create(), Account.create()
for wallet in (merchant, customer):
    funded = web3.provider.make_request('hardhat_setBalance', [wallet.address, hex(web3.to_wei(1_000, 'ether'))])
    if 'error' in funded or web3.eth.get_balance(wallet.address) != web3.to_wei(1_000, 'ether'):
        raise SystemExit('Hardhat failed to fund a demo wallet.')

deployer = web3.eth.accounts[0]

def confirmed(tx):
    receipt = web3.eth.wait_for_transaction_receipt(tx)
    if receipt.status != 1:
        raise RuntimeError(f'Local transaction reverted: {tx.to_0x_hex()}')
    return receipt

def deploy(name, *args):
    artifact = json.loads((root / 'contracts' / 'artifacts' / 'contracts' / f'{name}.sol' / f'{name}.json').read_text(encoding='utf-8'))
    constructor = web3.eth.contract(abi=artifact['abi'], bytecode=artifact['bytecode'])
    receipt = confirmed(constructor.constructor(*args).transact({'from': deployer}))
    return web3.eth.contract(address=receipt.contractAddress, abi=artifact['abi']), receipt

token, _ = deploy('MyUSD')
loyalty, _ = deploy('MyUSDLoyaltyNFT', 'ipfs://local-test-silver', 'ipfs://local-test-gold', 'ipfs://local-test-diamond')
gateway, deployment = deploy('PaymentGateway', token.address, loyalty.address)
confirmed(loyalty.functions.grantRole(loyalty.functions.MINTER_ROLE().call(), gateway.address).transact({'from': deployer}))
confirmed(token.functions.transfer(customer.address, 1_000_000).transact({'from': deployer}))
assert token.functions.balanceOf(customer.address).call() == 1_000_000

manifest = {
    'version': 'gamevault-hardhat-local', 'network': 'hardhatMainnet', 'chainId': 31337,
    'environment': 'local-simulation', 'deployer': deployer,
    'contracts': {name: {'address': contract.address, 'abi': contract.abi} for name, contract in
                  [('MyUSD', token), ('MyUSDLoyaltyNFT', loyalty), ('PaymentGateway', gateway)]},
    'merchantWallet': merchant.address, 'demoWallets': [customer.address],
    'evidence': {'gatewayDeploymentBlock': deployment.blockNumber, 'gatewayDeploymentHash': deployment.transactionHash.to_0x_hex()},
}
manifest_path.write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
(runtime / '.env.wallets').write_text(
    f'MERCHANT_ADDRESS={merchant.address}\nMERCHANT_PRIVATE_KEY={merchant.key.to_0x_hex()}\n'
    f'CUSTOMER_ADDRESS={customer.address}\nCUSTOMER_PRIVATE_KEY={customer.key.to_0x_hex()}\n', encoding='ascii')
settings = json.loads((backend / 'tests/fixtures/gateway-config.json').read_text(encoding='utf-8'))
settings.update(GAMEVAULT_NETWORK='hardhat', HARDHAT_RPC_URL=rpc,
                PAYMENT_DEPLOYMENT_MANIFEST='../docs/local/gamevault-hardhat/deployment.json',
                PAYMENT_DATABASE_URL=db.format('bpg_backend', backend_password), INVOICE_VND_RATE='25000.00',
                SIWE_ORIGIN='http://127.0.0.1:5175', IPFS_RPC_ORIGIN='http://127.0.0.1:55002',
                DOCUMENT_ENCRYPTION_KEY_HEX=secrets.token_hex(32))
(backend / '.env.hardhat').write_text(''.join(f"{key}='{value}'\n" for key, value in settings.items()), encoding='ascii')
(root / 'frontend' / '.env.gamevault-local').write_text(
    'GAMEVAULT_MANIFEST=../docs/local/gamevault-hardhat/deployment.json\nGAMEVAULT_API_ORIGIN=http://127.0.0.1:8001\n', encoding='ascii')
print(f'Merchant {merchant.address}\nCustomer {customer.address}\nMyUSD {token.address}\nGateway {gateway.address}')
print('Funding: 1000 Hardhat ETH in each wallet and 10000.00 MyUSD in the Customer wallet.')
