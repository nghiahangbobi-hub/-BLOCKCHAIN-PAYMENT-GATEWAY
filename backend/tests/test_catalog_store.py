"""Real SQL checks on an explicitly disposable local server; never application DBs."""
import os
import secrets
from dataclasses import replace
from pathlib import Path
from unittest.mock import Mock
from uuid import UUID, uuid4

import psycopg
import pytest
from psycopg import sql
from psycopg.conninfo import conninfo_to_dict, make_conninfo

from app.catalog_store import CatalogNotFound, CatalogStore
from app.marketplace_store import MarketplaceStore
from app.operations_models import Principal
from app.payment_store import PaymentStore
from test_marketplace_store import approve, payment_proof, product, request, resolve
from test_operational_store import C, G, M, U, operational_db

BACKEND = Path(__file__).resolve().parents[1]


@pytest.fixture(scope='module')
def server():
    dsn = os.getenv('BPG_CATALOG_TEST_DATABASE_URL')
    if not dsn or os.getenv('BPG_TEST_ROLE_SETUP') != '1':
        pytest.skip('Requires an explicitly disposable catalog test server')
    config = conninfo_to_dict(dsn)
    assert config.get('host') == '127.0.0.1' and config.get('port') == '55435', 'Disposable server only'
    password = secrets.token_hex(24)
    with psycopg.connect(dsn, autocommit=True) as conn:
        if not conn.execute("SELECT 1 FROM pg_roles WHERE rolname='bpg_backend'").fetchone():
            conn.execute('CREATE ROLE bpg_backend LOGIN')
        conn.execute(sql.SQL('ALTER ROLE bpg_backend PASSWORD {}').format(sql.Literal(password)))
    yield dsn, password


@pytest.fixture
def catalog(server):
    dsn, password = server
    name = 'catalog_test_' + uuid4().hex
    with psycopg.connect(dsn, autocommit=True) as admin:
        admin.execute(sql.SQL('CREATE DATABASE {}').format(sql.Identifier(name)))
        owner = make_conninfo(dsn, dbname=name)
        try:
            with psycopg.connect(owner) as conn:
                for filename in ('001_games.sql', '002_products.sql', '003_product_images.sql'):
                    conn.execute((BACKEND / 'setup/catalog' / filename).read_text(encoding='utf-8'), prepare=False)
                ids = {}
                for code, active in [('tft', True), ('gta6', True), ('empty', True), ('hidden', False)]:
                    ids[code] = conn.execute('''INSERT INTO bpg_catalog_games(code,name,is_active)
                        VALUES(%s,%s,%s) RETURNING game_id''', (code, code.upper(), active)).fetchone()[0]
                for game, code, active in [('tft', 'SAME', True), ('gta6', 'SAME', True),
                                           ('tft', 'inactive', False), ('hidden', 'hidden-product', True)]:
                    pid = conn.execute('''INSERT INTO bpg_catalog_products(game_id,code,name,price_myusd,is_active)
                        VALUES(%s,%s,%s,'9007199254740993.01',%s) RETURNING product_id''',
                        (ids[game], code, game + '-' + code, active)).fetchone()[0]
                    if game == 'tft' and code == 'SAME':
                        for primary, order in [(False, -10), (True, 5)]:
                            conn.execute('''INSERT INTO bpg_catalog_product_images(product_id,image_url,is_primary,sort_order)
                                VALUES(%s,%s,%s,%s)''', (pid, '/catalog/primary.png' if primary else '/catalog/extra.png', primary, order))
            runtime = make_conninfo(dsn, dbname=name, user='bpg_backend', password=password)
            marketplace = Mock()
            marketplace.sold_product_ids.return_value = []
            yield CatalogStore(runtime, marketplace), owner, runtime
        finally:
            admin.execute(sql.SQL('DROP DATABASE {} WITH (FORCE)').format(sql.Identifier(name)))


def test_active_filters_empty_and_cross_game_identity(catalog):
    store, _, _ = catalog
    assert {row['code'] for row in store.games()['items']} == {'tft', 'gta6', 'empty'}
    assert store.products()['total'] == 2
    assert store.products('empty')['items'] == []
    for game in ('hidden', 'missing'):
        with pytest.raises(CatalogNotFound):
            store.products(game)
    for game, code in [('tft', 'inactive'), ('hidden', 'hidden-product'), ('gta6', 'inactive')]:
        with pytest.raises(CatalogNotFound):
            store.detail(game, code)
    assert store.detail('tft', 'SAME')['name'] == 'tft-SAME'
    assert store.detail('gta6', 'SAME')['name'] == 'gta6-SAME'


def test_exact_prices_primary_image_and_stable_pagination(catalog):
    store, _, _ = catalog
    first, second = store.products(limit=1), store.products(limit=1, offset=1)
    assert first['total'] == second['total'] == 2
    assert first['items'][0]['product_id'] != second['items'][0]['product_id']
    assert store.products(limit=1)['items'] == first['items']
    assert store.products(offset=100)['items'] == []
    detail = store.detail('tft', 'SAME')
    assert detail['price_myusd'] == '9007199254740993.01'
    assert detail['primary_image']['image_url'] == '/catalog/primary.png'
    assert [image['image_url'] for image in detail['images']] == ['/catalog/primary.png', '/catalog/extra.png']
    assert store.detail('gta6', 'SAME')['primary_image'] is None


def test_connection_is_read_only_and_runtime_cannot_write(catalog):
    store, _, runtime = catalog
    with store._read() as conn:
        assert conn.execute('SHOW transaction_read_only').fetchone()['transaction_read_only'] == 'on'
    with psycopg.connect(runtime) as conn:
        with pytest.raises(psycopg.errors.InsufficientPrivilege):
            conn.execute("INSERT INTO bpg_catalog_games(code,name) VALUES('forbidden','forbidden')")


@pytest.mark.parametrize('payer', [U, G], ids=['verified-buyer', 'wrong-payer'])
def test_verified_marketplace_payment_hides_only_the_sold_product(catalog, operational_db, payer):
    _, _, runtime = catalog
    marketplace = MarketplaceStore(operational_db.database_url)
    store = CatalogStore(runtime, marketplace)
    item = replace(product(), product_id=UUID(store.detail('tft', 'SAME')['product_id']))
    order = approve(marketplace, request(marketplace, item))['order']
    attempt, result = resolve(operational_db, order)
    operational_db.resolve_attempt(Principal(M, C), attempt['attempt_id'], result)
    assert store.products()['total'] == 2  # An active reservation isn't a sale.

    PaymentStore(operational_db.database_url).record_batch([payment_proof(payer)])
    if payer == U:
        products = store.products(limit=1)
        assert products['total'] == 1
        assert products['items'][0]['game_code'] == 'gta6'
        assert store.products(limit=1, offset=1)['items'] == []
        assert store.products('tft')['total'] == 0
        with pytest.raises(CatalogNotFound):
            store.detail('tft', 'SAME')
    else:
        assert store.products()['total'] == 2
        assert store.detail('tft', 'SAME')['name'] == 'tft-SAME'
    assert store.detail('gta6', 'SAME')['name'] == 'gta6-SAME'
