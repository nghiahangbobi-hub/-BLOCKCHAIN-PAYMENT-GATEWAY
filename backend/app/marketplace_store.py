import os
from contextlib import contextmanager
from uuid import UUID

import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb


class MarketplaceConflict(Exception):
    pass


class MarketplaceForbidden(Exception):
    pass


class MarketplaceNotFound(Exception):
    pass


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

    def create_request(self, actor, product, idempotency_key):
        with self.connection() as conn:
            try:
                row = conn.execute('''SELECT * FROM bpg_purchase_requests
                    WHERE customer_wallet=%s AND idempotency_key=%s''',
                    (actor.wallet, idempotency_key)).fetchone()
                if row:
                    return dict(row)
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
                raise MarketplaceConflict('Request or reservation already exists') from error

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
            return [dict(row) for row in conn.execute('''SELECT * FROM bpg_marketplace_orders
                WHERE customer_wallet=%s ORDER BY created_at DESC''', (wallet,)).fetchall()]

    def get_order(self, order_id):
        with self.connection() as conn:
            row = conn.execute('SELECT * FROM bpg_marketplace_orders WHERE order_id=%s', (order_id,)).fetchone()
        if not row:
            raise MarketplaceNotFound()
        return dict(row)

    def approve(self, actor, request_id, *, chain_id, gateway_address, exchange_rate):
        with self.connection() as conn:
            try:
                row = conn.execute('''SELECT * FROM bpg_purchase_requests
                    WHERE request_id=%s AND merchant_wallet=%s FOR UPDATE''', (request_id, actor.wallet)).fetchone()
                if not row: raise MarketplaceNotFound()
                if row['status'] != 'PENDING': raise MarketplaceConflict('Request is not pending')
                draft_id = UUID(os.urandom(16).hex())
                items = [{'name': row['product_snapshot']['name'], 'quantity': '1',
                          'unit_price': format(row['price_snapshot'], '.2f')}]
                conn.execute('''INSERT INTO bpg_invoice_drafts
                    (draft_id,chain_id,gateway_address,merchant_address,order_id,items,total_amount,exchange_rate)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s)''',
                    (draft_id, chain_id, gateway_address, row['merchant_wallet'], str(request_id),
                     Jsonb(items), row['price_snapshot'], exchange_rate))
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
