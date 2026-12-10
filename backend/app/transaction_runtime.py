"""EPIC-03 wiring. EPIC-04 supplies the authenticated Request -> Principal hook."""

import inspect
import os

from fastapi import HTTPException, Request, Response
from starlette.concurrency import run_in_threadpool
from web3 import Web3

from .gateway import configured_rpc_url
from .gateway_adapter import GatewayAdapter, build_operational_service
from .operational_store import OperationalStore
from .operations_api import build_operations_router
from .operations_models import Principal


async def wallet_principal(request: Request, response: Response):
    response.headers['Cache-Control'] = 'no-store'
    authenticate = getattr(request.app.state, 'wallet_auth', None)
    if not callable(authenticate):
        raise HTTPException(401, 'SIWE authentication is not configured')
    result = await run_in_threadpool(authenticate, request)
    if inspect.isawaitable(result):
        result = await result
    if not isinstance(result, Principal):
        raise HTTPException(401, 'Verified wallet session required')
    return result


def operational_service():
    required = ('PAYMENT_DEPLOYMENT_MANIFEST', 'PAYMENT_DATABASE_URL')
    if any(not os.getenv(name) for name in required):
        raise HTTPException(503, 'Operational runtime configuration is incomplete')
    try:
        web3 = Web3(Web3.HTTPProvider(configured_rpc_url(), request_kwargs={'timeout': 15}))
        adapter = GatewayAdapter.from_file(web3, os.environ['PAYMENT_DEPLOYMENT_MANIFEST'])
        return build_operational_service(OperationalStore(os.environ['PAYMENT_DATABASE_URL']), adapter)
    except Exception:
        raise HTTPException(503, 'Operational runtime is unavailable') from None


def mount_transactions(app):
    app.include_router(build_operations_router(auth_dependency=wallet_principal, service_dependency=operational_service))
