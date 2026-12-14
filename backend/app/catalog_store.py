"""Read-only presentation catalog with Marketplace sold inventory filtering."""
import os
from contextlib import contextmanager

import psycopg
from psycopg.conninfo import conninfo_to_dict
from psycopg.rows import dict_row

from .marketplace_store import MarketplaceStore


class CatalogUnavailable(Exception):
    pass


class CatalogNotFound(Exception):
    pass


def catalog_store():
    dsn = os.getenv('CATALOG_DATABASE_URL')
    if not dsn:
        raise CatalogUnavailable()
    try:
        config = conninfo_to_dict(dsn)
        user = config.get('user', '')
        if user != 'bpg_backend' and not user.startswith('bpg_backend.'):
            raise CatalogUnavailable()
        if config.get('host') not in ('127.0.0.1', 'localhost', '::1') and config.get('sslmode') != 'verify-full':
            raise CatalogUnavailable()
    except (psycopg.Error, ValueError):
        raise CatalogUnavailable() from None
    payment_dsn = os.getenv('PAYMENT_DATABASE_URL')
    marketplace = MarketplaceStore(payment_dsn) if payment_dsn else None
    return CatalogStore(dsn, marketplace)


PRODUCT_SELECT = '''SELECT p.product_id, p.code, p.name, p.description, p.price_myusd,
    p.attributes, p.is_demo, g.code AS game_code, g.name AS game_name,
    i.image_url, i.alt_text, i.caption
    FROM public.bpg_catalog_products p
    JOIN public.bpg_catalog_games g ON g.game_id = p.game_id
    LEFT JOIN public.bpg_catalog_product_images i ON i.product_id=p.product_id AND i.is_primary
    WHERE p.is_active AND g.is_active'''


def image(row):
    return {key: row[key] for key in ('image_url', 'alt_text', 'caption')} if row['image_url'] else None


def product(row):
    return dict(product_id=str(row['product_id']), code=row['code'], name=row['name'],
                description=row['description'], price_myusd=format(row['price_myusd'], '.2f'),
                attributes=row['attributes'], is_demo=row['is_demo'],
                game_code=row['game_code'], game_name=row['game_name'], primary_image=image(row))


class CatalogStore:
    def __init__(self, dsn, marketplace):
        self._dsn = dsn
        self._marketplace = marketplace

    def _sold_product_ids(self, product_id=None):
        if self._marketplace is None:
            raise CatalogUnavailable()
        try:
            return self._marketplace.sold_product_ids(product_id)
        except (psycopg.Error, ValueError):
            raise CatalogUnavailable() from None

    @contextmanager
    def _read(self):
        try:
            with psycopg.connect(self._dsn, connect_timeout=8, autocommit=True, row_factory=dict_row) as conn:
                with conn.transaction():
                    conn.execute('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY')
                    conn.execute('SET LOCAL statement_timeout = 8000')
                    conn.execute('SET LOCAL lock_timeout = 3000')
                    role = conn.execute('''SELECT rolname, rolsuper, rolbypassrls FROM pg_roles
                        WHERE rolname=current_user''').fetchone()
                    if not role or role['rolname'] != 'bpg_backend' or role['rolsuper'] or role['rolbypassrls']:
                        raise CatalogUnavailable()
                    yield conn
        except psycopg.Error:
            # Never forward driver messages, credentials or SQL values to HTTP errors/logs.
            raise CatalogUnavailable() from None

    @staticmethod
    def _game(conn, code):
        row = conn.execute('SELECT game_id FROM public.bpg_catalog_games WHERE code=%s AND is_active', (code,)).fetchone()
        if not row:
            raise CatalogNotFound()
        return row

    def games(self):
        with self._read() as conn:
            rows = conn.execute('''SELECT code, name, description, cover_image_url
                FROM public.bpg_catalog_games WHERE is_active ORDER BY sort_order, code''').fetchall()
            return {'items': rows}

    def products(self, game=None, limit=24, offset=0):
        sold_ids = self._sold_product_ids()
        with self._read() as conn:
            where = ' AND NOT (p.product_id = ANY(%s::uuid[]))'
            params = (sold_ids,)
            if game is not None:
                where += ' AND g.code=%s'
                params += (game,)
            total = conn.execute('''SELECT count(*) AS n FROM public.bpg_catalog_products p
                JOIN public.bpg_catalog_games g ON g.game_id=p.game_id
                WHERE p.is_active AND g.is_active''' + where, params).fetchone()['n']
            if total == 0:
                if game is not None:
                    # Distinguish an active game with no products from a missing game.
                    self._game(conn, game)
                return {'items': [], 'total': 0, 'limit': limit, 'offset': offset}
            rows = conn.execute(PRODUCT_SELECT + where +
                ' ORDER BY g.sort_order, g.code, p.created_at DESC, p.product_id LIMIT %s OFFSET %s',
                (*params, limit, offset)).fetchall()
            return {'items': [product(row) for row in rows], 'total': total, 'limit': limit, 'offset': offset}

    def detail(self, game_code, product_code):
        with self._read() as conn:
            row = conn.execute(f'''WITH selected AS ({PRODUCT_SELECT} AND g.code=%s AND p.code=%s)
                SELECT selected.*, COALESCE((
                    SELECT jsonb_agg(jsonb_build_object(
                        'image_url', gallery.image_url, 'alt_text', gallery.alt_text,
                        'caption', gallery.caption, 'is_primary', gallery.is_primary
                    ) ORDER BY gallery.is_primary DESC, gallery.sort_order, gallery.image_id)
                    FROM public.bpg_catalog_product_images gallery
                    WHERE gallery.product_id=selected.product_id
                ), '[]'::jsonb) AS images
                FROM selected''', (game_code, product_code)).fetchone()
        if not row or self._sold_product_ids(row['product_id']):
            raise CatalogNotFound()
        result = product(row)
        result['images'] = row['images']
        return result
