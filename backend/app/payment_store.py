"""Store verified chain evidence without duplicating invoice or event identities."""

import os
from pathlib import Path

import psycopg
from dotenv import load_dotenv
from psycopg.types.json import Jsonb


SCHEMA = Path(__file__).resolve().parents[1] / 'migrations' / '001_verified_payments.sql'

INSERT_PAYMENT = """
    INSERT INTO bpg_verified_payments
        (chain_id, gateway_address, invoice_id, tx_hash, log_index, block_number, block_hash, historical_payment)
    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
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
            conn.execute(SCHEMA.read_text(encoding='utf-8'))

    def record_batch(self, proofs):
        """Return newly committed proofs, in input order."""
        new_proofs = []
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            for proof in proofs:
                if self._record(conn, proof):
                    new_proofs.append(proof)
        return new_proofs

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
        inserted = conn.execute(INSERT_PAYMENT, (*evidence, Jsonb(history) if history is not None else None)).fetchone()
        if inserted:
            return True

        existing = conn.execute(FIND_CONFLICT, (*identity, identity[0], *event)).fetchall()
        if len(existing) != 1 or existing[0][:-1] != evidence:
            raise PaymentEvidenceConflict('Conflicting evidence for the invoice or event identity')
        stored_history = existing[0][-1]
        if history is not None:
            if stored_history is None:
                conn.execute(
                    """
                    UPDATE bpg_verified_payments SET historical_payment = %s
                    WHERE (chain_id, gateway_address, invoice_id) = (%s, %s, %s)
                    """,
                    (Jsonb(history), *identity),
                )
            elif stored_history != history:
                raise PaymentEvidenceConflict('Conflicting historical values for the recorded payment')
        return False


if __name__ == '__main__':
    load_dotenv()
    try:
        PaymentStore.from_config().initialize()
    except (ValueError, psycopg.Error) as error:
        raise SystemExit(f'Unable to initialize payment storage ({type(error).__name__}).') from None
    print('Verified payment storage initialized.')
