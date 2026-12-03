"""Stream verified InvoicePaid proofs from a configured Sepolia deployment."""

import argparse
import json
import sys
from math import isfinite
from time import sleep

from dotenv import load_dotenv
from requests.exceptions import RequestException
from web3.exceptions import Web3Exception

from .payment_verification import PaymentConfigurationError, PaymentVerifier


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--from-block', type=int, help='First block to scan, inclusive')
    parser.add_argument('--interval', type=float, default=5, help='Seconds between polls')
    args = parser.parse_args()
    if not isfinite(args.interval) or args.interval <= 0 or (args.from_block is not None and args.from_block < 0):
        parser.error('Expected a positive interval and a non-negative start block')

    load_dotenv()
    try:
        verifier = PaymentVerifier.from_config()
    except (PaymentConfigurationError, Web3Exception) as error:
        parser.exit(1, f'{error}\n')

    next_block = args.from_block
    while True:
        try:
            verifier.check_network()
            tip = verifier.web3.eth.block_number
            if next_block is None:
                next_block = tip
            while next_block <= tip:
                last_block = min(next_block + 99, tip)
                proofs = list(verifier.scan(next_block, last_block))
                for proof in proofs:
                    print(json.dumps(proof), flush=True)
                next_block = last_block + 1
        except PaymentConfigurationError as error:
            parser.exit(1, f'{error}\n')
        except (RequestException, Web3Exception) as error:
            print(f'Unable to verify the current block range ({type(error).__name__}). Retrying.', file=sys.stderr)
        sleep(args.interval)


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        pass
