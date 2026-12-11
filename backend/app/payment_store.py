"""Store verified chain evidence without duplicating invoice or event identities."""

import os
import re
from dataclasses import dataclass
from decimal import Decimal
from pathlib import Path

import psycopg
from dotenv import load_dotenv
from psycopg.types.json import Jsonb

from .money import MYUSD_DECIMALS, myusd_amount


SCHEMA = Path(__file__).resolve().parents[1] / 'migrations' / '001_verified_payments.sql'

INSERT_PAYMENT = """
    INSERT INTO bpg_verified_payments
        (chain_id, gateway_address, invoice_id, tx_hash, log_index, block_number, block_hash,
         historical_payment, payment_decimals, original_amount, discount_amount, paid_amount)
    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
    ON CONFLICT DO NOTHING
    RETURNING 1
"""

FIND_CONFLICT = """
    SELECT chain_id, gateway_address, invoice_id, tx_hash, log_index, block_number, block_hash, historical_payment
    FROM bpg_verified_payments
    WHERE (chain_id, gateway_address, invoice_id) = (%s, %s, %s)
       OR (chain_id, tx_hash, log_index) = (%s, %s, %s)
    ORDER BY chain_id, gateway_address, invoice_id
    FOR UPDATE
"""


class PaymentEvidenceConflict(Exception):
    pass


@dataclass(frozen=True)
class PaymentCheckpoint:
    chain_id: int
    gateway_address: str
    start_block: int
    next_block: int
    last_block_hash: str | None


def history_amounts(history):
    # Earlier demo records lack unit context. Reverification supplies it explicitly.
    if history is None or 'decimals' not in history:
        return (None, None, None, None)
    if type(history['decimals']) is not int or history['decimals'] != MYUSD_DECIMALS:
        raise PaymentEvidenceConflict('Historical MyUSD decimals must be 2')
    amounts = []
    for prefix in ('original', 'discount', 'paid'):
        raw = history.get(prefix + '_base_units')
        if not isinstance(raw, str) or not re.fullmatch(r'0|[1-9][0-9]{0,77}', raw):
            raise PaymentEvidenceConflict('Invalid historical raw amount')
        try:
            formatted = myusd_amount(int(raw))
        except ValueError as error:
            raise PaymentEvidenceConflict('Historical amount exceeds uint256') from error
        if history.get(prefix + '_amount', formatted) != formatted:
            raise PaymentEvidenceConflict('Historical decimal and raw amounts disagree')
        amounts.append(Decimal(formatted))
    original, discount, paid = amounts
    # Integer arithmetic also covers uint256 values beyond Decimal's default context.
    if int(history['original_base_units']) - int(history['discount_base_units']) != int(history['paid_base_units']) or paid <= 0:
        raise PaymentEvidenceConflict('Inconsistent historical payment amounts')
    return (MYUSD_DECIMALS, original, discount, paid)


class PaymentStore:
    def __init__(self, database_url):
        self.database_url = database_url

    @classmethod
    def from_config(cls):
        dsn = os.getenv('PAYMENT_DATABASE_URL')
        if not dsn:
            raise ValueError('Set PAYMENT_DATABASE_URL for the verified payment store')
        return cls(dsn)

    def initialize(self):
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            # Serialise concurrent initializers in this schema and commit all migrations together.
            conn.execute("SELECT pg_advisory_xact_lock(hashtext(current_schema()), hashtext('bpg_migrations'))")
            for migration in sorted(SCHEMA.parent.glob('*.sql')):
                conn.execute(migration.read_text(encoding='utf-8'))

    def record_batch(self, proofs):
        """Return newly committed proofs, in input order."""
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            return [proof for proof in proofs if self._record(conn, proof)]

    def checkpoint(self, chain_id, gateway_address, *, from_block=None):
        """Read the deployment cursor or initialize it once from a known start block."""
        key = (chain_id, gateway_address.lower())
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            if from_block is not None:
                conn.execute('''INSERT INTO bpg_payment_checkpoints (chain_id, gateway_address, start_block, next_block)
                    VALUES (%s, %s, %s, %s) ON CONFLICT (chain_id, gateway_address) DO NOTHING''',
                    (*key, from_block, from_block))
            row = conn.execute('''SELECT start_block, next_block, last_block_hash FROM bpg_payment_checkpoints
                WHERE (chain_id, gateway_address) = (%s, %s)''', key).fetchone()
            return PaymentCheckpoint(*key, *row) if row else None

    def commit_range(self, checkpoint, last_block, last_block_hash, proofs):
        """Write a complete range atomically. None means a concurrent listener advanced it."""
        key = (checkpoint.chain_id, checkpoint.gateway_address)
        if last_block < checkpoint.next_block or re.fullmatch(r'0x[0-9a-f]{64}', last_block_hash) is None:
            raise ValueError('Invalid end of the scanned payment range')

        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            updated = conn.execute('''UPDATE bpg_payment_checkpoints
                SET next_block = %s, last_block_hash = %s, updated_at = now()
                WHERE (chain_id, gateway_address) = (%s, %s) AND next_block = %s
                  AND last_block_hash IS NOT DISTINCT FROM %s
                RETURNING next_block''',
                (last_block + 1, last_block_hash, *key, checkpoint.next_block, checkpoint.last_block_hash)).fetchone()
            if updated is None:
                return None
            new_proofs = []
            for proof in proofs:
                if ((proof['chain_id'], proof['gateway_address'].lower()) != key
                        or not checkpoint.next_block <= proof['block_number'] <= last_block
                        or (proof['block_number'] == last_block and proof['block_hash'].lower() != last_block_hash)):
                    raise PaymentEvidenceConflict('Payment proof does not match the scanned range')
                if self._record(conn, proof):
                    new_proofs.append(proof)
                    self._project_marketplace_payment(conn, proof)
            return new_proofs

    @staticmethod
    def _project_marketplace_payment(conn, proof):
        """Project verified payment evidence without changing chain-owned invoice state."""
        history = proof.get('historical_payment') or {}
        actual = history.get('customer')
        if not isinstance(actual, str) or not re.fullmatch(r'0x[0-9a-fA-F]{40}', actual):
            return
        row = conn.execute('''SELECT order_id, expected_payer FROM bpg_marketplace_orders
            WHERE chain_id=%s AND gateway_address=%s AND invoice_id=%s FOR UPDATE''',
            (proof['chain_id'], proof['gateway_address'].lower(), proof['invoice_id'])).fetchone()
        if not row:
            return
        actual = actual.lower()
        if actual == row[1].lower():
            conn.execute('''UPDATE bpg_marketplace_orders
                SET status='PAID', actual_payer=%s, verified_tx_hash=%s, payment_review_reason=NULL, updated_at=statement_timestamp()
                WHERE order_id=%s AND status IN ('AWAITING_PAYMENT','PAYMENT_REVIEW')''',
                (actual, proof['tx_hash'].lower(), row[0]))
            conn.execute('''UPDATE bpg_marketplace_reservations SET status='CONSUMED',consumed_at=statement_timestamp()
                WHERE order_id=%s AND status='ACTIVE' ''', (row[0],))
        else:
            conn.execute('''UPDATE bpg_marketplace_orders
                SET status='PAYMENT_REVIEW', actual_payer=%s, verified_tx_hash=%s,
                    payment_review_reason='actual_payer_mismatch', updated_at=statement_timestamp()
                WHERE order_id=%s AND status IN ('AWAITING_PAYMENT','PAYMENT_REVIEW')''',
                (actual, proof['tx_hash'].lower(), row[0]))

    @staticmethod
    def _record(conn, proof):
        if proof['status'] != 'verified':
            raise ValueError('Only verified payment proofs can be stored')

        identity = (
            proof['chain_id'], proof['gateway_address'].lower(), proof['invoice_id'],
        )
        event = (proof['tx_hash'].lower(), proof['log_index'])
        evidence = (*identity, *event, proof['block_number'], proof['block_hash'].lower())
        history = proof.get('historical_payment')
        amounts = history_amounts(history)
        inserted = conn.execute(
            INSERT_PAYMENT, (*evidence, Jsonb(history) if history is not None else None, *amounts),
        ).fetchone()
        if inserted:
            return True

        existing = conn.execute(FIND_CONFLICT, (*identity, identity[0], *event)).fetchall()
        if len(existing) != 1 or existing[0][:-1] != evidence:
            raise PaymentEvidenceConflict('Conflicting evidence for the invoice or event identity')
        stored_history = existing[0][-1]
        if history is not None:
            stored_history = stored_history or {}
            if any(stored_history[key] != history[key] for key in stored_history.keys() & history.keys()):
                raise PaymentEvidenceConflict('Conflicting historical values for the recorded payment')
            merged_history = stored_history | history
            if merged_history != stored_history:
                merged_amounts = history_amounts(merged_history)
                conn.execute(
                    """
                    UPDATE bpg_verified_payments
                    SET historical_payment = %s, payment_decimals = %s,
                        original_amount = %s, discount_amount = %s, paid_amount = %s
                    WHERE (chain_id, gateway_address, invoice_id) = (%s, %s, %s)
                    """,
                    (Jsonb(merged_history), *merged_amounts, *identity),
                )
        return False


if __name__ == '__main__':
    load_dotenv()
    try:
        PaymentStore.from_config().initialize()
    except (ValueError, psycopg.Error) as error:
        raise SystemExit(f'Unable to initialize payment storage ({type(error).__name__}).') from None
    print('Verified payment storage initialized.')
