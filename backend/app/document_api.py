from typing import Annotated
from urllib.parse import urlencode

from fastapi import APIRouter, Depends, HTTPException, Path, Request, Response
from fastapi.responses import JSONResponse
import psycopg
from requests.exceptions import RequestException, Timeout
from web3.exceptions import Web3Exception
from uuid import uuid4

from .gateway import PaymentConfigurationError
from .deployment import public_deployment
from .invoice_read import InvalidInvoiceData, InvalidInvoiceId, InvoiceNotFound, InvoiceReader
from .operations_models import Principal
from .transaction_runtime import operational_service
from .document_auth import (
    AuthConfig,
    AuthenticationError,
    DocumentAuthStore,
    WalletSession,
    verify_siwe_signature,
)
from .document_contracts import (
    Address,
    WalletChallengeRequest,
    WalletChallengeResponse,
    WalletSessionResponse,
    WalletVerifyRequest,
    InvoiceDocument,
    DocumentHistoryItem,
    InvoiceIdentity,
    InvoiceCheckoutView,
    InvoiceReadResponse,
    MerchantProfileReadResponse,
    MerchantProfileUploadRequest,
    UploadDocumentResponse,
)
from .document_ipfs import IPFSUnavailable, IPFSTimeout, PinataJSONClient
from .document_crypto import DocumentEncryptionError
from .document_reads import DocumentNotFound, DocumentReadService
from .receipt_pages import receipt_forbidden_page
from .document_store import DocumentStore, InvalidDocumentMapping
from .document_uploads import (
    DocumentConflict,
    DocumentUploadConfigurationError,
    DocumentUploadService,
    map_upload_error,
)


router = APIRouter(prefix="/v1")


def invoice_reader():
    try:
        return InvoiceReader.from_config()
    except PaymentConfigurationError as error:
        raise HTTPException(503, 'Invoice lookup is not configured') from error


@router.get('/deployment')
def get_deployment(response: Response):
    response.headers["Cache-Control"] = "no-store"
    try:
        return public_deployment()
    except ValueError as error:
        raise HTTPException(503, "Payment deployment is not configured.") from error

AUTH_COOKIE_NAME = "bpg_session"


def auth_config():
    try:
        return AuthConfig.from_env()
    except AuthenticationError as error:
        raise HTTPException(503, str(error)) from error


def auth_store():
    try:
        return DocumentAuthStore.from_config()
    except AuthenticationError as error:
        raise HTTPException(503, str(error)) from error


@router.post("/auth/challenge", response_model=WalletChallengeResponse)
def create_wallet_challenge(body: WalletChallengeRequest, config=Depends(auth_config), store=Depends(auth_store)):
    try:
        return store.issue_challenge(body.wallet_address, config)
    except psycopg.Error as error:
        raise HTTPException(503, "Wallet authentication storage is unavailable") from error


@router.post("/auth/verify", response_model=WalletSessionResponse)
def verify_wallet(body: WalletVerifyRequest, request: Request, response: Response, config=Depends(auth_config), store=Depends(auth_store)):
    try:
        nonce, address = verify_siwe_signature(body.message, body.signature, config)
        if not store.consume_challenge(nonce, address, body.message):
            raise HTTPException(401, "Wallet challenge is invalid, expired, or already used")
        token, expires_at = store.create_session(
            address, config.session_ttl_seconds, previous_token=request.cookies.get(AUTH_COOKIE_NAME)
        )
    except AuthenticationError as error:
        raise HTTPException(401, str(error)) from error
    except psycopg.Error as error:
        raise HTTPException(503, "Wallet authentication storage is unavailable") from error
    response.set_cookie(
        AUTH_COOKIE_NAME,
        token,
        max_age=config.session_ttl_seconds,
        httponly=True,
        secure=config.cookie_secure,
        samesite="lax",
        path="/",
    )
    return WalletSessionResponse(wallet_address=address, expires_at=expires_at)


def current_wallet_session(request: Request):
    token = request.cookies.get(AUTH_COOKIE_NAME)
    if not token:
        raise HTTPException(401, "A valid wallet session is required")
    try:
        store = DocumentAuthStore.from_config()
        row = store.get_session(token)
    except AuthenticationError as error:
        raise HTTPException(503, str(error)) from error
    except psycopg.Error as error:
        raise HTTPException(503, "Wallet authentication storage is unavailable") from error
    if row is None:
        raise HTTPException(401, "A valid wallet session is required")
    return WalletSession(wallet_address=row[0], expires_at=row[1])


@router.post("/auth/logout", status_code=204)
def logout_wallet(request: Request, response: Response):
    token = request.cookies.get(AUTH_COOKIE_NAME)
    try:
        if token:
            DocumentAuthStore.from_config().revoke_session(token)
    except AuthenticationError as error:
        raise HTTPException(503, str(error)) from error
    except psycopg.Error as error:
        raise HTTPException(503, "Wallet authentication storage is unavailable") from error
    response.delete_cookie(AUTH_COOKIE_NAME, path="/", httponly=True, samesite="lax")


@router.get("/auth/session", response_model=WalletSessionResponse)
def get_wallet_session(session: WalletSession = Depends(current_wallet_session)):
    return WalletSessionResponse(
        wallet_address=session.wallet_address,
        expires_at=session.expires_at,
    )

def wallet_auth(request: Request):
    session = current_wallet_session(request)
    return Principal(session.wallet_address, auth_config().chain_id)


def document_upload_service(reader: Annotated[InvoiceReader, Depends(invoice_reader)]):
    try:
        return DocumentUploadService(
            DocumentStore.from_config(), PinataJSONClient.from_config(), reader
        )
    except (ValueError, psycopg.Error) as error:
        raise HTTPException(503, "Document upload is not configured") from error


def document_upload_error(error):
    status, code = map_upload_error(error)
    messages = {
        403: "The authenticated wallet is not authorized for this document.",
        409: "A different document is already mapped to this identity.",
        422: "The document does not match the verified invoice identity.",
        504: "An upstream document or blockchain request timed out.",
        503: "Document storage or a required dependency is unavailable.",
    }
    return document_error(status, code, messages.get(status, "Document upload failed."))


def document_error(status, code, message):
    return JSONResponse(
        status_code=status,
        content={
            "error": {
                "code": code,
                "message": message,
                "request_id": str(uuid4()),
            }
        },
    )


@router.post(
    "/documents/invoices",
    response_model=UploadDocumentResponse,
    status_code=201,
)
def upload_invoice_document(
    body: InvoiceDocument,
    session: WalletSession = Depends(current_wallet_session),
    service: DocumentUploadService = Depends(document_upload_service),
):
    try:
        return service.upload_invoice(body, session)
    except (
        PermissionError, DocumentConflict, ValueError, TimeoutError,
        DocumentUploadConfigurationError, DocumentEncryptionError,
        IPFSUnavailable, IPFSTimeout, InvalidDocumentMapping, psycopg.Error,
    ) as error:
        return document_upload_error(error)


@router.post(
    "/documents/merchant-profiles",
    response_model=UploadDocumentResponse,
    status_code=201,
)
def upload_merchant_profile(
    body: MerchantProfileUploadRequest,
    session: WalletSession = Depends(current_wallet_session),
    service: DocumentUploadService = Depends(document_upload_service),
):
    try:
        return service.upload_profile(body, session)
    except (
        PermissionError, DocumentConflict, ValueError, TimeoutError,
        DocumentUploadConfigurationError, DocumentEncryptionError,
        IPFSUnavailable, IPFSTimeout, InvalidDocumentMapping, psycopg.Error,
    ) as error:
        return document_upload_error(error)


def document_read_service():
    return DocumentReadService(DocumentStore.from_config(), PinataJSONClient.for_reading())


def read_checkout(identity, reader):
    if identity.chain_id != reader.chain_id or identity.gateway_address != reader.getter.address.lower():
        raise DocumentNotFound("invoice")
    invoice = reader.read(identity.invoice_id)
    return InvoiceCheckoutView(
        identity=identity, merchant_address=invoice["merchant"],
        original_myusd=invoice["amount"], status=invoice["status"].capitalize(),
    )


def document_read_error(error):
    if isinstance(error, HTTPException) and error.status_code == 401:
        return document_error(401, "authentication_required", "A valid wallet session is required.")
    if isinstance(error, PermissionError):
        return document_error(403, "resource_forbidden", "This wallet is not authorized for the document.")
    if isinstance(error, (DocumentNotFound, InvoiceNotFound)):
        code = "receipt_not_ready" if error.args == ("receipt",) else "document_not_found"
        return document_error(404, code, "The requested document is not available.")
    if isinstance(error, InvalidInvoiceId):
        return document_error(400, "invalid_document", "The invoice identity is invalid.")
    if isinstance(error, (Timeout, IPFSTimeout)):
        return document_error(504, "upstream_timeout", "A document dependency timed out.")
    if isinstance(error, IPFSUnavailable):
        return document_error(503, "ipfs_unavailable", "Document content is unavailable from IPFS.")
    return document_error(503, "document_unavailable", "Document storage or a required dependency is unavailable.")


DOCUMENT_READ_ERRORS = (
    HTTPException, PermissionError, DocumentNotFound, InvoiceNotFound, InvalidInvoiceId,
    InvalidInvoiceData, PaymentConfigurationError, Timeout, RequestException, Web3Exception,
    DocumentEncryptionError, IPFSTimeout, IPFSUnavailable, ValueError, psycopg.Error,
)


@router.get("/documents/invoices/{chain_id}/{gateway_address}/{invoice_id}", response_model=InvoiceReadResponse)
def read_invoice_document(
    chain_id: Annotated[int, Path(gt=0)], gateway_address: Address, invoice_id: str,
    request: Request, response: Response, include_private: bool = False,
    reader: InvoiceReader = Depends(invoice_reader),
):
    response.headers["Cache-Control"] = "private, no-store"
    try:
        session = current_wallet_session(request) if include_private else None
        identity = InvoiceIdentity(chain_id=chain_id, gateway_address=gateway_address, invoice_id=invoice_id)
        checkout = read_checkout(identity, reader)
        private = None
        if session is not None:
            private = document_read_service().invoice(identity, checkout.merchant_address, session)
        return InvoiceReadResponse(public=checkout, private_document=private)
    except DOCUMENT_READ_ERRORS as error:
        return document_read_error(error)


@router.get("/documents/merchant-profiles/{chain_id}/{gateway_address}/{merchant_address}", response_model=MerchantProfileReadResponse)
def read_merchant_profile(
    chain_id: Annotated[int, Path(gt=0)], gateway_address: Address, merchant_address: Address,
    request: Request, response: Response, include_private: bool = False,
):
    response.headers["Cache-Control"] = "private, no-store"
    try:
        session = current_wallet_session(request) if include_private else None
        public, private = document_read_service().profile(chain_id, gateway_address, merchant_address, session)
        return MerchantProfileReadResponse(public_fields=public, identification_info=private)
    except DOCUMENT_READ_ERRORS as error:
        return document_read_error(error)


@router.get(
    "/documents/invoices/{chain_id}/{gateway_address}/{invoice_id}/receipt",
    response_class=Response,
    responses={200: {"content": {"application/pdf": {}}}},
)
def read_receipt(
    chain_id: Annotated[int, Path(gt=0)], gateway_address: Address, invoice_id: str,
    request: Request, reader: InvoiceReader = Depends(invoice_reader),
):
    try:
        session = current_wallet_session(request)
        identity = InvoiceIdentity(chain_id=chain_id, gateway_address=gateway_address, invoice_id=invoice_id)
        checkout = read_checkout(identity, reader)
        pdf = document_read_service().receipt(identity, checkout.merchant_address, session)
    except DOCUMENT_READ_ERRORS as error:
        if isinstance(error, PermissionError) and request.headers.get("accept", "").split(",", 1)[0].strip() == "text/html":
            return receipt_forbidden_page("/?" + urlencode({"invoice": invoice_id}))
        error_response = document_read_error(error)
        error_response.headers["Cache-Control"] = "private, no-store"
        error_response.headers["Vary"] = "Accept"
        return error_response
    return Response(
        pdf, media_type="application/pdf",
        headers={"Cache-Control": "private, no-store", "Content-Disposition": 'inline; filename="receipt.pdf"'},
    )


@router.get("/documents/history", response_model=list[DocumentHistoryItem])
def read_document_history(
    request: Request, response: Response, reader: InvoiceReader = Depends(invoice_reader),
):
    response.headers["Cache-Control"] = "private, no-store"
    try:
        session = current_wallet_session(request)
        chain_id, gateway = reader.chain_id, reader.getter.address
        rows = DocumentStore.from_config().get_customer_history(chain_id, gateway, session.wallet_address)
        return [DocumentHistoryItem(
            identity=InvoiceIdentity(chain_id=chain_id, gateway_address=gateway, invoice_id=invoice_id),
            merchant_address=merchant,
            document_types=[kind for kind, available in (("invoice", invoice), ("receipt", receipt)) if available],
            receipt_available=receipt,
        ) for invoice_id, merchant, invoice, receipt in rows]
    except DOCUMENT_READ_ERRORS as error:
        return document_read_error(error)


@router.post("/documents/invoices/{invoice_id}/from-index", response_model=UploadDocumentResponse)
def upload_indexed_invoice(
    invoice_id: str,
    session: WalletSession = Depends(current_wallet_session),
    service: DocumentUploadService = Depends(document_upload_service),
    operations=Depends(operational_service),
):
    try:
        actor = Principal(session.wallet_address, auth_config().chain_id)
        gateway = public_deployment()["gateway_address"].lower()
        saved = operations.store.get_indexed_draft(actor, gateway, invoice_id)
        if saved is None:
            return document_error(404, "document_not_found", "No invoice snapshot was verified for this wallet.")
        invoice = InvoiceDocument(
            identity=InvoiceIdentity(chain_id=actor.chain_id, gateway_address=gateway, invoice_id=invoice_id),
            merchant_address=actor.wallet, order_id=saved["order_id"],
            items=[{"name": row["name"], "quantity": row["quantity"], "unit_price_myusd": row["unit_price"]}
                   for row in saved["items"]],
            total_myusd=format(saved["total_amount"], ".2f"),
            r_snapshot_vnd_per_myusd=format(saved["exchange_rate"], ".2f"),
        )
        return service.upload_invoice(invoice, session)
    except (PermissionError, DocumentConflict, ValueError, TimeoutError, DocumentUploadConfigurationError,
            DocumentEncryptionError, IPFSUnavailable, IPFSTimeout, InvalidDocumentMapping, psycopg.Error) as error:
        return document_upload_error(error)
