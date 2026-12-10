"""Proposed opt-in I03 routes. Not mounted in app.main without real auth/adapters."""

from datetime import datetime
from decimal import Decimal
from uuid import UUID

import psycopg
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.encoders import jsonable_encoder
from pydantic import BaseModel, ConfigDict
from requests.exceptions import RequestException, Timeout
from web3.exceptions import Web3Exception

from .operational_service import OperationsNotConfigured
from .gateway import PaymentConfigurationError
from .operations_models import OperationalConflict, OperationalForbidden, OperationalNotFound, Principal


class StrictBody(BaseModel):
    model_config = ConfigDict(strict=True, extra='forbid')


class DraftBody(StrictBody):
    draft_id: str
    gateway_address: str
    order_id: str
    items: list[dict[str, str]]
    total_amount: str


class AttemptBody(StrictBody):
    attempt_id: str
    gateway_address: str
    operation: str
    draft_id: str | None = None
    invoice_id: str | None = None


class PrepareCreateBody(DraftBody):
    attempt_id: str


class HashBody(StrictBody):
    tx_hash: str


def build_operations_router(*, auth_dependency, service_dependency):
    """Caller must supply verified EPIC-04 Principal and a configured I03 service.

    There is no header-based mock auth, implicit admin DSN or automatic migration.
    Route names/payloads are proposed local integration wire, not Jira decisions.
    """
    router = APIRouter(prefix='/operations', tags=['operations-proposed'])

    def principal(value=Depends(auth_dependency)):
        if not isinstance(value, Principal):
            raise HTTPException(401, 'Verified wallet authentication required')
        return value

    @router.get('/session')
    def session(request: Request, actor=Depends(principal)):
        payload = {'wallet': actor.wallet, 'chain_id': actor.chain_id}
        expires_at = getattr(request.state, 'wallet_session_expires_at', None)
        if expires_at:
            payload['expires_at'] = expires_at
        return payload

    def invoke(action):
        try:
            return jsonable_encoder(action(), custom_encoder={Decimal: lambda v: format(v, 'f'), UUID: str, datetime: lambda v: v.isoformat()})
        except OperationalForbidden:
            raise HTTPException(403, 'Resource access denied') from None
        except OperationalNotFound:
            raise HTTPException(404, 'Operational resource not found') from None
        except (OperationalConflict, psycopg.errors.UniqueViolation):
            raise HTTPException(409, 'Operational conflict; reconcile before retry') from None
        except ValueError:
            raise HTTPException(422, 'Invalid operational data') from None
        except Timeout:
            raise HTTPException(504, 'Blockchain RPC timed out') from None
        except (OperationsNotConfigured, psycopg.Error, RequestException, Web3Exception, PaymentConfigurationError):
            raise HTTPException(503, 'Operational persistence or integration is unavailable') from None

    @router.post('/drafts', status_code=201)
    def save_draft(body: DraftBody, actor=Depends(principal), service=Depends(service_dependency)):
        return invoke(lambda: service.save_draft(actor, body.gateway_address, body.draft_id, body.order_id, body.items, body.total_amount))

    @router.get('/drafts/{draft_id}')
    def get_draft(draft_id: str, actor=Depends(principal), service=Depends(service_dependency)):
        return invoke(lambda: service.get_draft(actor, draft_id))

    @router.post('/prepare-create')
    def prepare_create(body: PrepareCreateBody, actor=Depends(principal), service=Depends(service_dependency)):
        return invoke(lambda: service.prepare_create(actor, body.gateway_address, body.draft_id,
            body.attempt_id, body.order_id, body.items, body.total_amount))

    @router.get('/invoices')
    def list_invoices(gateway_address: str, actor=Depends(principal), service=Depends(service_dependency)):
        return invoke(lambda: service.list_invoices(actor, gateway_address))

    @router.post('/attempts', status_code=201)
    def begin_attempt(body: AttemptBody, actor=Depends(principal), service=Depends(service_dependency)):
        return invoke(lambda: service.begin_attempt(actor, body.gateway_address, body.attempt_id, body.operation,
                                                   draft_id=body.draft_id, invoice_id=body.invoice_id))

    @router.put('/attempts/{attempt_id}/hash')
    def attach_hash(attempt_id: str, body: HashBody, actor=Depends(principal), service=Depends(service_dependency)):
        return invoke(lambda: service.attach_hash(actor, attempt_id, body.tx_hash))

    @router.get('/attempts/{attempt_id}/recovery')
    def recovery(attempt_id: str, actor=Depends(principal), service=Depends(service_dependency)):
        return invoke(lambda: service.recovery(actor, attempt_id))

    @router.get('/attempts/unresolved')
    def unresolved_attempts(gateway_address: str, actor=Depends(principal), service=Depends(service_dependency)):
        return invoke(lambda: service.unresolved_attempts(actor, gateway_address))

    @router.post('/attempts/{attempt_id}/wallet-rejection')
    def wallet_rejection(attempt_id: str, actor=Depends(principal), service=Depends(service_dependency)):
        return invoke(lambda: service.report_wallet_rejection(actor, attempt_id))

    @router.post('/attempts/{attempt_id}/cancel-create')
    def cancel_create(attempt_id: str, actor=Depends(principal), service=Depends(service_dependency)):
        return invoke(lambda: service.cancel_rejected_create(actor, attempt_id))

    @router.post('/attempts/{attempt_id}/reconcile')
    def reconcile(attempt_id: str, actor=Depends(principal), service=Depends(service_dependency)):
        # User supplies only a reference; evidence is read by the backend adapter.
        return invoke(lambda: service.reconcile(actor, attempt_id))

    return router
