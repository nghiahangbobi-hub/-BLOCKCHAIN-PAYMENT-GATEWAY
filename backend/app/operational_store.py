"""I03 PostgreSQL operations. No migration, chain I/O, auth or document ownership."""

import json
from contextlib import contextmanager

import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb

from .money import myusd_amount
from .operations_models import (
    OperationalConflict, OperationalForbidden, OperationalNotFound,
    Resolution, address, identifier, tx_hash, uuid_value, validated_snapshot,
)
from .payment_store import PaymentEvidenceConflict, PaymentStore


CREATE_CANCELLED = 'create_cancelled_before_hash'


def can_cancel_create(row):
    return (row['operation'] == 'create' and row['tx_hash'] is None and row['invoice_id'] is None
            and row['status'] == 'Unknown' and row['error_category'] == 'wallet_rejected_unverified')


class OperationalStore:
    def __init__(self, database_url):
        self.database_url = database_url

    @contextmanager
    def transaction(self):
        # Runtime credentials must be separate from migration credentials.
        with psycopg.connect(self.database_url, connect_timeout=5, row_factory=dict_row) as conn:
            yield conn

    @contextmanager
    def _connection(self, conn=None):
        if conn is not None:
            yield conn
        else:
            with self.transaction() as connection:
                yield connection

    @staticmethod
    def _owned(row, principal):
        if row is None:
            raise OperationalNotFound('Resource not found')
        wallet = row.get('wallet_address', row.get('merchant_address'))
        if wallet != principal.wallet or row['chain_id'] != principal.chain_id:
            raise OperationalForbidden('Resource belongs to another wallet or chain')
        return row

    @staticmethod
    def _lock(conn, key):
        # Shared protocol for all writers in this repository; hash collisions only serialize more work.
        conn.execute('SELECT pg_advisory_xact_lock(hashtextextended(%s, 0))', (json.dumps(key, separators=(',', ':')),))

    @staticmethod
    def _scope(row):
        prefix = [row['chain_id'], row['gateway_address'], row['wallet_address']]
        if row['operation'] == 'create':
            return prefix + ['create', row['order_id']]
        group = 'checkout' if row['operation'] in {'approve', 'pay'} else 'withdraw'
        return prefix + [group, row['invoice_id']]

    def save_draft(self, principal, gateway, draft_id, order_id, items, total, exchange_rate, *, _conn=None):
        gateway, draft_id = address(gateway), uuid_value(draft_id)
        items, total, rate = validated_snapshot(order_id, items, total, exchange_rate)
        values = (draft_id, principal.chain_id, gateway, principal.wallet, order_id, Jsonb(items), total, rate)
        with self._connection(_conn) as conn:
            conn.execute('''INSERT INTO bpg_invoice_drafts
                (draft_id,chain_id,gateway_address,merchant_address,order_id,items,total_amount,exchange_rate)
                VALUES (%s,%s,%s,%s,%s,%s,%s,%s) ON CONFLICT DO NOTHING''', values)
            row = conn.execute('SELECT * FROM bpg_invoice_drafts WHERE draft_id=%s', (draft_id,)).fetchone()
            self._owned(row, principal)
            expected = (gateway, order_id, items, total, rate)
            actual = tuple(row[key] for key in ('gateway_address', 'order_id', 'items', 'total_amount', 'exchange_rate'))
            if actual != expected:
                raise OperationalConflict('Draft ID already refers to another immutable snapshot')
            return row

    def prepare_create(self, principal, gateway, draft_id, attempt_id, order_id, items, total, rate_provider):
        """Option 2: one commit for R snapshot and attempt before wallet signing.

        Browser drafts are not persisted by this method until explicit confirmation.
        Rate capture is serialized with retries; failures roll back both records.
        """
        gateway, draft_id, attempt_id = address(gateway), uuid_value(draft_id), uuid_value(attempt_id)
        with self.transaction() as conn:
            self._lock(conn, [principal.chain_id, gateway, principal.wallet, 'create', order_id])
            self._lock(conn, ['draft', str(draft_id)])
            previous = conn.execute('SELECT * FROM bpg_invoice_drafts WHERE draft_id=%s', (draft_id,)).fetchone()
            if previous is not None:
                self._owned(previous, principal)
                rate = format(previous['exchange_rate'], '.2f')
            else:
                rate = rate_provider(principal, gateway, draft_id)
            snapshot = self.save_draft(principal, gateway, draft_id, order_id, items, total, rate, _conn=conn)
            attempt = self.begin_attempt(principal, gateway, attempt_id, 'create', draft_id=draft_id, _conn=conn)
            return {'snapshot': snapshot, 'attempt': attempt}

    def get_draft(self, principal, draft_id):
        with self.transaction() as conn:
            return self._owned(conn.execute('SELECT * FROM bpg_invoice_drafts WHERE draft_id=%s', (uuid_value(draft_id),)).fetchone(), principal)

    def get_attempt(self, principal, attempt_id):
        with self.transaction() as conn:
            return self._owned(conn.execute('SELECT * FROM bpg_transaction_attempts WHERE attempt_id=%s', (uuid_value(attempt_id),)).fetchone(), principal)

    def list_invoices(self, principal, gateway):
        with self.transaction() as conn:
            return conn.execute('''SELECT * FROM bpg_invoice_index
                WHERE chain_id=%s AND gateway_address=%s AND merchant_address=%s
                ORDER BY created_at DESC, invoice_id''', (principal.chain_id, address(gateway), principal.wallet)).fetchall()

    def unresolved_attempts(self, principal, gateway):
        with self.transaction() as conn:
            return conn.execute('''SELECT * FROM bpg_transaction_attempts
                WHERE chain_id=%s AND gateway_address=%s AND wallet_address=%s
                AND status IN ('Pending','Unknown') ORDER BY created_at DESC,attempt_id''',
                (principal.chain_id,address(gateway),principal.wallet)).fetchall()

    def begin_attempt(self, principal, gateway, attempt_id, operation, *, draft_id=None, invoice_id=None, _conn=None):
        gateway, attempt_id = address(gateway), uuid_value(attempt_id)
        if operation not in {'create', 'approve', 'pay', 'withdraw'}:
            raise ValueError('Invalid operation')
        if operation == 'create':
            if draft_id is None or invoice_id is not None:
                raise ValueError('Create needs a draft, not a guessed invoice ID')
            draft_id = uuid_value(draft_id)
        elif draft_id is not None or invoice_id is None:
            raise ValueError('Non-create operations need an invoice identity')
        else:
            identifier(invoice_id)
        context = dict(chain_id=principal.chain_id, gateway_address=gateway, wallet_address=principal.wallet,
                       operation=operation, draft_id=draft_id, invoice_id=invoice_id)
        with self._connection(_conn) as conn:
            if operation == 'create':
                draft = self._owned(conn.execute('SELECT * FROM bpg_invoice_drafts WHERE draft_id=%s', (draft_id,)).fetchone(), principal)
                if draft['gateway_address'] != gateway:
                    raise OperationalConflict('Draft Gateway mismatch')
                context['order_id'] = draft['order_id']
            self._lock(conn, self._scope(context))
            old = conn.execute('SELECT * FROM bpg_transaction_attempts WHERE attempt_id=%s', (attempt_id,)).fetchone()
            if old is not None:
                self._owned(old, principal)
                keys = ('gateway_address', 'operation', 'draft_id') if operation == 'create' else ('gateway_address', 'operation', 'draft_id', 'invoice_id')
                if any(old[key] != context[key] for key in keys):
                    raise OperationalConflict('Attempt ID reused with different context')
                return old
            if operation == 'create':
                if conn.execute('''SELECT 1 FROM bpg_invoice_index WHERE chain_id=%s AND gateway_address=%s
                    AND merchant_address=%s AND order_id=%s''', (principal.chain_id, gateway, principal.wallet, context['order_id'])).fetchone():
                    raise OperationalConflict('This order already has an indexed invoice')
                candidates = conn.execute('''SELECT a.* FROM bpg_transaction_attempts a
                    JOIN bpg_invoice_drafts d ON d.draft_id=a.draft_id
                    WHERE a.chain_id=%s AND a.gateway_address=%s AND a.wallet_address=%s
                    AND a.operation='create' AND d.order_id=%s''',
                    (principal.chain_id, gateway, principal.wallet, context['order_id'])).fetchall()
            else:
                candidates = conn.execute('''SELECT * FROM bpg_transaction_attempts
                    WHERE chain_id=%s AND gateway_address=%s AND invoice_id=%s AND wallet_address=%s
                    AND operation=ANY(%s)''', (principal.chain_id, gateway, invoice_id, principal.wallet,
                    ['approve', 'pay'] if operation in {'approve', 'pay'} else ['withdraw'])).fetchall()
            if any(row['status'] in {'Pending', 'Unknown'} or
                   (row['status'] == 'Success' and row['operation'] != 'approve') for row in candidates):
                raise OperationalConflict('Existing attempt must be reconciled; no resend')
            return conn.execute('''INSERT INTO bpg_transaction_attempts
                (attempt_id,chain_id,gateway_address,invoice_id,draft_id,wallet_address,operation,status)
                VALUES (%s,%s,%s,%s,%s,%s,%s,'Pending') RETURNING *''',
                (attempt_id, principal.chain_id, gateway, invoice_id, draft_id, principal.wallet, operation)).fetchone()

    def _locked_attempt(self, conn, principal, attempt_id):
        # Read scope before taking the lock; scope fields never change after insert.
        row = self._owned(conn.execute('''SELECT a.*,d.order_id FROM bpg_transaction_attempts a
            LEFT JOIN bpg_invoice_drafts d ON d.draft_id=a.draft_id WHERE a.attempt_id=%s''',
            (uuid_value(attempt_id),)).fetchone(), principal)
        self._lock(conn, self._scope(row))
        return self._owned(conn.execute('SELECT * FROM bpg_transaction_attempts WHERE attempt_id=%s FOR UPDATE',
                                       (uuid_value(attempt_id),)).fetchone(), principal)

    def attach_hash(self, principal, attempt_id, transaction_hash):
        transaction_hash = tx_hash(transaction_hash)
        with self.transaction() as conn:
            row = self._locked_attempt(conn, principal, attempt_id)
            if row['tx_hash'] == transaction_hash:
                return row
            if row['tx_hash'] is not None or row['status'] not in {'Pending', 'Unknown'}:
                raise OperationalConflict('Transaction reference is immutable or attempt is terminal')
            self._lock(conn, ['tx', principal.chain_id, transaction_hash])
            if conn.execute('SELECT 1 FROM bpg_transaction_attempts WHERE chain_id=%s AND tx_hash=%s',
                            (principal.chain_id, transaction_hash)).fetchone():
                raise OperationalConflict('Transaction already belongs to another attempt')
            return conn.execute('''UPDATE bpg_transaction_attempts SET tx_hash=%s,updated_at=now()
                WHERE attempt_id=%s RETURNING *''', (transaction_hash, row['attempt_id'])).fetchone()

    def report_wallet_rejection(self, principal, attempt_id):
        """A client report is not chain proof and cannot release the resend guard."""
        with self.transaction() as conn:
            row = self._locked_attempt(conn, principal, attempt_id)
            if row['tx_hash'] is not None or row['status'] not in {'Pending', 'Unknown'}:
                raise OperationalConflict('Attempt already has chain evidence or a terminal result')
            return conn.execute('''UPDATE bpg_transaction_attempts SET status='Unknown',
                error_category='wallet_rejected_unverified',updated_at=now()
                WHERE attempt_id=%s RETURNING *''', (row['attempt_id'],)).fetchone()

    def cancel_rejected_create(self, principal, attempt_id):
        """Called after the service has checked the order on the configured Gateway."""
        with self.transaction() as conn:
            row = self._locked_attempt(conn, principal, attempt_id)
            if row['status'] == 'Rejected' and row['error_category'] == CREATE_CANCELLED:
                return row
            if not can_cancel_create(row):
                raise OperationalConflict('Create attempt is not cancellable')
            indexed = conn.execute('''SELECT 1 FROM bpg_invoice_index AS i JOIN bpg_invoice_drafts AS d
                USING (chain_id, gateway_address, merchant_address, order_id)
                WHERE d.draft_id=%s''', (row['draft_id'],)).fetchone()
            if indexed:
                raise OperationalConflict('This order already has an indexed invoice')
            return conn.execute('''UPDATE bpg_transaction_attempts SET status='Rejected',
                error_category=%s,updated_at=now() WHERE attempt_id=%s RETURNING *''',
                (CREATE_CANCELLED, row['attempt_id'])).fetchone()

    def resolve_attempt(self, principal, attempt_id, resolution):
        """Worker/service entry only. No HTTP endpoint accepts this evidence object."""
        if not isinstance(resolution, Resolution):
            raise ValueError('Trusted resolution is required')
        with self.transaction() as conn:
            row = self._locked_attempt(conn, principal, attempt_id)
            if (row['tx_hash'] != resolution.tx_hash or row['wallet_address'] != resolution.wallet
                    or row['operation'] != resolution.operation):
                raise OperationalConflict('Receipt does not match persisted attempt')
            identity = resolution.identity
            if row['operation'] == 'create' and resolution.status != 'Success' and identity is not None:
                raise OperationalConflict('Unresolved create cannot assign an invoice identity')
            if row['operation'] != 'create' and identity is None:
                raise OperationalConflict('Non-create resolution requires invoice identity')
            if identity is not None and (identity.chain_id != row['chain_id'] or identity.gateway != row['gateway_address']
                    or (row['invoice_id'] is not None and identity.invoice_id != row['invoice_id'])):
                raise OperationalConflict('Receipt identity mismatch')
            terminal = row['status'] in {'Success', 'Failed', 'Rejected'}
            if terminal and row['status'] != resolution.status:
                raise OperationalConflict('Terminal attempt cannot be overwritten')
            if resolution.payment_proof is not None:
                try:
                    PaymentStore.record_proof(conn, resolution.payment_proof)
                except PaymentEvidenceConflict as error:
                    raise OperationalConflict('Payment evidence conflicts with stored proof') from error
            if terminal:
                return row
            if resolution.status == 'Success' and row['operation'] == 'create':
                observation = resolution.invoice
                if observation is None or identity is None:
                    raise OperationalConflict('Create success requires a verified invoice identity')
                draft = conn.execute('SELECT * FROM bpg_invoice_drafts WHERE draft_id=%s', (row['draft_id'],)).fetchone()
                amount = myusd_amount(observation.original_raw)
                if (observation.merchant != draft['merchant_address'] or observation.order_id != draft['order_id']
                        or amount != format(draft['total_amount'], '.2f')):
                    raise OperationalConflict('Created invoice does not match its immutable snapshot')
                conn.execute('''INSERT INTO bpg_invoice_index (chain_id,gateway_address,invoice_id,draft_id,
                    merchant_address,order_id,original_amount,observed_status,observed_block,create_tx_hash,created_at)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,now())''',
                    (identity.chain_id, identity.gateway, identity.invoice_id, row['draft_id'], observation.merchant,
                     observation.order_id, amount, observation.status, observation.block_number, resolution.tx_hash))
                # Only verified create evidence publishes a Marketplace invoice. A manual
                # draft has no matching order and remains independent.
                from .marketplace_store import sync_verified_invoices
                sync_verified_invoices(conn, draft_id=row['draft_id'])
            return conn.execute('''UPDATE bpg_transaction_attempts SET status=%s,invoice_id=COALESCE(invoice_id,%s),
                error_category=%s,updated_at=now() WHERE attempt_id=%s RETURNING *''',
                (resolution.status, identity.invoice_id if identity else None,
                 'rpc_unresolved' if resolution.status == 'Unknown' else 'receipt_reverted' if resolution.status == 'Failed' else None,
                 row['attempt_id'])).fetchone()
