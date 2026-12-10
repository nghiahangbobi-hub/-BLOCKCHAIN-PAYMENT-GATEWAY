"""Process PDF receipt handoffs from the verified payments in PostgreSQL."""

import argparse
import sys
from math import isfinite
from time import sleep

import psycopg
from dotenv import load_dotenv

from .receipts import Receipts


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--once', action='store_true', help='Process one batch and exit')
    parser.add_argument('--interval', type=float, default=5, help='Seconds between polls')
    args = parser.parse_args()
    if not isfinite(args.interval) or args.interval <= 0:
        parser.error('Expected a positive interval')
    load_dotenv()
    try:
        receipts = Receipts.from_config()
    except ValueError:
        parser.exit(1, 'Receipt worker configuration is unavailable\n')

    while True:
        try:
            completed, failed = receipts.process_pending()
            if completed or failed:
                print(f'Receipt handoffs completed={completed}; pending retry={failed}', flush=True)
        except psycopg.Error as exc:
            print(f'Receipt persistence is unavailable ({type(exc).__name__})', file=sys.stderr, flush=True)
            failed = 1
        if args.once:
            return int(bool(failed))
        sleep(args.interval)


if __name__ == '__main__':
    try:
        raise SystemExit(main())
    except KeyboardInterrupt:
        pass
