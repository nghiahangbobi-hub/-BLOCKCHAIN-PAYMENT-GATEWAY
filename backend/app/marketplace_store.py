import os
from contextlib import contextmanager
from uuid import UUID

import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb

from .operations_models import validated_snapshot


class MarketplaceConflict(Exception):
    pass


class MarketplaceForbidden(Exception):
    pass


class MarketplaceNotFound(Exception):
    pass


def sync_verified_invoices(conn, *, draft_id=None, wallet=None):
    """Idempotent projection from the trusted create index, never client input.

    Also repairs orders created before this handoff was connected. Index, draft
    and order must agree on the complete identity and immutable snapshot.
    """
    if draft_id is None and wallet is None:
        raise ValueError('Invoice projection requires a draft or wallet scope')
    conn.execute('''UPDATE bpg_marketplace_orders o
        SET invoice_id=i.invoice_id,status='AWAITING_PAYMENT'
        FROM bpg_invoice_index i, bpg_invoice_drafts d
        WHERE o.status='AWAITING_INVOICE' AND o.invoice_id IS NULL
          AND o.draft_id=d.draft_id AND i.draft_id=d.draft_id
          AND o.chain_id=i.chain_id AND d.chain_id=i.chain_id
          AND o.gateway_address=i.gateway_address AND d.gateway_address=i.gateway_address
          AND o.merchant_wallet=i.merchant_address AND d.merchant_address=i.merchant_address
          AND d.order_id=i.order_id AND d.order_id=o.request_id::text
          AND o.price_snapshot=d.total_amount AND d.total_amount=i.original_amount
          AND (%s::uuid IS NULL OR o.draft_id=%s::uuid)
          AND (%s::text IS NULL OR o.customer_wallet=%s OR o.merchant_wallet=%s)''',
        (draft_id, draft_id, wallet, wallet, wallet))
    project_verified_payments(conn, draft_id=draft_id, wallet=wallet)


def project_verified_payments(conn, *, draft_id=None, wallet=None, identity=None):
    """Replay durable, canonical proof after mapping or listener restart.

    Chain Paid, Marketplace ownership review and Receipt readiness are separate.
    Never consumes a reservation for an unexpected payer.
    """
    if draft_id is None and wallet is None and identity is None:
        raise ValueError('Payment projection requires a resource scope')
    chain, gateway, invoice = identity or (None, None, None)
    with conn.cursor(row_factory=dict_row) as cursor:
        rows = cursor.execute('''SELECT o.order_id,o.expected_payer,p.tx_hash,p.historical_payment
            FROM bpg_marketplace_orders o JOIN bpg_verified_payments p
              ON (o.chain_id,o.gateway_address,o.invoice_id)=(p.chain_id,p.gateway_address,p.invoice_id)
            WHERE o.status='AWAITING_PAYMENT' AND p.payment_decimals=2
              AND p.original_amount=o.price_snapshot
              AND lower(p.historical_payment->>'merchant')=o.merchant_wallet
              AND (%s::uuid IS NULL OR o.draft_id=%s::uuid)
              AND (%s::text IS NULL OR o.customer_wallet=%s OR o.merchant_wallet=%s)
              AND (%s::bigint IS NULL OR (o.chain_id=%s AND o.gateway_address=%s AND o.invoice_id=%s))
            FOR UPDATE OF o''', (draft_id,draft_id,wallet,wallet,wallet,chain,chain,gateway,invoice)).fetchall()
        for row in rows:
            history = row['historical_payment'] or {}
            actual = history.get('customer')
            from .marketplace_models import canonical_wallet
            try:
                actual = canonical_wallet(actual)
            except ValueError:
                continue
            matched = actual == row['expected_payer']
            cursor.execute('''UPDATE bpg_marketplace_orders SET status=%s,actual_payer=%s,
                verified_tx_hash=%s,payment_review_reason=%s WHERE order_id=%s''',
                ('PAID' if matched else 'PAYMENT_REVIEW',actual,row['tx_hash'],
                 None if matched else 'actual_payer_mismatch',row['order_id']))
            if matched:
                cursor.execute('''UPDATE bpg_marketplace_reservations SET status='CONSUMED',consumed_at=statement_timestamp()
                    WHERE order_id=%s AND status='ACTIVE' ''', (row['order_id'],))


class MarketplaceStore:
    def __init__(self, dsn):
        self.dsn = dsn

    @classmethod
    def from_config(cls):
        dsn = os.getenv('PAYMENT_DATABASE_URL')
        if not dsn:
            raise MarketplaceConflict('Marketplace persistence is not configured')
        return cls(dsn)

    @contextmanager
    def connection(self):
        try:
            with psycopg.connect(self.dsn, connect_timeout=8, row_factory=dict_row) as conn:
                yield conn
        except psycopg.Error:
            raise

    def sold_product_ids(self, product_id=None):
        """Read inventory finalized by verified Marketplace payments."""
        with self.connection() as conn:
            conn.execute('SET TRANSACTION READ ONLY')
            conn.execute('SET LOCAL statement_timeout = 8000')
            rows = conn.execute("""SELECT DISTINCT product_id FROM bpg_marketplace_reservations
                WHERE status='CONSUMED' AND (%s::uuid IS NULL OR product_id=%s)""",
                (product_id, product_id)).fetchall()
        return [row['product_id'] for row in rows]

    def create_request(self, actor, product, idempotency_key):
        with self.connection() as conn:
            try:
                row = conn.execute('''SELECT * FROM bpg_purchase_requests
                    WHERE customer_wallet=%s AND idempotency_key=%s''',
                    (actor.wallet, idempotency_key)).fetchone()
                if row:
                    if row['product_id'] != product.product_id:
                        raise MarketplaceConflict('Idempotency key belongs to another product')
                    return dict(row)
                self._available(conn, product.product_id)
                row = conn.execute('''INSERT INTO bpg_purchase_requests
                    (product_id,customer_wallet,merchant_wallet,price_snapshot,product_snapshot,idempotency_key,status)
                    VALUES (%s,%s,%s,%s,%s,%s,'PENDING') RETURNING *''',
                    (product.product_id, actor.wallet, product.merchant_wallet, product.price,
                     Jsonb({'product_id': str(product.product_id), 'code': product.code, 'name': product.name,
                            'game_code': product.game_code, 'game_name': product.game_name,
                            'price': product.price, 'attributes': product.attributes}), idempotency_key)).fetchone()
                conn.commit()
                return dict(row)
            except psycopg.errors.UniqueViolation as error:
                conn.rollback()
                # A concurrent retry can win after our initial lookup. Return
                # that same immutable request, without a second insert.
                replay = self.request_for_key(actor.wallet, product.product_id, idempotency_key)
                if replay:
                    return replay
                raise MarketplaceConflict('Request or reservation already exists') from error

    def request_for_key(self, wallet, product_id, key):
        with self.connection() as conn:
            row = conn.execute('''SELECT * FROM bpg_purchase_requests
                WHERE customer_wallet=%s AND idempotency_key=%s''', (wallet, key)).fetchone()
        if row and row['product_id'] != product_id:
            raise MarketplaceConflict('Idempotency key belongs to another product')
        return dict(row) if row else None

    def list_customer_requests(self, wallet):
        with self.connection() as conn:
            return [dict(row) for row in conn.execute('''SELECT * FROM bpg_purchase_requests
                WHERE customer_wallet=%s ORDER BY created_at DESC''', (wallet,)).fetchall()]

    def get_request(self, request_id):
        with self.connection() as conn:
            row = conn.execute('SELECT * FROM bpg_purchase_requests WHERE request_id=%s', (request_id,)).fetchone()
        if not row:
            raise MarketplaceNotFound()
        return dict(row)

    def cancel_request(self, actor, request_id):
        with self.connection() as conn:
            row = conn.execute('''UPDATE bpg_purchase_requests SET status='CANCELLED',decided_at=statement_timestamp()
                WHERE request_id=%s AND customer_wallet=%s AND status='PENDING' RETURNING *''',
                (request_id, actor.wallet)).fetchone()
            if row:
                conn.commit(); return dict(row)
            found = conn.execute('SELECT status,customer_wallet FROM bpg_purchase_requests WHERE request_id=%s', (request_id,)).fetchone()
            if not found: raise MarketplaceNotFound()
            if found['customer_wallet'] != actor.wallet: raise MarketplaceForbidden()
            raise MarketplaceConflict('Request is not pending')

    def list_merchant_requests(self, wallet):
        with self.connection() as conn:
            return [dict(row) for row in conn.execute('''SELECT * FROM bpg_purchase_requests
                WHERE merchant_wallet=%s ORDER BY created_at DESC''', (wallet,)).fetchall()]

    def list_customer_orders(self, wallet):
        with self.connection() as conn:
            sync_verified_invoices(conn, wallet=wallet)
            return [self._order_detail(conn, row) for row in conn.execute('''SELECT * FROM bpg_marketplace_orders
                WHERE customer_wallet=%s ORDER BY created_at DESC''', (wallet,)).fetchall()]

    def get_order(self, order_id, *, wallet=None, merchant_only=False):
        with self.connection() as conn:
            row = conn.execute('SELECT * FROM bpg_marketplace_orders WHERE order_id=%s', (order_id,)).fetchone()
            if not row:
                raise MarketplaceNotFound()
            owners = (row['merchant_wallet'],) if merchant_only else (row['merchant_wallet'], row['customer_wallet'])
            if wallet is not None and wallet not in owners:
                raise MarketplaceForbidden()
            # Authorize before repairing/publishing this resource's projection.
            if row['draft_id'] is not None:
                sync_verified_invoices(conn, draft_id=row['draft_id'])
            row = conn.execute('SELECT * FROM bpg_marketplace_orders WHERE order_id=%s', (order_id,)).fetchone()
            return self._order_detail(conn, row)

    @staticmethod
    def _order_detail(conn, row):
        order = dict(row)
        reservation = conn.execute('SELECT status FROM bpg_marketplace_reservations WHERE order_id=%s', (row['order_id'],)).fetchone()
        order['reservation_status'] = reservation['status'] if reservation else None
        proof = conn.execute('''SELECT tx_hash,historical_payment FROM bpg_verified_payments
            WHERE (chain_id,gateway_address,invoice_id)=(%s,%s,%s)''',
            (row['chain_id'],row['gateway_address'],row['invoice_id'])).fetchone()
        order['historical_payment'] = proof['historical_payment'] if proof else None
        # Availability is a durable document mapping, not a browser assumption.
        receipt = conn.execute('''SELECT receipt_cid FROM bpg_receipts
            WHERE (chain_id,gateway_address,invoice_id)=(%s,%s,%s)''',
            (row['chain_id'],row['gateway_address'],row['invoice_id'])).fetchone()
        order['receipt_available'] = bool(receipt and receipt['receipt_cid'])
        return order

    @staticmethod
    def _available(conn, product_id):
        # Approval races serialize per product, including already consumed stock.
        conn.execute('SELECT pg_advisory_xact_lock(hashtextextended(%s, 0))', ('marketplace:' + str(product_id),))
        if conn.execute('''SELECT 1 FROM bpg_marketplace_reservations
                WHERE product_id=%s AND status IN ('ACTIVE','CONSUMED')''', (product_id,)).fetchone():
            raise MarketplaceConflict('Product is already reserved or sold')

    def approve(self, actor, request_id, *, chain_id, gateway_address, exchange_rate):
        with self.connection() as conn:
            try:
                row = conn.execute('''SELECT * FROM bpg_purchase_requests
                    WHERE request_id=%s AND merchant_wallet=%s FOR UPDATE''', (request_id, actor.wallet)).fetchone()
                if not row:
                    found = conn.execute('SELECT merchant_wallet FROM bpg_purchase_requests WHERE request_id=%s', (request_id,)).fetchone()
                    if found: raise MarketplaceForbidden()
                    raise MarketplaceNotFound()
                if row['status'] != 'PENDING': raise MarketplaceConflict('Request is not pending')
                self._available(conn, row['product_id'])
                draft_id = UUID(os.urandom(16).hex())
                items = [{'name': row['product_snapshot']['name'], 'quantity': '1',
                          'unit_price': format(row['price_snapshot'], '.2f')}]
                items, total, rate = validated_snapshot(str(request_id), items,
                    format(row['price_snapshot'], '.2f'), exchange_rate)
                conn.execute('''INSERT INTO bpg_invoice_drafts
                    (draft_id,chain_id,gateway_address,merchant_address,order_id,items,total_amount,exchange_rate)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s)''',
                    (draft_id, chain_id, gateway_address, row['merchant_wallet'], str(request_id),
                     Jsonb(items), total, rate))
                order = conn.execute('''INSERT INTO bpg_marketplace_orders
                    (request_id,product_id,customer_wallet,expected_payer,merchant_wallet,price_snapshot,product_snapshot,status,chain_id,gateway_address,draft_id)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,'AWAITING_INVOICE',%s,%s,%s) RETURNING *''',
                    (row['request_id'],row['product_id'],row['customer_wallet'],row['customer_wallet'],row['merchant_wallet'],
                     row['price_snapshot'],Jsonb(row['product_snapshot']),chain_id,gateway_address,draft_id)).fetchone()
                reservation = conn.execute('''INSERT INTO bpg_marketplace_reservations
                    (product_id,request_id,order_id,status) VALUES (%s,%s,%s,'ACTIVE') RETURNING *''',
                    (row['product_id'],row['request_id'],order['order_id'])).fetchone()
                updated = conn.execute('''UPDATE bpg_purchase_requests SET status='APPROVED',order_id=%s,decided_at=statement_timestamp()
                    WHERE request_id=%s RETURNING *''', (order['order_id'],request_id)).fetchone()
                conn.commit()
                return {'request': dict(updated), 'order': dict(order), 'reservation': dict(reservation), 'exchange_rate': exchange_rate}
            except psycopg.errors.UniqueViolation as error:
                conn.rollback(); raise MarketplaceConflict('Product reservation conflict') from error
