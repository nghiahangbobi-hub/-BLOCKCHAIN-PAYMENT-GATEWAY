"""Owner-checked Invoice and Merchant Profile upload workflows."""

import json

import psycopg

from .document_auth import WalletSession, require_private_document_access
from .document_contracts import (
    InvoiceDocument,
    MerchantProfileDocument,
    MerchantProfileUploadRequest,
    UploadDocumentResponse,
)
from .document_crypto import DocumentEncryptionError, decrypt_document, encrypt_document
from .document_ipfs import IPFSUnavailable, PinataJSONClient, canonical_json
from .document_store import (
    DocumentCIDMapping,
    DocumentMappingConflict,
    DocumentStore,
    InvalidDocumentMapping,
)
from .money import myusd_amount


class DocumentConflict(Exception):
    pass


class DocumentUploadConfigurationError(Exception):
    pass


class DocumentUploadService:
    def __init__(self, store: DocumentStore, ipfs: PinataJSONClient, invoice_reader):
        self.store = store
        self.ipfs = ipfs
        self.invoice_reader = invoice_reader

    def _verified_invoice(self, identity, wallet_address):
        from .gateway import PaymentConfigurationError
        from .invoice_read import InvalidInvoiceData, InvalidInvoiceId, InvoiceNotFound
        from requests.exceptions import RequestException, Timeout
        from web3.exceptions import Web3Exception

        reader = self.invoice_reader
        if identity.chain_id != reader.chain_id:
            raise PermissionError("The invoice does not belong to the configured chain.")
        gateway = reader.getter.address
        if identity.gateway_address.lower() != gateway.lower():
            raise PermissionError("The invoice does not belong to the configured Gateway.")
        try:
            verified = reader.read(identity.invoice_id)
        except (InvalidInvoiceId, InvoiceNotFound, InvalidInvoiceData) as error:
            raise ValueError("Invoice identity could not be verified.") from error
        except Timeout as error:
            raise TimeoutError("Blockchain invoice lookup timed out.") from error
        except (PaymentConfigurationError, RequestException, Web3Exception) as error:
            raise DocumentUploadConfigurationError(
                "Blockchain invoice lookup is unavailable."
            ) from error
        if (
            int(verified["chain_id"]) != identity.chain_id
            or verified["gateway_address"].lower() != identity.gateway_address.lower()
            or str(verified["invoice_id"]) != identity.invoice_id
        ):
            raise ValueError("Invoice identity does not match the verified chain data.")
        if verified["merchant"].lower() != wallet_address.lower():
            raise PermissionError("Only the Merchant who owns this invoice may upload it.")
        return verified

    @staticmethod
    def _invoice_context(identity):
        return {
            "document_type": "invoice",
            "chain_id": identity.chain_id,
            "gateway_address": identity.gateway_address,
            "invoice_id": identity.invoice_id,
        }

    @staticmethod
    def _profile_context(identity, merchant_address):
        return {
            "document_type": "merchant_profile",
            "chain_id": identity.chain_id,
            "gateway_address": identity.gateway_address,
            "merchant_address": merchant_address,
        }

    def _same_invoice(self, cid, requested, context):
        envelope = self.ipfs.fetch_json(cid)
        stored = decrypt_document(envelope, context)
        return canonical_json(json.loads(stored)) == canonical_json(requested.model_dump(mode="json"))

    def _same_profile(self, cid, request, context):
        stored = MerchantProfileDocument.model_validate(self.ipfs.fetch_json(cid))
        if stored.public_fields != request.public_fields:
            return False
        identification = decrypt_document(stored.identification_envelope, context)
        return canonical_json(json.loads(identification)) == canonical_json(
            request.identification_info.model_dump(mode="json")
        )

    def _existing_invoice_response(self, existing, request, context):
        if existing is None:
            return None
        if not self._same_invoice(existing[4], request, context):
            raise DocumentConflict("This invoice identity already has different document data.")
        return UploadDocumentResponse(
            document_type="invoice", identity=request.identity, cid=existing[4]
        )

    def _existing_profile_response(self, existing, request, context):
        if existing is None:
            return None
        if not self._same_profile(existing[4], request, context):
            raise DocumentConflict("This Merchant identity already has different profile data.")
        return UploadDocumentResponse(
            document_type="merchant_profile",
            merchant_address=request.public_fields.merchant_address,
            cid=existing[4],
        )

    def upload_invoice(self, request: InvoiceDocument, session: WalletSession):
        verified = self._verified_invoice(request.identity, session.wallet_address)
        require_private_document_access(
            session,
            document_type="invoice",
            merchant_address=verified["merchant"],
        )
        if request.merchant_address.lower() != verified["merchant"].lower():
            raise ValueError("Invoice Merchant does not match the chain.")
        if request.total_myusd != myusd_amount(int(verified["amount_base_units"])):
            raise ValueError("Invoice total does not match the on-chain amount.")
        if "order_id" in verified and request.order_id != verified["order_id"]:
            raise ValueError("Invoice Order ID does not match the chain.")

        context = self._invoice_context(request.identity)
        existing = self.store.get_invoice_mapping(
            request.identity.chain_id,
            request.identity.gateway_address,
            request.identity.invoice_id,
            "invoice",
        )
        prior = self._existing_invoice_response(existing, request, context)
        if prior:
            return prior

        plaintext = canonical_json(request.model_dump(mode="json"))
        envelope = encrypt_document(plaintext, context).model_dump(mode="json")
        cid = self.ipfs.pin_json(envelope)
        mapping = DocumentCIDMapping(
            document_type="invoice",
            chain_id=request.identity.chain_id,
            gateway_address=request.identity.gateway_address,
            invoice_id=request.identity.invoice_id,
            merchant_address=session.wallet_address,
            cid=cid,
        )
        return self._record_invoice(mapping, request, context)

    def _record_invoice(self, mapping, request, context):
        try:
            self.store.record_mapping(mapping)
            cid = mapping.cid
        except DocumentMappingConflict:
            existing = self.store.get_invoice_mapping(
                mapping.chain_id, mapping.gateway_address, mapping.invoice_id, "invoice"
            )
            response = self._existing_invoice_response(existing, request, context)
            if response is None:
                raise DocumentConflict("Invoice CID mapping conflicts with another upload.")
            return response
        return UploadDocumentResponse(
            document_type="invoice", identity=request.identity, cid=cid
        )

    def upload_profile(
        self,
        request: MerchantProfileUploadRequest,
        session: WalletSession,
    ):
        require_private_document_access(
            session,
            document_type="merchant_profile",
            merchant_address=request.public_fields.merchant_address,
        )
        if request.public_fields.merchant_address.lower() != session.wallet_address.lower():
            raise PermissionError("Only the authenticated Merchant may upload this Profile.")
        # A verified on-chain invoice is the available proof that this wallet acts as Merchant.
        proof = self._verified_invoice(
            request.merchant_proof_identity, session.wallet_address
        )
        identity = request.merchant_proof_identity
        context = self._profile_context(identity, session.wallet_address)
        existing = self.store.get_profile_mapping(
            identity.chain_id, identity.gateway_address, session.wallet_address
        )
        prior = self._existing_profile_response(existing, request, context)
        if prior:
            return prior

        identification_envelope = encrypt_document(
            canonical_json(request.identification_info.model_dump(mode="json")), context
        )
        profile = MerchantProfileDocument(
            public_fields=request.public_fields,
            identification_envelope=identification_envelope,
        )
        cid = self.ipfs.pin_json(profile.model_dump(mode="json"))
        mapping = DocumentCIDMapping(
            document_type="merchant_profile",
            chain_id=int(proof["chain_id"]),
            gateway_address=proof["gateway_address"],
            merchant_address=session.wallet_address,
            cid=cid,
        )
        try:
            self.store.record_mapping(mapping)
        except DocumentMappingConflict:
            existing = self.store.get_profile_mapping(
                mapping.chain_id, mapping.gateway_address, mapping.merchant_address
            )
            response = self._existing_profile_response(existing, request, context)
            if response is None:
                raise DocumentConflict("Merchant Profile CID mapping conflicts with another upload.")
            return response
        return UploadDocumentResponse(
            document_type="merchant_profile",
            merchant_address=session.wallet_address,
            cid=cid,
        )


def map_upload_error(error):
    """Translate typed upload failures into safe status/code pairs."""
    if isinstance(error, PermissionError):
        return 403, "resource_forbidden"
    if isinstance(error, DocumentConflict):
        return 409, "document_mapping_conflict"
    if isinstance(error, (ValueError, InvalidDocumentMapping)):
        return 422, "invalid_document"
    from .document_ipfs import IPFSTimeout
    if isinstance(error, (TimeoutError, IPFSTimeout)):
        return 504, "upstream_timeout"
    if isinstance(error, (DocumentUploadConfigurationError, DocumentEncryptionError, IPFSUnavailable, psycopg.Error)):
        return 503, "document_dependency_unavailable"
    return 503, "document_upload_failed"
