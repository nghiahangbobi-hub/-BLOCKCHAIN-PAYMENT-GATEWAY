"""BPG-19 Invoice and Merchant Profile API."""

import json
import os
from datetime import datetime, timezone

import psycopg
from fastapi import APIRouter, Depends, Header, HTTPException, Response
from psycopg.rows import dict_row
from pydantic import field_validator

from .document_access import DocumentAccess, DocumentAction
from .document_storage import (
    DocumentBlockMissing, DocumentStorageError, DocumentStorageTimeout, DocumentTooLarge, EncryptedDocuments,
)
from .operations_api import StrictBody
from .operations_models import Identity, OperationalForbidden, OperationalNotFound, address
from .receipts import ReceiptNotReady, Receipts
from .transaction_runtime import wallet_principal


class InvoiceUpload(StrictBody):
    """The verified invoice snapshot supplies all document fields."""


class ProfileUpload(StrictBody):
    store_name: str
    identification: str
    refund_policy: str
    publish_store_name: bool | None = None

    @field_validator('store_name', 'identification', 'refund_policy')
    @classmethod
    def require_text(cls, value):
        if not value.strip():
            raise ValueError('Expected nonblank text')
        return value


class Documents:
    def __init__(self, database_url, storage):
        self.database_url = database_url
        self.storage = storage
        self.access = DocumentAccess(database_url)

    def connection(self):
        return psycopg.connect(self.database_url, connect_timeout=5)

    @staticmethod
    def lock(conn, context):
        conn.execute("SET LOCAL lock_timeout = '10s'")
        conn.execute('SELECT pg_advisory_xact_lock(hashtextextended(%s, 0))',
                     (json.dumps(context, separators=(',', ':')),))

    def invoice(self, actor, identity, *, upload):
        key = (identity.chain_id, identity.gateway, identity.invoice_id)
        reference = dict(zip(('chain_id', 'gateway_address', 'invoice_id'), key))
        context = ['invoice', *key]
        with self.connection() as conn:
            action = DocumentAction.UPLOAD_INVOICE if upload else DocumentAction.READ_INVOICE
            self.access.require(actor, action, invoice=identity, connection=conn)
            if upload:
                self.lock(conn, context)
            saved = conn.execute('''SELECT invoice_cid FROM bpg_invoice_documents
                WHERE (chain_id, gateway_address, invoice_id) = (%s, %s, %s)''', key).fetchone()
            if not upload:
                if saved is None:
                    raise OperationalNotFound('Invoice document not found')
                cid, = saved
            elif saved is not None:
                cid, = saved
            else:
                snapshot = conn.execute('''SELECT i.merchant_address, i.order_id, d.items, i.original_amount,
                           d.exchange_rate
                    FROM bpg_invoice_index AS i JOIN bpg_invoice_drafts AS d USING (draft_id)
                    WHERE (i.chain_id, i.gateway_address, i.invoice_id) = (%s, %s, %s)''', key).fetchone()
                if snapshot is None:
                    raise OperationalNotFound('Verified invoice snapshot not found')
                merchant, order_id, items, amount, rate = snapshot
                document = {'schema_version': 1, **reference, 'merchant_address': merchant,
                            'order_id': order_id, 'items': items, 'total_myusd': format(amount, '.2f'),
                            'vnd_per_myusd': format(rate, '.2f')}
                cid = self.storage.upload(context, document)
                conn.execute('''INSERT INTO bpg_invoice_documents (chain_id, gateway_address, invoice_id, invoice_cid)
                    VALUES (%s, %s, %s, %s)''', (*key, cid))
        result = {**reference, 'cid': cid}
        if not upload:
            result['document'] = self.storage.read(context, cid)
        return result

    def profile(self, actor, merchant, *, profile=None, publish_store_name=None):
        context = ['merchant_profile', merchant]
        upload = profile is not None
        action = DocumentAction.UPLOAD_PROFILE if upload else DocumentAction.READ_PROFILE
        self.access.require(actor, action, merchant=merchant)
        with self.connection() as conn:
            if upload:
                self.lock(conn, context)
            saved = conn.execute('SELECT profile_cid, public_store_name FROM bpg_merchant_profiles WHERE merchant_address = %s',
                                 (merchant,)).fetchone()
            if not upload:
                if saved is None:
                    raise OperationalNotFound('Merchant profile not found')
                cid = saved[0]
            else:
                document = {'schema_version': 1, 'merchant_address': merchant, **profile}
                published = publish_store_name if publish_store_name is not None else bool(saved and saved[1])
                public_name = profile['store_name'] if published else None
                if saved is not None and self.storage.read(context, saved[0]) == document:
                    cid = saved[0]
                else:
                    cid = self.storage.upload(context, document)
                if saved != (cid, public_name):
                    conn.execute('''INSERT INTO bpg_merchant_profiles (merchant_address, profile_cid, public_store_name)
                        VALUES (%s, %s, %s) ON CONFLICT (merchant_address) DO UPDATE
                        SET profile_cid = EXCLUDED.profile_cid, public_store_name = EXCLUDED.public_store_name,
                            updated_at = statement_timestamp()''', (merchant, cid, public_name))
        result = {'merchant_address': merchant, 'cid': cid}
        if not upload:
            result['document'] = self.storage.read(context, cid)
            result['publish_store_name'] = saved[1] is not None
        return result


def catalog_database():
    dsn = os.getenv('PAYMENT_DATABASE_URL')
    if not dsn:
        raise HTTPException(503, 'Document catalog is not configured')
    return dsn


def paid_history(actor, dsn):
    with psycopg.connect(dsn, connect_timeout=5, row_factory=dict_row) as conn:
        rows = conn.execute('''
            SELECT p.chain_id, p.gateway_address, p.invoice_id,
                   lower(p.historical_payment ->> 'merchant') AS merchant_address,
                   p.historical_payment ->> 'paid_at' AS paid_at, p.tx_hash,
                   p.original_amount, p.discount_amount, p.paid_amount,
                   d.invoice_cid IS NOT NULL AS invoice_available,
                   r.receipt_cid IS NOT NULL AND r.completed_at IS NOT NULL AS receipt_available
            FROM bpg_verified_payments AS p
            LEFT JOIN bpg_invoice_index AS i USING (chain_id, gateway_address, invoice_id)
            LEFT JOIN bpg_invoice_documents AS d USING (chain_id, gateway_address, invoice_id)
            LEFT JOIN bpg_receipts AS r USING (chain_id, gateway_address, invoice_id)
            WHERE p.chain_id = %s AND lower(p.historical_payment ->> 'customer') = %s
              AND lower(p.historical_payment ->> 'merchant') ~ '^0x[0-9a-f]{40}$'
              AND lower(p.historical_payment ->> 'merchant') <> '0x0000000000000000000000000000000000000000'
              AND (i.merchant_address IS NULL OR i.merchant_address = lower(p.historical_payment ->> 'merchant'))
            ORDER BY p.recorded_at DESC, p.gateway_address, p.invoice_id
        ''', (actor.chain_id, actor.wallet)).fetchall()

    for row in rows:
        try:
            paid_at = datetime.fromisoformat(row['paid_at'])
            row['paid_at'] = paid_at.astimezone(timezone.utc).isoformat() if paid_at.utcoffset() is not None else None
        except (TypeError, ValueError):
            row['paid_at'] = None
        for field in ('original_amount', 'discount_amount', 'paid_amount'):
            row[field] = format(row[field], '.2f') if row[field] is not None else None
    return rows


def public_merchant_profile(merchant, dsn):
    with psycopg.connect(dsn, connect_timeout=5) as conn:
        row = conn.execute('''SELECT public_store_name FROM bpg_merchant_profiles
            WHERE merchant_address = %s AND public_store_name IS NOT NULL''', (merchant,)).fetchone()
    if row is None:
        raise OperationalNotFound('Public Merchant Profile not found')
    return {'merchant_address': merchant, 'store_name': row[0]}


def documents_service():
    settings = ('PAYMENT_DATABASE_URL', 'IPFS_RPC_ORIGIN', 'DOCUMENT_ENCRYPTION_KEY_HEX')
    dsn, origin, key = (os.getenv(name) for name in settings)
    if not all((dsn, origin, key)):
        raise HTTPException(503, 'Document storage is not configured')
    try:
        return Documents(dsn, EncryptedDocuments(origin, key))
    except ValueError:
        raise HTTPException(503, 'Document storage configuration is invalid') from None


def receipts_service():
    try:
        return Receipts.from_config()
    except ValueError:
        raise HTTPException(503, 'Receipt storage is not configured') from None


def mount_documents(app):
    router = APIRouter(prefix='/documents', tags=['documents'])

    def invoke(action):
        try:
            return action()
        except OperationalForbidden:
            raise HTTPException(403, 'Document access denied') from None
        except OperationalNotFound:
            raise HTTPException(404, 'Document not found') from None
        except ReceiptNotReady:
            raise HTTPException(409, 'Verified payment history and invoice snapshot are required') from None
        except DocumentTooLarge:
            raise HTTPException(413, 'Document exceeds the IPFS block limit') from None
        except DocumentStorageTimeout:
            raise HTTPException(504, 'IPFS request timed out') from None
        except DocumentBlockMissing:
            raise HTTPException(503, {'code': 'document_block_missing', 'message': 'The IPFS block is unavailable'}) from None
        except (DocumentStorageError, psycopg.Error):
            raise HTTPException(503, 'Document storage is unavailable') from None
        except ValueError:
            raise HTTPException(422, 'Invalid document data or reference') from None

    def document_principal(actor=Depends(wallet_principal), x_bpg_wallet: str | None = Header(default=None)):
        if x_bpg_wallet is not None and x_bpg_wallet.lower() != actor.wallet:
            raise HTTPException(401, 'Wallet session changed')
        return actor

    @router.get('/history')
    def history(actor=Depends(document_principal), dsn=Depends(catalog_database)):
        return invoke(lambda: paid_history(actor, dsn))

    @router.get('/merchant-profiles/{merchant_address}/public')
    def get_public_profile(merchant_address: str, response: Response, dsn=Depends(catalog_database)):
        response.headers['Cache-Control'] = 'no-store'
        return invoke(lambda: public_merchant_profile(address(merchant_address), dsn))

    @router.put('/invoices/{gateway_address}/{invoice_id}')
    def upload_invoice(gateway_address: str, invoice_id: str, body: InvoiceUpload | None = None,
                       actor=Depends(document_principal), service=Depends(documents_service)):
        return invoke(lambda: service.invoice(actor, Identity(actor.chain_id, gateway_address, invoice_id), upload=True))

    @router.get('/invoices/{gateway_address}/{invoice_id}')
    def get_invoice(gateway_address: str, invoice_id: str,
                    actor=Depends(document_principal), service=Depends(documents_service)):
        return invoke(lambda: service.invoice(actor, Identity(actor.chain_id, gateway_address, invoice_id), upload=False))

    @router.put('/merchant-profiles/{merchant_address}')
    def upload_profile(merchant_address: str, body: ProfileUpload,
                       actor=Depends(document_principal), service=Depends(documents_service)):
        return invoke(lambda: service.profile(actor, address(merchant_address),
            profile=body.model_dump(exclude={'publish_store_name'}), publish_store_name=body.publish_store_name))

    @router.get('/merchant-profiles/{merchant_address}')
    def get_profile(merchant_address: str, actor=Depends(document_principal), service=Depends(documents_service)):
        return invoke(lambda: service.profile(actor, address(merchant_address)))

    @router.put('/receipts/{gateway_address}/{invoice_id}')
    def retry_receipt(gateway_address: str, invoice_id: str,
                      actor=Depends(document_principal), service=Depends(receipts_service)):
        return invoke(lambda: service.issue(Identity(actor.chain_id, gateway_address, invoice_id), actor=actor))

    @router.get('/receipts/{gateway_address}/{invoice_id}')
    def get_receipt(gateway_address: str, invoice_id: str,
                    actor=Depends(document_principal), service=Depends(receipts_service)):
        return invoke(lambda: service.lookup(actor, Identity(actor.chain_id, gateway_address, invoice_id)))

    @router.get('/receipts/{gateway_address}/{invoice_id}/pdf', response_class=Response,
                responses={200: {'content': {'application/pdf': {}}}})
    def download_receipt(gateway_address: str, invoice_id: str,
                         actor=Depends(document_principal), service=Depends(receipts_service)):
        result, pdf = invoke(lambda: service.download(actor, Identity(actor.chain_id, gateway_address, invoice_id)))
        return Response(pdf, media_type='application/pdf', headers={
            'Content-Disposition': f'attachment; filename="receipt-{result["receipt_id"]}.pdf"',
            'Cache-Control': 'private, no-store',
        })

    app.include_router(router)
