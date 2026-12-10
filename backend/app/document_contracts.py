"""Version 1 wire models for the EPIC-04 Document API."""

from datetime import datetime
from decimal import Decimal, InvalidOperation
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from .services.invoice_draft import DraftLineItem, InvoiceDraft

Address = Annotated[str, Field(pattern=r"^0x[0-9a-fA-F]{40}$")]
TransactionHash = Annotated[str, Field(pattern=r"^0x[0-9a-fA-F]{64}$")]
MyUSDAmount = Annotated[str, Field(pattern=r"^(0|[1-9][0-9]*)\.[0-9]{2}$")]


class WireModel(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class InvoiceIdentity(WireModel):
    chain_id: Annotated[int, Field(gt=0)]
    gateway_address: Address
    invoice_id: Annotated[str, Field(min_length=1)]

    @field_validator("gateway_address")
    @classmethod
    def normalize_gateway(cls, value):
        return value.lower()


class InvoiceItem(WireModel):
    name: Annotated[str, Field(min_length=1)]
    quantity: Annotated[str, Field(pattern=r"^(0|[1-9][0-9]*)(\.[0-9]+)?$")]
    unit_price_myusd: MyUSDAmount

    @field_validator("quantity")
    @classmethod
    def positive_quantity(cls, value):
        try:
            amount = Decimal(value)
        except InvalidOperation as error:
            raise ValueError("quantity must be a decimal string") from error
        if not amount.is_finite() or amount <= 0:
            raise ValueError("quantity must be positive and finite")
        return value


class InvoiceSnapshot(WireModel):
    order_id: Annotated[str, Field(min_length=1)]
    items: Annotated[list[InvoiceItem], Field(min_length=1)]
    total_myusd: MyUSDAmount
    r_snapshot_vnd_per_myusd: Annotated[str, Field(pattern=r"^(0|[1-9][0-9]*)(\.[0-9]+)?$")]

    @field_validator("total_myusd", "r_snapshot_vnd_per_myusd")
    @classmethod
    def positive_decimal(cls, value):
        if Decimal(value) <= 0:
            raise ValueError("value must be positive")
        return value

    @model_validator(mode="after")
    def item_total_matches_invoice(self):
        draft = InvoiceDraft(self.order_id, tuple(
            DraftLineItem(item.name, item.quantity, item.unit_price_myusd) for item in self.items
        ))
        draft.capture_snapshot(self.total_myusd)
        return self


class InvoiceDocument(InvoiceSnapshot):
    schema_version: Literal[1] = 1
    identity: InvoiceIdentity
    merchant_address: Address

    @field_validator("merchant_address")
    @classmethod
    def normalize_merchant(cls, value):
        return value.lower()


class MerchantProfilePublicFields(WireModel):
    merchant_address: Address
    refund_policy: Annotated[str, Field(min_length=1)]

    @field_validator("merchant_address")
    @classmethod
    def normalize_merchant(cls, value):
        return value.lower()


class MerchantIdentificationInfo(WireModel):
    details: Annotated[dict[str, str], Field(min_length=1)]

    @model_validator(mode="after")
    def require_non_empty_details(self):
        if any(not key.strip() or not value.strip() for key, value in self.details.items()):
            raise ValueError("identification detail keys and values must be non-empty")
        return self


class EncryptionEnvelope(WireModel):
    version: Literal[1] = 1
    algorithm: Literal["A256GCM"] = "A256GCM"
    nonce: Annotated[str, Field(pattern=r"^[A-Za-z0-9_-]{16}$")]
    ciphertext: Annotated[str, Field(min_length=22)]


class MerchantProfileDocument(WireModel):
    schema_version: Literal[1] = 1
    public_fields: MerchantProfilePublicFields
    identification_envelope: EncryptionEnvelope


class MerchantProfileUploadRequest(WireModel):
    merchant_proof_identity: InvoiceIdentity
    public_fields: MerchantProfilePublicFields
    identification_info: MerchantIdentificationInfo


class ReceiptDocument(WireModel):
    schema_version: Literal[1] = 1
    identity: InvoiceIdentity
    merchant_address: Address
    customer_address: Address
    original_myusd: MyUSDAmount
    discount_myusd: MyUSDAmount
    actual_paid_myusd: MyUSDAmount
    transaction_hash: TransactionHash
    paid_at: datetime
    r_snapshot_vnd_per_myusd: Annotated[str, Field(pattern=r"^(0|[1-9][0-9]*)(\.[0-9]+)?$")]

    @field_validator("merchant_address", "customer_address")
    @classmethod
    def normalize_wallet(cls, value):
        return value.lower()

    @field_validator("transaction_hash")
    @classmethod
    def normalize_hash(cls, value):
        return value.lower()

    @field_validator("paid_at")
    @classmethod
    def require_timezone(cls, value):
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("paid_at must include a timezone")
        return value

    @model_validator(mode="after")
    def amounts_reconcile(self):
        original, discount, paid = (
            int(amount.replace(".", ""))
            for amount in (self.original_myusd, self.discount_myusd, self.actual_paid_myusd)
        )
        if original - discount != paid:
            raise ValueError("original minus discount must equal actual paid")
        if paid <= 0 or Decimal(self.r_snapshot_vnd_per_myusd) <= 0:
            raise ValueError("payment and R snapshot values must be positive")
        return self


class UploadDocumentResponse(WireModel):
    document_type: Literal["invoice", "receipt", "merchant_profile"]
    identity: InvoiceIdentity | None = None
    merchant_address: Address | None = None
    cid: Annotated[str, Field(min_length=1)]

    @model_validator(mode="after")
    def response_identity_matches_type(self):
        if self.document_type == "merchant_profile":
            if self.identity is not None or self.merchant_address is None:
                raise ValueError("Merchant Profile response requires only merchant_address identity")
        elif self.identity is None or self.merchant_address is not None:
            raise ValueError("Invoice and Receipt response requires invoice identity")
        return self


class InvoiceCheckoutView(WireModel):
    identity: InvoiceIdentity
    merchant_address: Address
    original_myusd: MyUSDAmount
    status: Literal["Unpaid", "Paid", "Withdrawn"]

    @field_validator("merchant_address")
    @classmethod
    def normalize_merchant(cls, value):
        return value.lower()


class InvoiceReadResponse(WireModel):
    public: InvoiceCheckoutView
    private_document: InvoiceDocument | None = None


class MerchantProfileReadResponse(WireModel):
    public_fields: MerchantProfilePublicFields
    identification_info: MerchantIdentificationInfo | None = None


class DocumentMetadata(WireModel):
    schema_version: Literal[1] = 1
    media_type: Literal["application/json", "application/pdf"]
    encryption: Literal["A256GCM-v1", "mixed-public-private-v1"]

    @model_validator(mode="after")
    def encryption_matches_resource(self):
        if self.media_type == "application/pdf" and self.encryption != "A256GCM-v1":
            raise ValueError("Receipt PDFs must be encrypted with AES-256-GCM")
        return self


class DocumentErrorBody(WireModel):
    code: Annotated[str, Field(pattern=r"^[a-z][a-z0-9_]*$")]
    message: Annotated[str, Field(min_length=1)]
    request_id: UUID


class DocumentErrorResponse(WireModel):
    error: DocumentErrorBody


class DocumentHistoryItem(WireModel):
    identity: InvoiceIdentity
    merchant_address: Address
    document_types: list[Literal["invoice", "receipt", "merchant_profile"]]
    receipt_available: bool


class WalletChallengeRequest(WireModel):
    wallet_address: Address

    @field_validator("wallet_address")
    @classmethod
    def normalize_wallet(cls, value):
        return value.lower()


class WalletChallengeResponse(WireModel):
    message: Annotated[str, Field(min_length=1)]
    expires_at: datetime


class WalletVerifyRequest(WireModel):
    message: Annotated[str, Field(min_length=1, max_length=4096)]
    signature: Annotated[str, Field(pattern=r"^0x[0-9a-fA-F]{130}$")]


class WalletSessionResponse(WireModel):
    wallet_address: Address
    expires_at: datetime
