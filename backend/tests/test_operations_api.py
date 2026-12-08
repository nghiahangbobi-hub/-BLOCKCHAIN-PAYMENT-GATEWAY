from decimal import Decimal
from uuid import uuid4

import pytest
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

from app.operations_api import build_operations_router
from app.operations_models import OperationalConflict, OperationalForbidden, Principal
from app.operational_service import OperationsNotConfigured


WALLET = '0x' + 'aa' * 20


class FakeService:
    def __init__(self):
        self.actors = []

    def save_draft(self, actor, *args):
        self.actors.append(actor)
        return {'draft_id': args[1], 'total_amount': Decimal('9007199254740993.01')}

    def get_draft(self, actor, draft_id):
        raise OperationalForbidden('SECRET resource')

    def attach_hash(self, actor, *args):
        raise OperationalConflict('SECRET transaction')


def client(auth=None, service=None):
    app = FastAPI()
    if auth is None:
        def auth():
            return Principal(WALLET, 11155111)  # test dependency only, not production SIWE
    app.include_router(build_operations_router(auth_dependency=auth, service_dependency=lambda: service or FakeService()))
    return TestClient(app)


def body():
    return {'draft_id': str(uuid4()), 'gateway_address': '0x' + 'bb' * 20, 'order_id': 'order',
            'items': [{'name': 'x', 'quantity': '1', 'unit_price': '29.00'}], 'total_amount': '29.00'}


def test_verified_actor_is_injected_and_decimal_stays_a_string():
    service = FakeService()
    response = client(service=service).post('/operations/drafts', json=body())
    assert response.status_code == 201
    assert response.json()['total_amount'] == '9007199254740993.01'
    assert service.actors == [Principal(WALLET, 11155111)]


@pytest.mark.parametrize('extra', ['merchant_address', 'chain_id', 'status', 'exchange_rate'])
def test_client_cannot_supply_identity_status_or_rate(extra):
    request = body()
    request[extra] = 'forged'
    assert client().post('/operations/drafts', json=request).status_code == 422


def test_no_auth_fallback_and_no_client_success_endpoint():
    assert client(auth=lambda: None).post('/operations/drafts', json=body()).status_code == 401
    def expired():
        raise HTTPException(401, 'Session expired')
    assert client(auth=expired).post('/operations/drafts', json=body()).status_code == 401
    assert client().put('/operations/attempts/x/status', json={'status': 'Success'}).status_code == 404


def test_access_and_conflict_errors_are_sanitized():
    response = client().get('/operations/drafts/' + str(uuid4()))
    assert response.status_code == 403 and 'SECRET' not in response.text
    response = client().put('/operations/attempts/' + str(uuid4()) + '/hash', json={'tx_hash': '0x'})
    assert response.status_code == 409 and 'SECRET' not in response.text


def test_missing_integration_is_503_and_router_is_not_enabled_in_main():
    class Unconfigured(FakeService):
        def save_draft(self, *args):
            raise OperationsNotConfigured('SECRET credentials')
    response = client(service=Unconfigured()).post('/operations/drafts', json=body())
    assert response.status_code == 503 and 'SECRET' not in response.text
    from app.main import app
    assert TestClient(app).get('/operations/invoices').status_code == 404
