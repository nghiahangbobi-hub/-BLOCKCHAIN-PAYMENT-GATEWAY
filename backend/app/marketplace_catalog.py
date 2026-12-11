import os
from contextlib import contextmanager
from decimal import Decimal
from uuid import UUID

import psycopg
from psycopg.conninfo import conninfo_to_dict
from psycopg.rows import dict_row

from .marketplace_models import ProductSnapshot, canonical_wallet


class CatalogUnavailable(Exception):
    pass


class ProductNotFound(Exception):
    pass


class MarketplaceCatalog:
    def __init__(self, dsn):
        self.dsn = dsn

    @classmethod
    def from_config(cls):
        dsn = os.getenv('CATALOG_DATABASE_URL')
        if not dsn:
            raise CatalogUnavailable()
        try:
            info = conninfo_to_dict(dsn)
            user = info.get('user', '')
            if user != 'bpg_backend' and not user.startswith('bpg_backend.'):
                raise CatalogUnavailable()
            if info.get('sslmode') != 'verify-full' and info.get('host') not in ('127.0.0.1', 'localhost', '::1'):
                raise CatalogUnavailable()
        except (ValueError, psycopg.Error):
            raise CatalogUnavailable() from None
        return cls(dsn)

    @contextmanager
    def read(self):
        try:
            with psycopg.connect(self.dsn, connect_timeout=8, row_factory=dict_row) as conn:
                with conn.transaction():
                    conn.execute('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY')
                    conn.execute('SET LOCAL statement_timeout = 8000')
                    yield conn
        except psycopg.Error:
            raise CatalogUnavailable() from None

    def product(self, product_id: UUID) -> ProductSnapshot:
        with self.read() as conn:
            row = conn.execute('''
                SELECT p.product_id,p.code,p.name,p.price_myusd,p.attributes,
                       g.code AS game_code,g.name AS game_name,p.merchant_address
                FROM public.bpg_catalog_products p
                JOIN public.bpg_catalog_games g ON g.game_id=p.game_id
                WHERE p.product_id=%s AND p.is_active AND g.is_active
            ''', (product_id,)).fetchone()
        if not row:
            raise ProductNotFound()
        if not row['merchant_address']:
            raise ProductNotFound()
        merchant = canonical_wallet(row['merchant_address'])
        return ProductSnapshot(product_id=UUID(str(row['product_id'])), code=row['code'], name=row['name'],
            game_code=row['game_code'], game_name=row['game_name'], merchant_wallet=merchant,
            price=format(Decimal(row['price_myusd']), '.2f'), attributes=row['attributes'] or {})
