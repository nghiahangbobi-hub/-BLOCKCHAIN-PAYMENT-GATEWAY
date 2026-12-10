"""Read document content after checking the wallet's relationship to the resource."""

from .document_auth import require_private_document_access
from .document_contracts import InvoiceDocument, MerchantIdentificationInfo, MerchantProfileDocument
from .document_crypto import DocumentEncryptionError, decrypt_document


class DocumentNotFound(LookupError):
    pass


class DocumentReadService:
    def __init__(self, store, ipfs):
        self.store = store
        self.ipfs = ipfs

    def _invoice_mapping(self, identity, merchant, session, document_type):
        key = (identity.chain_id, identity.gateway_address, identity.invoice_id)
        payer = None
        if session.wallet_address.lower() != merchant.lower():
            payer = self.store.get_verified_payment_customer(*key)
        require_private_document_access(
            session, document_type=document_type, merchant_address=merchant,
            verified_customer_address=payer,
        )
        mapping = self.store.get_invoice_mapping(*key, document_type)
        if mapping is None:
            raise DocumentNotFound(document_type)
        if mapping[1] != merchant.lower():
            raise DocumentEncryptionError("Document owner does not match the verified invoice.")
        return mapping

    def invoice(self, identity, merchant, session):
        mapping = self._invoice_mapping(identity, merchant, session, "invoice")
        document = load_invoice_document(self.ipfs, mapping[4], identity)
        if document.merchant_address != merchant.lower():
            raise DocumentEncryptionError("Document owner does not match the verified invoice.")
        return document

    def receipt(self, identity, merchant, session):
        mapping = self._invoice_mapping(identity, merchant, session, "receipt")
        context = {"document_type": "receipt", **identity.model_dump()}
        pdf = decrypt_document(self.ipfs.fetch_json(mapping[4]), context)
        if not pdf.startswith(b"%PDF-"):
            raise DocumentEncryptionError("The stored Receipt is not a PDF.")
        return pdf

    def profile(self, chain_id, gateway_address, merchant_address, session=None):
        merchant = merchant_address.lower()
        if session is not None:
            require_private_document_access(
                session, document_type="merchant_profile", merchant_address=merchant,
            )
        mapping = self.store.get_profile_mapping(chain_id, gateway_address, merchant)
        if mapping is None:
            raise DocumentNotFound("merchant_profile")
        profile = MerchantProfileDocument.model_validate(self.ipfs.fetch_json(mapping[4]))
        if profile.public_fields.merchant_address != merchant:
            raise DocumentEncryptionError("Document owner does not match the Profile identity.")
        private = None
        if session is not None:
            context = {
                "document_type": "merchant_profile", "chain_id": chain_id,
                "gateway_address": gateway_address, "merchant_address": merchant,
            }
            private = MerchantIdentificationInfo.model_validate_json(
                decrypt_document(profile.identification_envelope, context)
            )
        return profile.public_fields, private


def load_invoice_document(ipfs, cid, identity):
    context = {"document_type": "invoice", **identity.model_dump()}
    invoice = InvoiceDocument.model_validate_json(decrypt_document(ipfs.fetch_json(cid), context))
    if invoice.identity != identity:
        raise DocumentEncryptionError("Document identity does not match the verified invoice.")
    return invoice
