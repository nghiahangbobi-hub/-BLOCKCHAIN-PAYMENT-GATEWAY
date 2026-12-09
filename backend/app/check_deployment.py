"""Read-only Sepolia readiness. Prints public data only; never signs/sends."""

import json
import os
from pathlib import Path

from dotenv import load_dotenv
from web3 import Web3

from .gateway_adapter import GatewayAdapter
from .invoice_policy import configured_rate


def main():
    load_dotenv(Path(__file__).resolve().parents[1] / '.env')
    path = os.getenv('PAYMENT_DEPLOYMENT_MANIFEST') or str(Path(__file__).resolve().parents[2] /
            'contracts/ignition/deployments/payments-11155111-sepolia-v1.manifest.json')
    try:
        rpc = os.getenv('SEPOLIA_RPC_URL')
        if not rpc:
            print(json.dumps({'status': 'not_configured', 'missing': ['SEPOLIA_RPC_URL']}))
            return 1
        web3 = Web3(Web3.HTTPProvider(rpc, request_kwargs={'timeout': 15}))
        adapter = GatewayAdapter.from_file(web3, path)
        block = adapter._block()
        manifest = json.loads(Path(path).read_text(encoding='utf-8'))
        wallets = []
        for wallet in dict.fromkeys([manifest['deployer'], *manifest.get('demoWallets', [])]):
            wallet = Web3.to_checksum_address(wallet)
            wallets.append({'wallet': wallet, 'eth_wei': str(web3.eth.get_balance(wallet, block.number)),
                            'myusd_raw': str(adapter.token.functions.balanceOf(wallet).call(block_identifier=block.number))})
        adapter._same_block(block)
        print(json.dumps({'status': 'ready_read_only', 'chain_id': adapter.chain_id, 'block': block.number,
                          'gateway': adapter.gateway.address, 'wallets': wallets, 'configured_r': configured_rate()}))
    except Exception:
        # Do not print provider errors: their payload may include credential-bearing RPC URLs.
        print(json.dumps({'status': 'unavailable', 'message': 'Check private RPC settings, manifest and deployment dependencies'}))
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
