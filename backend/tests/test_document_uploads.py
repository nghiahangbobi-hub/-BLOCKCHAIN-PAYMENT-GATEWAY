from contextlib import nullcontext
from datetime import datetime, timezone
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient

from app.document_auth import WalletSession
from app.document_contracts import (
    InvoiceDocument,
    MerchantProfileUploadRequest,
)
from app.document_crypto import decrypt_document
from app.document_ipfs import IPFSUnavailable
from app.document_reads import DocumentReadService
from app.document_receipts import ReceiptService, ReceiptSourceUnavailable
from app.document_store import DocumentMappingConflict
from app.document_uploads import DocumentConflict, DocumentUploadService


MERCHANT = "0x1111111111111111111111111111111111111111"
GATEWAY = "0x2222222222222222222222222222222222222222"


class FakeInvoiceGetter:
    address = GATEWAY


class FakeInvoiceReader:
    chain_id = 11155111
    getter = FakeInvoiceGetter()

    def __init__(self, merchant=MERCHANT, amount="1000"):
        self.merchant = merchant
        self.amount = amount

    def read(self, invoice_id):
        return {
            "chain_id": self.chain_id,
            "gateway_address": GATEWAY,
            "invoice_id": invoice_id,
            "merchant": self.merchant,
            "amount_base_units": self.amount,
            "amount": "10.00",
            "status": "paid",
            "order_id": "ORDER-42",
        }


class FakeStore:
    def __init__(self):
        self.mappings = {}

    @staticmethod
    def invoice_key(chain_id, gateway, invoice_id, kind):
        return kind, chain_id, gateway.lower(), invoice_id

    def get_invoice_mapping(self, chain_id, gateway, invoice_id, document_type):
        return self.mappings.get(self.invoice_key(chain_id, gateway, invoice_id, document_type))

    def get_profile_mapping(self, chain_id, gateway, merchant):
        return self.mappings.get(("merchant_profile", chain_id, gateway.lower(), merchant.lower()))

    def record_mapping(self, mapping):
        if mapping.document_type == "merchant_profile":
            key = (mapping.document_type, mapping.chain_id, mapping.gateway_address, mapping.merchant_address)
        else:
            key = self.invoice_key(
                mapping.chain_id, mapping.gateway_address, mapping.invoice_id, mapping.document_type
            )
        row = [1, mapping.merchant_address, mapping.customer_address, mapping.source_tx_hash,
               mapping.cid, mapping.metadata, datetime.now(timezone.utc)]
        existing = self.mappings.get(key)
        if existing and existing[4] != mapping.cid:
            raise DocumentMappingConflict()
        self.mappings[key] = row
        return 1


class FakeIPFS:
    def __init__(self):
        self.objects = {}
        self.pin_count = 0

    def pin_json(self, value):
        self.pin_count += 1
        cid = f"bafy{'a' * 30}{self.pin_count:02d}"
        self.objects[cid] = value
        return cid

    def fetch_json(self, cid):
        return self.objects[cid]


@pytest.fixture
def upload_service(monkeypatch):
    monkeypatch.setenv("DOCUMENT_ENCRYPTION_KEY_HEX", "ab" * 32)
    store, ipfs = FakeStore(), FakeIPFS()
    return DocumentUploadService(store, ipfs, FakeInvoiceReader()), store, ipfs


def wallet_session(wallet=MERCHANT):
    return WalletSession(wallet, datetime.now(timezone.utc))


def invoice_request(**overrides):
    values = {
        "schema_version": 1,
        "identity": {
            "chain_id": 11155111,
            "gateway_address": GATEWAY,
            "invoice_id": "42",
        },
        "merchant_address": MERCHANT,
        "order_id": "ORDER-42",
        "items": [{"name": "Private item", "quantity": "1", "unit_price_myusd": "10.00"}],
        "total_myusd": "10.00",
        "r_snapshot_vnd_per_myusd": "25000",
    }
    values.update(overrides)
    return InvoiceDocument.model_validate(values)


def test_invoice_is_encrypted_before_pin_and_retry_reuses_canonical_cid(upload_service):
    service, store, ipfs = upload_service
    request = invoice_request()

    first = service.upload_invoice(request, wallet_session())
    second = service.upload_invoice(request, wallet_session())

    assert first.cid == second.cid
    assert ipfs.pin_count == 1
    assert store.get_invoice_mapping(11155111, GATEWAY, "42", "invoice")[4] == first.cid
    envelope = ipfs.fetch_json(first.cid)
    assert "Private item" not in str(envelope)
    plaintext = decrypt_document(envelope, service._invoice_context(request.identity))
    assert b"Private item" in plaintext


def test_invoice_upload_rejects_non_owner_and_amount_mismatch(upload_service):
    service, _, ipfs = upload_service
    with pytest.raises(PermissionError):
        service.upload_invoice(invoice_request(), wallet_session("0x3333333333333333333333333333333333333333"))
    with pytest.raises(ValueError, match="total"):
        service.upload_invoice(
            invoice_request(total_myusd="9.00"), wallet_session()
        )
    assert ipfs.pin_count == 0


def test_same_invoice_identity_with_changed_content_conflicts(upload_service):
    service, _, _ = upload_service
    service.upload_invoice(invoice_request(), wallet_session())

    with pytest.raises(DocumentConflict):
        service.upload_invoice(
            invoice_request(items=[{"name": "Different private item", "quantity": "1", "unit_price_myusd": "10.00"}]),
            wallet_session(),
        )


def test_profile_public_fields_and_encrypted_identification(upload_service):
    service, store, ipfs = upload_service
    request = MerchantProfileUploadRequest.model_validate({
        "merchant_proof_identity": {
            "chain_id": 11155111,
            "gateway_address": GATEWAY,
            "invoice_id": "42",
        },
        "public_fields": {"merchant_address": MERCHANT, "refund_policy": "Returns within 14 days"},
        "identification_info": {"details": {"registry_id": "PRIVATE-987"}},
    })

    result = service.upload_profile(request, wallet_session())
    profile = ipfs.fetch_json(result.cid)

    assert profile["public_fields"]["refund_policy"] == "Returns within 14 days"
    assert "PRIVATE-987" not in str(profile)
    context = service._profile_context(request.merchant_proof_identity, MERCHANT)
    identification = decrypt_document(profile["identification_envelope"], context)
    assert b"PRIVATE-987" in identification
    assert store.get_profile_mapping(11155111, GATEWAY, MERCHANT)[4] == result.cid


def test_profile_upload_requires_authenticated_merchant(upload_service):
    service, _, ipfs = upload_service
    request = MerchantProfileUploadRequest.model_validate({
        "merchant_proof_identity": {
            "chain_id": 11155111,
            "gateway_address": GATEWAY,
            "invoice_id": "42",
        },
        "public_fields": {"merchant_address": MERCHANT, "refund_policy": "Returns within 14 days"},
        "identification_info": {"details": {"registry_id": "PRIVATE-987"}},
    })

    with pytest.raises(PermissionError):
        service.upload_profile(request, wallet_session("0x3333333333333333333333333333333333333333"))
    assert ipfs.pin_count == 0

def test_private_invoice_checks_verified_payer_before_fetch(upload_service, monkeypatch):
    import json

    service, store, ipfs = upload_service
    request = invoice_request()
    cid = service.upload_invoice(request, wallet_session()).cid
    payer = "0x3333333333333333333333333333333333333333"
    monkeypatch.setattr(store, "get_verified_payment_customer", lambda *key: payer, raising=False)
    fetch = ipfs.fetch_json
    fetched = []

    def track_fetch(cid):
        fetched.append(cid)
        return fetch(cid)

    monkeypatch.setattr(ipfs, "fetch_json", track_fetch)
    reader = DocumentReadService(store, ipfs)
    stranger = wallet_session("0x4444444444444444444444444444444444444444")

    with pytest.raises(PermissionError):
        reader.invoice(request.identity, MERCHANT, stranger)
    assert fetched == []
    assert reader.invoice(request.identity, MERCHANT, wallet_session(payer)) == request
    assert fetched == [cid]
    assert "Private item" not in json.dumps(ipfs.objects[cid])


def test_document_invoice_route_exposes_only_public_data_by_default(upload_service, monkeypatch):
    from app import document_api, main

    uploads, store, ipfs = upload_service
    invoice = invoice_request()
    uploads.upload_invoice(invoice, wallet_session())
    wallet = GATEWAY
    monkeypatch.setattr(store, "get_verified_payment_customer", lambda *key: None, raising=False)
    monkeypatch.setattr(document_api, "current_wallet_session", lambda request: wallet_session(wallet))
    monkeypatch.setattr(document_api, "document_read_service", lambda: DocumentReadService(store, ipfs))
    monkeypatch.setitem(main.app.dependency_overrides, main.invoice_reader, FakeInvoiceReader)
    client = TestClient(main.app)
    url = f"/v1/documents/invoices/11155111/{GATEWAY}/42"

    public = client.get(url)
    assert public.status_code == 200
    assert public.json()["private_document"] is None
    assert client.get(url, params={"include_private": True}).status_code == 403

    wallet = MERCHANT
    private = client.get(url, params={"include_private": True})
    assert private.status_code == 200
    assert private.headers["Cache-Control"] == "private, no-store"
    assert private.json()["private_document"]["order_id"] == "ORDER-42"


def test_receipt_retries_after_ipfs_failure_and_reuses_committed_ack(upload_service, monkeypatch):
    service, store, ipfs = upload_service
    invoice = invoice_request()
    service.upload_invoice(invoice, wallet_session())
    payer = "0x3333333333333333333333333333333333333333"
    tx_hash = "0x" + "ab" * 32
    monkeypatch.setattr(store, "lock_receipt", lambda *key: nullcontext(), raising=False)
    monkeypatch.setattr(store, "get_receipt_payment", lambda *key: None, raising=False)
    receipts = ReceiptService(store, ipfs)
    assert receipts.lookup(invoice.identity) is None
    with pytest.raises(ReceiptSourceUnavailable):
        receipts.complete(invoice.identity)

    payment = (
        tx_hash, {"merchant": MERCHANT, "customer": payer, "paid_at": "2026-12-09T01:00:00Z"},
        Decimal("10.00"), Decimal("1.00"), Decimal("9.00"),
    )
    monkeypatch.setattr(store, "get_receipt_payment", lambda *key: payment)
    pin = ipfs.pin_json

    def unavailable(_):
        raise IPFSUnavailable("demo outage")

    monkeypatch.setattr(ipfs, "pin_json", unavailable)
    with pytest.raises(IPFSUnavailable):
        receipts.complete(invoice.identity)
    assert receipts.lookup(invoice.identity) is None

    monkeypatch.setattr(ipfs, "pin_json", pin)
    completion = receipts.complete(invoice.identity)
    assert receipts.lookup(invoice.identity) == completion
    assert ReceiptService(store, ipfs).complete(invoice.identity) == completion
    assert ipfs.pin_count == 2
    assert tx_hash not in str(ipfs.objects[completion.cid])

    monkeypatch.setattr(store, "get_verified_payment_customer", lambda *key: payer, raising=False)
    reader = DocumentReadService(store, ipfs)
    assert reader.receipt(invoice.identity, MERCHANT, wallet_session(payer)).startswith(b"%PDF-")
    with pytest.raises(PermissionError):
        reader.receipt(invoice.identity, MERCHANT, wallet_session(GATEWAY))
