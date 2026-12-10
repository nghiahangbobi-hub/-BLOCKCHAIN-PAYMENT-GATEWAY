"""Load the single trusted Gateway deployment shared by payment and invoice reads."""

import json
import os
from pathlib import Path
from urllib.parse import urlsplit

from web3 import Web3
from web3.exceptions import Web3Exception


CHAIN_ID = 11155111
HARDHAT_CHAIN_ID = 31337
INVOICE_INTEGER_TYPES = r'u?int[0-9]*'


class PaymentConfigurationError(Exception):
    pass


def configured_chain_id():
    network = os.getenv('GAMEVAULT_NETWORK', 'sepolia')
    if network == 'hardhat':
        return HARDHAT_CHAIN_ID
    if network == 'sepolia':
        return CHAIN_ID
    raise PaymentConfigurationError('GAMEVAULT_NETWORK must be sepolia or hardhat')


def configured_rpc_url():
    if configured_chain_id() == HARDHAT_CHAIN_ID:
        rpc_url = os.getenv('HARDHAT_RPC_URL', 'http://127.0.0.1:8545')
        parsed = urlsplit(rpc_url)
        if (parsed.scheme != 'http' or parsed.hostname not in {'127.0.0.1', 'localhost', '::1'}
                or parsed.username is not None or parsed.path not in {'', '/'} or parsed.query or parsed.fragment):
            raise PaymentConfigurationError('Hardhat RPC must be an HTTP loopback origin')
        return rpc_url
    rpc_url = os.getenv('SEPOLIA_RPC_URL')
    if not rpc_url:
        raise PaymentConfigurationError('Missing settings: SEPOLIA_RPC_URL')
    return rpc_url


def load_gateway():
    manifest_path = os.getenv('PAYMENT_DEPLOYMENT_MANIFEST')
    if manifest_path:
        from .gateway_adapter import GatewayAdapter
        rpc_url = configured_rpc_url()
        web3 = Web3(Web3.HTTPProvider(rpc_url, request_kwargs={'timeout': 8}))
        adapter = GatewayAdapter.from_file(web3, manifest_path)
        return web3, adapter.gateway
    if configured_chain_id() == HARDHAT_CHAIN_ID:
        raise PaymentConfigurationError('Hardhat requires PAYMENT_DEPLOYMENT_MANIFEST')
    names = ('SEPOLIA_RPC_URL', 'PAYMENT_GATEWAY_ADDRESS', 'PAYMENT_GATEWAY_ABI_PATH')
    values = [os.getenv(name) for name in names]
    missing = [name for name, value in zip(names, values) if not value]
    if missing:
        raise PaymentConfigurationError(f'Missing settings: {", ".join(missing)}')

    rpc_url, address, abi_path = values
    try:
        address = Web3.to_checksum_address(address)
        if int(address, 16) == 0:
            raise ValueError('Zero gateway address')
        artifact = json.loads(Path(abi_path).read_text(encoding='utf-8'))
        abi = artifact['abi'] if isinstance(artifact, dict) else artifact
        web3 = Web3(Web3.HTTPProvider(rpc_url, request_kwargs={'timeout': 8}))
        return web3, web3.eth.contract(address=address, abi=abi)
    except (OSError, KeyError, TypeError, ValueError, Web3Exception) as error:
        raise PaymentConfigurationError('Invalid Gateway deployment configuration') from error


def require_chain(web3, chain_id):
    if web3.eth.chain_id != chain_id:
        raise PaymentConfigurationError('RPC network does not match the configured deployment')
