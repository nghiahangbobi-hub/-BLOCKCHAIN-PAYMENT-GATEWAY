from decimal import Decimal
from uuid import uuid4

import psycopg
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.catalog_api import catalog_dependency, router
from app.catalog_store import CatalogNotFound, CatalogStore, CatalogUnavailable, catalog_store, product


def client(store):
    app = FastAPI()
    app.include_router(router)
    app.dependency_overrides[catalog_dependency] = lambda: store
    return TestClient(app)


class Store:
    def games(self):
        return {'items': []}

    def products(self, game, limit, offset):
        return {'items': [], 'total': 0, 'limit': limit, 'offset': offset}

    def detail(self, game, code):
        raise CatalogNotFound('SECRET')


def test_public_reads_and_query_validation():
    browser = client(Store())
    assert browser.get('/catalog/games').json() == {'items': []}
    products = browser.get('/catalog/products?game=tft&limit=2&offset=4')
    assert products.headers['Cache-Control'] == 'no-store'
    assert products.json() == {
        'items': [], 'total': 0, 'limit': 2, 'offset': 4}
    for query in ('limit=0', 'limit=101', 'offset=-1', 'game=', 'limit=abc'):
        assert browser.get('/catalog/products?' + query).status_code == 422
    response = browser.get('/catalog/games/tft/products/missing')
    assert response.status_code == 404 and 'SECRET' not in response.text
    assert response.headers['Cache-Control'] == 'no-store'
    assert browser.post('/catalog/products', json={}).status_code == 405


def test_errors_are_sanitized_and_missing_configuration_has_no_payment_fallback(monkeypatch):
    class Unavailable(Store):
        def games(self):
            raise CatalogUnavailable('SECRET password')
    response = client(Unavailable()).get('/catalog/games')
    assert response.status_code == 503 and 'SECRET' not in response.text
    # Keep an explicit empty value so importing main cannot load a private .env value.
    monkeypatch.setenv('CATALOG_DATABASE_URL', '')
    monkeypatch.setenv('PAYMENT_DATABASE_URL', 'SECRET payment DB')
    monkeypatch.setattr('app.catalog_store.psycopg.connect', lambda *a, **k: pytest.fail('must not connect'))
    with pytest.raises(CatalogUnavailable):
        catalog_store()
    from app.main import app
    assert TestClient(app).get('/catalog/games').status_code == 503


@pytest.mark.parametrize('dsn', [
    'host=127.0.0.1 dbname=postgres user=postgres',
    'host=remote.invalid dbname=postgres user=bpg_backend sslmode=require',
    'invalid SECRET config',
])
def test_owner_or_unverified_remote_configuration_is_rejected(monkeypatch, dsn):
    monkeypatch.setenv('CATALOG_DATABASE_URL', dsn)
    with pytest.raises(CatalogUnavailable):
        catalog_store()


def test_driver_errors_are_not_exposed(monkeypatch):
    def fail(*args, **kwargs):
        raise psycopg.OperationalError('SECRET DSN password')
    monkeypatch.setattr('app.catalog_store.psycopg.connect', fail)
    response = client(CatalogStore('unused', None)).get('/catalog/games')
    assert response.status_code == 503 and 'SECRET' not in response.text


def test_products_unavailable_without_marketplace_configuration():
    assert client(CatalogStore('unused', None)).get('/catalog/products').status_code == 503


def test_product_response_is_allowlisted_and_prices_are_exact_strings():
    value = product(dict(product_id=uuid4(), code='test', name='Test', description=None,
        price_myusd=Decimal('9007199254740993.01'), attributes={}, is_demo=True,
        game_code='tft', game_name='TFT', image_url=None, merchant_address='SECRET',
        created_at='SECRET', private_key='SECRET'))
    assert value['price_myusd'] == '9007199254740993.01'
    assert value['primary_image'] is None
    assert not {'merchant_address', 'created_at', 'private_key'} & value.keys()
