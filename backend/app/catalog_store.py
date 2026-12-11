"""Read-only presentation catalog, independent of the payment database."""
import os
from contextlib import contextmanager

import psycopg
from psycopg.conninfo import conninfo_to_dict
from psycopg.rows import dict_row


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
    return CatalogStore(dsn)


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
    def __init__(self, dsn):
        self._dsn = dsn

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
        with self._read() as conn:
            if game is not None:
                self._game(conn, game)
            where = ' AND g.code=%s' if game is not None else ''
            params = (game,) if game is not None else ()
            total = conn.execute('''SELECT count(*) AS n FROM public.bpg_catalog_products p
                JOIN public.bpg_catalog_games g ON g.game_id=p.game_id
                WHERE p.is_active AND g.is_active''' + where, params).fetchone()['n']
            rows = conn.execute(PRODUCT_SELECT + where +
                ' ORDER BY g.sort_order, g.code, p.created_at DESC, p.product_id LIMIT %s OFFSET %s',
                (*params, limit, offset)).fetchall()
            return {'items': [product(row) for row in rows], 'total': total, 'limit': limit, 'offset': offset}

    def detail(self, game_code, product_code):
        with self._read() as conn:
            row = conn.execute(PRODUCT_SELECT + ' AND g.code=%s AND p.code=%s', (game_code, product_code)).fetchone()
            if not row:
                raise CatalogNotFound()
            result = product(row)
            images = conn.execute('''SELECT image_url, alt_text, caption, is_primary
                FROM public.bpg_catalog_product_images WHERE product_id=%s
                ORDER BY is_primary DESC, sort_order, image_id''', (row['product_id'],)).fetchall()
            result['images'] = images
            return result
