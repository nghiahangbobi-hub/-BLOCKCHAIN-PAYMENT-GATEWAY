import json
import os
from datetime import datetime
from decimal import Decimal
from pathlib import Path
from uuid import UUID

import psycopg
from fastapi import APIRouter, Depends, HTTPException
from fastapi.encoders import jsonable_encoder

from .gateway import configured_chain_id
from .marketplace_catalog import MarketplaceCatalog, CatalogUnavailable, ProductNotFound
from .marketplace_models import PurchaseRequestBody
from .marketplace_store import MarketplaceConflict, MarketplaceForbidden, MarketplaceNotFound, MarketplaceStore
from .transaction_runtime import wallet_principal


def error(code, message, retryable=False, fields=None):
    return {'error': {'code': code, 'message': message, 'retryable': retryable, 'fields': fields or {}}}


def invoke(call):
    try:
        return jsonable_encoder(call(), custom_encoder={Decimal: lambda value: format(value, 'f'),
            UUID: str, datetime: lambda value: value.isoformat()})
    except ProductNotFound:
        raise HTTPException(404, error('product_not_found', 'Product is unavailable')) from None
    except ValueError:
        raise HTTPException(422, error('invalid_request', 'Invalid Marketplace data')) from None
    except MarketplaceForbidden:
        raise HTTPException(403, error('forbidden_resource', 'Resource access denied')) from None
    except MarketplaceNotFound:
        raise HTTPException(404, error('request_not_found', 'Marketplace resource not found')) from None
    except MarketplaceConflict as exc:
        message = str(exc)
        code = 'request_not_pending' if 'not pending' in message.lower() else 'reservation_conflict'
        raise HTTPException(409, error(code, message)) from None
    except (CatalogUnavailable, psycopg.Error):
        raise HTTPException(503, error('dependency_unavailable', 'Marketplace dependency is unavailable', True)) from None


def marketplace_store():
    try:
        return MarketplaceStore.from_config()
    except MarketplaceConflict:
        raise HTTPException(503, error('dependency_unavailable', 'Marketplace persistence is unavailable', True)) from None


def marketplace_catalog():
    try:
        return MarketplaceCatalog.from_config()
    except CatalogUnavailable:
        raise HTTPException(503, error('dependency_unavailable', 'Catalog is unavailable', True)) from None


def runtime_identity():
    manifest_path = os.getenv('PAYMENT_DEPLOYMENT_MANIFEST')
    if not manifest_path:
        raise HTTPException(503, error('dependency_unavailable', 'Payment deployment is unavailable', True))
    try:
        data = json.loads(Path(manifest_path).read_text(encoding='utf-8'))
        gateway = data['contracts']['PaymentGateway']['address'].lower()
        return configured_chain_id(), gateway, os.getenv('INVOICE_VND_RATE')
    except (OSError, KeyError, TypeError, ValueError):
        raise HTTPException(503, error('dependency_unavailable', 'Payment deployment is unavailable', True)) from None


def build_marketplace_router():
    router = APIRouter(tags=['marketplace'])

    @router.post('/purchase-requests', status_code=201)
    def create_request(body: PurchaseRequestBody, actor=Depends(wallet_principal), store=Depends(marketplace_store), catalog=Depends(marketplace_catalog)):
        def action():
            existing = store.request_for_key(actor.wallet, body.product_id, body.idempotency_key)
            if existing:
                return existing
            product = catalog.product(body.product_id)
            return store.create_request(actor, product, body.idempotency_key)
        return invoke(action)

    @router.get('/purchase-requests/mine')
    def mine(actor=Depends(wallet_principal), store=Depends(marketplace_store)):
        return invoke(lambda: {'items': store.list_customer_requests(actor.wallet)})

    @router.get('/purchase-requests/{request_id}')
    def request_detail(request_id: UUID, actor=Depends(wallet_principal), store=Depends(marketplace_store)):
        def action():
            row = store.get_request(request_id)
            if row['customer_wallet'] != actor.wallet and row['merchant_wallet'] != actor.wallet:
                raise MarketplaceForbidden()
            return row
        return invoke(action)

    @router.post('/purchase-requests/{request_id}/cancel')
    def cancel(request_id: UUID, actor=Depends(wallet_principal), store=Depends(marketplace_store)):
        return invoke(lambda: store.cancel_request(actor, request_id))

    @router.get('/merchant/purchase-requests')
    def merchant_requests(actor=Depends(wallet_principal), store=Depends(marketplace_store)):
        return invoke(lambda: {'items': store.list_merchant_requests(actor.wallet)})

    @router.get('/orders/mine')
    def customer_orders(actor=Depends(wallet_principal), store=Depends(marketplace_store)):
        return invoke(lambda: {'items': store.list_customer_orders(actor.wallet)})

    @router.get('/orders/{order_id}')
    def order_detail(order_id: UUID, actor=Depends(wallet_principal), store=Depends(marketplace_store)):
        def action():
            row = store.get_order(order_id, wallet=actor.wallet)
            if row['customer_wallet'] != actor.wallet and row['merchant_wallet'] != actor.wallet:
                raise MarketplaceForbidden()
            return row
        return invoke(action)

    @router.get('/merchant/orders/{order_id}')
    def merchant_order(order_id: UUID, actor=Depends(wallet_principal), store=Depends(marketplace_store)):
        def action():
            row = store.get_order(order_id, wallet=actor.wallet, merchant_only=True)
            if row['merchant_wallet'] != actor.wallet:
                raise MarketplaceForbidden()
            return row
        return invoke(action)

    @router.post('/merchant/purchase-requests/{request_id}/approve')
    def approve(request_id: UUID, actor=Depends(wallet_principal), store=Depends(marketplace_store), catalog=Depends(marketplace_catalog), identity=Depends(runtime_identity)):
        chain_id, gateway, rate = identity
        if not rate:
            raise HTTPException(503, error('dependency_unavailable', 'Invoice exchange rate is unavailable', True))
        def action():
            request = store.get_request(request_id)
            if request['merchant_wallet'] != actor.wallet:
                raise MarketplaceForbidden()
            product = catalog.product(request['product_id'])
            if product.merchant_wallet != request['merchant_wallet']:
                raise MarketplaceConflict('Product Merchant no longer matches the request')
            return store.approve(actor, request_id, chain_id=chain_id, gateway_address=gateway, exchange_rate=rate)
        return invoke(action)

    @router.post('/merchant/purchase-requests/{request_id}/reject')
    def reject(request_id: UUID, actor=Depends(wallet_principal), store=Depends(marketplace_store)):
        def action():
            with store.connection() as conn:
                row = conn.execute('''UPDATE bpg_purchase_requests SET status='REJECTED',decided_at=statement_timestamp()
                    WHERE request_id=%s AND merchant_wallet=%s AND status='PENDING' RETURNING *''', (request_id, actor.wallet)).fetchone()
                if row:
                    conn.commit(); return dict(row)
                found = conn.execute('SELECT status,merchant_wallet FROM bpg_purchase_requests WHERE request_id=%s', (request_id,)).fetchone()
                if not found: raise MarketplaceNotFound()
                if found['merchant_wallet'] != actor.wallet: raise MarketplaceForbidden()
                raise MarketplaceConflict('Request is not pending')
        return invoke(action)

    return router
