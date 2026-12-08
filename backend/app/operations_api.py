"""Proposed opt-in I03 routes. Not mounted in app.main without real auth/adapters."""

from datetime import datetime
from decimal import Decimal
from uuid import UUID

import psycopg
from fastapi import APIRouter, Depends, HTTPException
from fastapi.encoders import jsonable_encoder
from pydantic import BaseModel, ConfigDict

from .operational_service import OperationsNotConfigured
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
        except (OperationsNotConfigured, psycopg.Error):
            raise HTTPException(503, 'Operational persistence or integration is unavailable') from None

    @router.post('/drafts', status_code=201)
    def save_draft(body: DraftBody, actor=Depends(principal), service=Depends(service_dependency)):
        return invoke(lambda: service.save_draft(actor, body.gateway_address, body.draft_id, body.order_id, body.items, body.total_amount))

    @router.get('/drafts/{draft_id}')
    def get_draft(draft_id: str, actor=Depends(principal), service=Depends(service_dependency)):
        return invoke(lambda: service.get_draft(actor, draft_id))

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

    return router
