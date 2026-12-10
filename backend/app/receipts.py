"""Issue canonical receipts from persisted payment evidence and acknowledge them durably."""

import os
from datetime import datetime, timezone
from uuid import uuid4

import psycopg

from .document_access import DocumentAccess, DocumentAction
from .document_storage import DocumentStorageError, DocumentStorageTimeout, DocumentTooLarge, EncryptedDocuments
from .invoice_policy import reference_vnd
from .operations_models import Identity, OperationalNotFound, address, tx_hash
from .payment_store import PaymentEvidenceConflict, history_amounts
from .receipt_pdf import render_receipt


class ReceiptNotReady(Exception):
    pass


class Receipts:
    def __init__(self, database_url, storage):
        self.database_url = database_url
        self.storage = storage
        self.access = DocumentAccess(database_url)

    @classmethod
    def from_config(cls):
        dsn = os.getenv('PAYMENT_DATABASE_URL')
        if not dsn:
            raise ValueError('Receipt persistence is not configured')
        return cls(dsn, EncryptedDocuments.from_config())

    def connection(self):
        return psycopg.connect(self.database_url, connect_timeout=5)

    def discover(self):
        """Recover handoffs from durable proof and snapshot rows, even after a process restart."""
        with self.connection() as conn:
            conn.execute('''INSERT INTO bpg_receipt_handoffs (chain_id, gateway_address, invoice_id)
                SELECT p.chain_id, p.gateway_address, p.invoice_id
                FROM bpg_verified_payments AS p
                JOIN bpg_invoice_index AS i USING (chain_id, gateway_address, invoice_id)
                WHERE p.payment_decimals = 2
                  AND p.historical_payment ? 'paid_at'
                  AND NOT EXISTS (
                    SELECT 1 FROM bpg_receipt_handoffs AS h
                    WHERE (h.chain_id, h.gateway_address, h.invoice_id) =
                          (p.chain_id, p.gateway_address, p.invoice_id))
                ORDER BY p.recorded_at, p.chain_id, p.gateway_address, p.invoice_id
                LIMIT 100 ON CONFLICT DO NOTHING''')

    def process_pending(self):
        self.discover()
        with self.connection() as conn:
            keys = conn.execute('''SELECT chain_id, gateway_address, invoice_id FROM bpg_receipt_handoffs
                WHERE completed_at IS NULL AND
                      (last_attempt_at IS NULL OR last_attempt_at <= statement_timestamp() - interval '30 seconds')
                ORDER BY last_attempt_at NULLS FIRST, requested_at
                LIMIT 50''').fetchall()
        completed = failed = 0
        for key in keys:
            try:
                self.issue(Identity(*key))
                completed += 1
            except (ReceiptNotReady, DocumentStorageError, DocumentTooLarge):
                failed += 1
        return completed, failed

    @staticmethod
    def _evidence(conn, key):
        return conn.execute('''SELECT p.tx_hash, p.historical_payment, p.payment_decimals,
                   p.original_amount, p.discount_amount, p.paid_amount,
                   i.merchant_address, i.original_amount, d.exchange_rate
            FROM bpg_verified_payments AS p
            LEFT JOIN bpg_invoice_index AS i USING (chain_id, gateway_address, invoice_id)
            LEFT JOIN bpg_invoice_drafts AS d ON d.draft_id = i.draft_id
            WHERE (p.chain_id, p.gateway_address, p.invoice_id) = (%s, %s, %s)''', key).fetchone()

    @staticmethod
    def _payment(evidence):
        transaction, history, decimals, original, discount, paid, owner, invoice_total, exchange_rate = evidence
        try:
            if (decimals != 2 or exchange_rate is None or original != invoice_total
                    or history_amounts(history) != (decimals, original, discount, paid)):
                raise ValueError('Payment and snapshot must agree')
            merchant = address(history['merchant'])
            if merchant != owner:
                raise ValueError('Payment merchant differs from invoice owner')
            customer = address(history['customer'])
            timestamp = datetime.fromisoformat(history['paid_at'])
            if timestamp.utcoffset() is None:
                raise ValueError('Payment timestamp requires a timezone')
            rate = format(exchange_rate, '.2f')
            actual = format(paid, '.2f')
            return {
                'merchant': merchant, 'customer': customer, 'tx_hash': tx_hash(transaction),
                'paid_at': timestamp.astimezone(timezone.utc).strftime('%Y-%m-%d %H:%M:%S'),
                'original': format(original, '.2f'), 'discount': format(discount, '.2f'), 'paid': actual,
                'rate': rate, 'reference_vnd': reference_vnd(actual, rate),
            }
        except (ValueError, TypeError, KeyError, PaymentEvidenceConflict):
            raise ReceiptNotReady('Verified payment history and invoice rate snapshot are required') from None

    @staticmethod
    def _result(key, receipt_id, cid):
        chain, gateway, invoice = key
        return {'chain_id': chain, 'gateway_address': gateway, 'invoice_id': invoice,
                'receipt_id': str(receipt_id), 'cid': cid}

    def issue(self, identity, *, actor=None):
        key = (identity.chain_id, identity.gateway, identity.invoice_id)
        error = None
        with self.connection() as conn:
            if actor is not None:
                self.access.require(actor, DocumentAction.READ_RECEIPT, invoice=identity, connection=conn)
            evidence = self._evidence(conn, key)
            if evidence is None:
                raise ReceiptNotReady('Verified payment is required')
            conn.execute("SET LOCAL lock_timeout = '12s'")
            conn.execute('''INSERT INTO bpg_receipt_handoffs (chain_id, gateway_address, invoice_id)
                VALUES (%s, %s, %s) ON CONFLICT DO NOTHING''', key)
            ack, = conn.execute('''SELECT completed_at FROM bpg_receipt_handoffs
                WHERE (chain_id, gateway_address, invoice_id) = (%s, %s, %s) FOR UPDATE''', key).fetchone()
            receipt = conn.execute('''SELECT receipt_id, receipt_cid FROM bpg_receipts
                WHERE (chain_id, gateway_address, invoice_id) = (%s, %s, %s)''', key).fetchone()
            if receipt is not None and receipt[1] is not None:
                if ack is None:
                    self._acknowledge(conn, key, *receipt)
                return self._result(key, *receipt)

            receipt_id = receipt[0] if receipt else uuid4()
            try:
                pdf = render_receipt(receipt_id, identity, self._payment(evidence))
                cid = self.storage.upload_pdf(['receipt', *key], pdf)
            except (ReceiptNotReady, DocumentStorageError, DocumentTooLarge) as exc:
                error = exc
                category = ('payment_snapshot_missing' if isinstance(exc, ReceiptNotReady)
                            else 'ipfs_timeout' if isinstance(exc, DocumentStorageTimeout) else 'receipt_storage_failed')
                conn.execute('''UPDATE bpg_receipt_handoffs SET last_attempt_at = clock_timestamp(), last_error = %s
                    WHERE (chain_id, gateway_address, invoice_id) = (%s, %s, %s)''', (category, *key))
            else:
                conn.execute('''INSERT INTO bpg_receipts
                        (receipt_id, chain_id, gateway_address, invoice_id, receipt_cid, completed_at)
                    VALUES (%s, %s, %s, %s, %s, clock_timestamp())
                    ON CONFLICT (chain_id, gateway_address, invoice_id) DO UPDATE
                    SET receipt_cid = EXCLUDED.receipt_cid, completed_at = EXCLUDED.completed_at
                    WHERE bpg_receipts.receipt_cid IS NULL''', (receipt_id, *key, cid))
                self._acknowledge(conn, key, receipt_id, cid)
                return self._result(key, receipt_id, cid)
        # The handoff survives an upload failure; an ACK exists only after commit.
        raise error

    @staticmethod
    def _acknowledge(conn, key, receipt_id, cid):
        conn.execute('''UPDATE bpg_receipt_handoffs
            SET receipt_id_ref = %s, receipt_cid_ref = %s, completed_at = clock_timestamp(),
                last_attempt_at = clock_timestamp(), last_error = NULL
            WHERE (chain_id, gateway_address, invoice_id) = (%s, %s, %s)''', (receipt_id, cid, *key))

    def lookup(self, actor, identity):
        key = (identity.chain_id, identity.gateway, identity.invoice_id)
        with self.connection() as conn:
            self.access.require(actor, DocumentAction.READ_RECEIPT, invoice=identity, connection=conn)
            receipt = conn.execute('''SELECT receipt_id, receipt_cid FROM bpg_receipts
                WHERE (chain_id, gateway_address, invoice_id) = (%s, %s, %s)
                  AND completed_at IS NOT NULL''', key).fetchone()
        if receipt is None:
            raise OperationalNotFound('Receipt not found')
        return self._result(key, *receipt)

    def download(self, actor, identity):
        result = self.lookup(actor, identity)
        key = (identity.chain_id, identity.gateway, identity.invoice_id)
        return result, self.storage.read_pdf(['receipt', *key], result['cid'])
