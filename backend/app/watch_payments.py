"""Stream verified InvoicePaid proofs from a configured Gateway deployment."""

import argparse
import json
import os
import sys
from math import isfinite
from pathlib import Path
from time import sleep

import psycopg
from dotenv import load_dotenv
from requests.exceptions import RequestException
from web3 import Web3
from web3.exceptions import Web3Exception

from .gateway import CHAIN_ID, PaymentConfigurationError
from .payment_store import PaymentEvidenceConflict, PaymentStore
from .payment_verification import InvalidPaymentHistory, PaymentRangeUnavailable, PaymentVerifier


class CheckpointChainChanged(Exception):
    pass


def _manifest_start_block():
    path = os.getenv('PAYMENT_DEPLOYMENT_MANIFEST')
    if path:
        try:
            block = json.loads(Path(path).read_text(encoding='utf-8'))['evidence']['gatewayDeploymentBlock']
            if type(block) is int and block >= 0:
                return block
        except (OSError, ValueError, KeyError, TypeError):
            pass
    raise PaymentConfigurationError('First checkpoint requires --from-block or a manifest deployment block')


def _emit(proofs):
    for proof in proofs:
        print(json.dumps(proof), flush=True)


def _block_hash(verifier, height):
    return Web3.to_hex(verifier.web3.eth.get_block(height).hash)


def _check_checkpoint(verifier, checkpoint, tip):
    if checkpoint.last_block_hash is None:
        return
    height = checkpoint.next_block - 1
    if height > tip and height > verifier.web3.eth.block_number:
        raise PaymentRangeUnavailable('RPC has not reached the stored checkpoint height')
    if _block_hash(verifier, height) != checkpoint.last_block_hash:
        raise CheckpointChainChanged(f'Checkpoint block {height} changed. Reconcile chain evidence before resuming.')


def sync_checkpoint(verifier, store, checkpoint, tip, batch_size=100):
    """Advance only across verified, stable ranges, including those with no payments."""
    if type(batch_size) is not int or not 1 <= batch_size <= 100:
        raise ValueError('batch_size must be between 1 and 100')
    while checkpoint.next_block <= tip:
        last_block = min(checkpoint.next_block + batch_size - 1, tip)
        last_hash = _block_hash(verifier, last_block)
        _check_checkpoint(verifier, checkpoint, tip)
        proofs = list(verifier.scan(checkpoint.next_block, last_block, require_complete=True))
        if _block_hash(verifier, last_block) != last_hash:
            raise PaymentRangeUnavailable('Chain changed while scanning the payment range')
        committed = store.commit_range(checkpoint, last_block, last_hash, proofs)
        if committed is not None:
            _emit(committed)
        checkpoint = store.checkpoint(verifier.chain_id, verifier.gateway)
        if checkpoint is None:
            raise PaymentConfigurationError('Payment checkpoint disappeared')
    _check_checkpoint(verifier, checkpoint, tip)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--from-block', type=int, help='First block for a new checkpoint or an observe-only scan')
    parser.add_argument('--interval', type=float, default=5, help='Seconds between polls')
    parser.add_argument('--batch-size', '--block-range', type=int,
                        help='Blocks per RPC log query (1–100; default 10 on Sepolia, 100 otherwise)')
    parser.add_argument('--observe-only', action='store_true', help='Print proofs without using PostgreSQL')
    parser.add_argument('--once', action='store_true', help='Scan through the current tip and exit')
    args = parser.parse_args()
    if not isfinite(args.interval) or args.interval <= 0 or (args.from_block is not None and args.from_block < 0):
        parser.error('Expected a positive interval and a non-negative start block')
    if args.batch_size is not None and not 1 <= args.batch_size <= 100:
        parser.error('--batch-size must be between 1 and 100')

    load_dotenv()
    try:
        verifier = PaymentVerifier.from_config()
        store = None if args.observe_only else PaymentStore.from_config()
    except (PaymentConfigurationError, ValueError, Web3Exception) as error:
        parser.exit(1, f'{error}\n')

    # The Sepolia RPC used for demos caps log requests at ten blocks.
    batch_size = args.batch_size if args.batch_size is not None else (10 if verifier.chain_id == CHAIN_ID else 100)
    next_block = args.from_block
    announced = False
    while True:
        try:
            verifier.check_network()
            tip = verifier.web3.eth.block_number
            if store:
                checkpoint = store.checkpoint(verifier.chain_id, verifier.gateway)
                if checkpoint is None:
                    first = args.from_block if args.from_block is not None else _manifest_start_block()
                    checkpoint = store.checkpoint(verifier.chain_id, verifier.gateway, from_block=first)
                if not announced:
                    print(f'Payment listener checkpoint: next block {checkpoint.next_block}.', file=sys.stderr, flush=True)
                    announced = True
                sync_checkpoint(verifier, store, checkpoint, tip, batch_size)
            else:
                if next_block is None:
                    next_block = tip
                while next_block <= tip:
                    last_block = min(next_block + batch_size - 1, tip)
                    _emit(list(verifier.scan(next_block, last_block)))
                    next_block = last_block + 1
            if args.once:
                return 0
        except (PaymentConfigurationError, PaymentEvidenceConflict, InvalidPaymentHistory, CheckpointChainChanged) as error:
            parser.exit(1, f'{error}\n')
        except (RequestException, Web3Exception, psycopg.OperationalError, PaymentRangeUnavailable) as error:
            print(f'Unable to verify the current block range ({type(error).__name__}).', file=sys.stderr)
            if args.once:
                return 1
        except psycopg.Error as error:
            parser.exit(1, f'Payment storage failed ({type(error).__name__}). Check checkpoint migration and grants.\n')
        sleep(args.interval)


if __name__ == '__main__':
    try:
        raise SystemExit(main())
    except KeyboardInterrupt:
        pass
