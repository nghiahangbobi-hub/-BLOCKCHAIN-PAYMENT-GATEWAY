from decimal import Decimal
from uuid import uuid4

import pytest
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

from app.marketplace_api import build_marketplace_router, marketplace_catalog, marketplace_store, runtime_identity
from app.marketplace_catalog import ProductNotFound
from app.marketplace_models import ProductSnapshot
from app.marketplace_store import MarketplaceConflict
from app.operations_models import Principal
from app.transaction_runtime import wallet_principal

M = '0x' + 'bb' * 20
U = '0x' + 'cc' * 20
G = '0x' + 'aa' * 20
P = uuid4()
R = uuid4()
O = uuid4()


class Store:
    def __init__(self):
        self.calls = []
        self.row = {'request_id': R, 'product_id': P, 'customer_wallet': U, 'merchant_wallet': M,
                    'price_snapshot': Decimal('9007199254740993.01'), 'product_snapshot': {'name': 'TFT'}, 'status': 'PENDING'}

    def create_request(self, actor, product, key):
        self.calls.append((actor, product, key))
        return self.row

    def request_for_key(self, wallet, product_id, key):
        return None

    def get_request(self, request_id):
        return self.row

    def get_order(self, order_id, **scope):
        return {**self.row, 'order_id': O}

    def cancel_request(self, actor, request_id):
        raise MarketplaceConflict('Request is not pending')

    def approve(self, actor, request_id, **kwargs):
        self.calls.append((actor, request_id, kwargs))
        return {'request': self.row, 'order': {'order_id': O}}


class Catalog:
    def product(self, product_id):
        return ProductSnapshot(P, 'TFT', 'TFT', 'TFT', 'TFT', M, '29.00', {})


def client(wallet=U, store=None, catalog=None, expired=False):
    app = FastAPI()
    app.include_router(build_marketplace_router())
    def actor():
        if expired:
            raise HTTPException(401, 'Expired')
        return Principal(wallet, 31337)
    app.dependency_overrides[wallet_principal] = actor  # Test boundary only; real app still uses SIWE.
    app.dependency_overrides[marketplace_store] = lambda: store or Store()
    app.dependency_overrides[marketplace_catalog] = lambda: catalog or Catalog()
    app.dependency_overrides[runtime_identity] = lambda: (31337, G, '25000.00')
    return TestClient(app)


def test_request_accepts_json_uuid_and_preserves_decimal_string():
    store = Store()
    result = client(store=store).post('/purchase-requests', json={'product_id': str(P), 'idempotency_key': str(uuid4())})
    assert result.status_code == 201, result.text
    assert result.json()['price_snapshot'] == '9007199254740993.01'
    assert store.calls[0][0].wallet == U


@pytest.mark.parametrize('extra', [{'price': '1'}, {'merchant_wallet': U}, {'status': 'PAID'}])
def test_client_cannot_supply_trusted_marketplace_fields(extra):
    result = client().post('/purchase-requests', json={'product_id': str(P), 'idempotency_key': str(uuid4()), **extra})
    assert result.status_code == 422


def test_expired_session_foreign_resource_and_invalid_uuid_are_blocked():
    assert client(expired=True).get(f'/purchase-requests/{R}').status_code == 401
    assert client(wallet=G).get(f'/purchase-requests/{R}').status_code == 403
    assert client(wallet=U).get(f'/merchant/orders/{O}').status_code == 403
    assert client().get('/orders/not-a-uuid').status_code == 422
    result = client().post(f'/purchase-requests/{R}/cancel', json={})
    assert result.status_code == 409
    assert result.json()['detail']['error']['code'] == 'request_not_pending'


def test_inactive_product_is_not_an_unhandled_server_error():
    class MissingCatalog:
        def product(self, product_id):
            raise ProductNotFound()
    result = client(catalog=MissingCatalog()).post('/purchase-requests', json={'product_id': str(P), 'idempotency_key': str(uuid4())})
    assert result.status_code == 404
    assert result.json()['detail']['error']['code'] == 'product_not_found'


def test_idempotent_replay_returns_original_even_if_listing_is_now_inactive():
    class Replay(Store):
        def request_for_key(self, wallet, product_id, key):
            return self.row
    class MissingCatalog:
        def product(self, product_id):
            raise AssertionError('Replay must not reprice or reread the catalog')
    result = client(store=Replay(), catalog=MissingCatalog()).post('/purchase-requests',
        json={'product_id': str(P), 'idempotency_key': str(uuid4())})
    assert result.status_code == 201 and result.json()['request_id'] == str(R)
