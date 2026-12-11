"""Top up the existing demo wallets on the running Hardhat Local node only."""

import argparse
import json
import re
import urllib.error
import urllib.request
from decimal import Decimal
from pathlib import Path

RPC = 'http://127.0.0.1:8545'
TARGET_WEI = 1_000 * 10**18
MANIFEST = Path(__file__).resolve().parents[2] / 'docs/local/gamevault-hardhat/deployment.json'


def rpc(method, params):
    payload = json.dumps({'jsonrpc': '2.0', 'id': 1, 'method': method, 'params': params}).encode()
    request = urllib.request.Request(RPC, data=payload, headers={'Content-Type': 'application/json'})
    # Never forward local admin RPC calls through a system proxy.
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    with opener.open(request, timeout=8) as response:
        result = json.load(response)
    if 'error' in result or 'result' not in result:
        raise RuntimeError(f'Local RPC failed: {method}')
    return result['result']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Only verify the node and read balances.')
    args = parser.parse_args()
    manifest = json.loads(MANIFEST.read_text(encoding='utf-8'))
    if (manifest.get('chainId') != 31337 or manifest.get('network') != 'hardhatMainnet'
            or manifest.get('environment') != 'local-simulation'):
        raise ValueError('Expected an existing Hardhat Local demo manifest.')
    customers = manifest.get('demoWallets', [])
    if len(customers) != 1:
        raise ValueError('Expected exactly one existing Customer wallet.')
    wallets = [('Merchant', manifest.get('merchantWallet')), ('Customer', customers[0])]
    if any(not isinstance(address, str) or not re.fullmatch(r'0x[0-9a-fA-F]{40}', address)
           for _, address in wallets) or wallets[0][1].lower() == wallets[1][1].lower():
        raise ValueError('Expected two distinct, valid demo wallet addresses.')

    chain_id = int(rpc('eth_chainId', []), 16)
    client = rpc('web3_clientVersion', [])
    if chain_id != 31337 or 'hardhat' not in client.lower():
        raise ValueError('Expected Hardhat Local on chain 31337; no balances changed.')
    print(f'RPC {RPC}; chain ID {chain_id}; client {client}', flush=True)
    # A new empty node must not silently replace the existing demo chain.
    for name in ('MyUSD', 'PaymentGateway'):
        if rpc('eth_getCode', [manifest['contracts'][name]['address'], 'latest']) == '0x':
            raise ValueError(f'Existing {name} deployment is absent; no balances changed.')
    before = {address: int(rpc('eth_getBalance', [address, 'latest']), 16) for _, address in wallets}
    for role, address in wallets:
        if not args.check and before[address] < TARGET_WEI:
            rpc('hardhat_setBalance', [address, hex(TARGET_WEI)])
        after = int(rpc('eth_getBalance', [address, 'latest']), 16)
        if not args.check and after < TARGET_WEI:
            raise RuntimeError(f'RPC verification failed for {role}: balance below 1000 ETH.')
        print(f'{role} {address}: {Decimal(after) / Decimal(10**18)} ETH ({after} wei)', flush=True)


if __name__ == '__main__':
    try:
        main()
    except (OSError, urllib.error.URLError, ValueError, KeyError, RuntimeError) as exc:
        raise SystemExit(f'Local funding stopped: {exc}') from None
