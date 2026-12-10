"""Durable EPIC-04 document CID mappings.

This module stores references and ownership metadata only. Callers must perform
authentication, resource authorization, encryption, and IPFS I/O separately.
"""

from dataclasses import dataclass
from contextlib import contextmanager
import json
from pathlib import Path
import re
from typing import Literal, Mapping

import psycopg
from psycopg.types.json import Jsonb

from .document_contracts import DocumentMetadata


DocumentType = Literal["invoice", "receipt", "merchant_profile"]
MIGRATIONS = Path(__file__).resolve().parents[1] / "migrations"


class InvalidDocumentMapping(ValueError):
    """The mapping does not match the agreed resource identity rules."""


class DocumentMappingConflict(Exception):
    """A durable identity already points to different document data."""


@dataclass(frozen=True)
class DocumentCIDMapping:
    document_type: DocumentType
    chain_id: int
    gateway_address: str
    merchant_address: str
    cid: str
    invoice_id: str | None = None
    customer_address: str | None = None
    source_tx_hash: str | None = None
    metadata: Mapping[str, object] | None = None

    def __post_init__(self):
        if self.document_type not in {"invoice", "receipt", "merchant_profile"}:
            raise InvalidDocumentMapping("Unsupported document type.")
        if type(self.chain_id) is not int or self.chain_id <= 0:
            raise InvalidDocumentMapping("A positive chain ID is required.")
        for field_name in ("gateway_address", "merchant_address"):
            address = getattr(self, field_name)
            if not isinstance(address, str) or len(address) != 42 or not address.startswith("0x"):
                raise InvalidDocumentMapping(f"A valid {field_name.replace('_', ' ')} is required.")
            try:
                int(address[2:], 16)
            except ValueError as error:
                raise InvalidDocumentMapping(
                    f"A valid {field_name.replace('_', ' ')} is required."
                ) from error
            object.__setattr__(self, field_name, address.lower())
        if not isinstance(self.cid, str) or not self.cid.strip():
            raise InvalidDocumentMapping("A non-empty CID is required.")
        if self.document_type == "merchant_profile":
            if (
                self.invoice_id is not None
                or self.customer_address is not None
                or self.source_tx_hash is not None
            ):
                raise InvalidDocumentMapping("A Merchant Profile is keyed by Merchant identity.")
        else:
            if not isinstance(self.invoice_id, str) or not self.invoice_id.strip():
                raise InvalidDocumentMapping("Invoice and Receipt mappings require an invoice ID.")
            if self.document_type == "invoice" and self.customer_address is not None:
                raise InvalidDocumentMapping("Only a Receipt mapping may have a Customer owner.")
            if self.document_type == "invoice" and self.source_tx_hash is not None:
                raise InvalidDocumentMapping("An Invoice mapping has no payment transaction.")
            if self.document_type == "receipt" and self.customer_address is None:
                raise InvalidDocumentMapping("Receipt mappings require the paying Customer.")
        if self.document_type == "receipt" and not self._is_address(self.customer_address):
            raise InvalidDocumentMapping("A valid paying Customer address is required.")
        if self.document_type == "receipt":
            if not isinstance(self.source_tx_hash, str) or not re.fullmatch(
                r"0x[0-9a-fA-F]{64}", self.source_tx_hash
            ):
                raise InvalidDocumentMapping("Receipt mappings require a verified payment hash.")
            object.__setattr__(self, "source_tx_hash", self.source_tx_hash.lower())
        if self.customer_address is not None:
            object.__setattr__(self, "customer_address", self.customer_address.lower())
        if self.metadata is None:
            media_type = "application/pdf" if self.document_type == "receipt" else "application/json"
            encryption = (
                "A256GCM-v1"
                if self.document_type in {"invoice", "receipt"}
                else "mixed-public-private-v1"
            )
            metadata = DocumentMetadata(media_type=media_type, encryption=encryption)
        else:
            if not isinstance(self.metadata, Mapping):
                raise InvalidDocumentMapping("Metadata must be an object.")
            try:
                metadata = DocumentMetadata.model_validate(dict(self.metadata))
            except ValueError as error:
                raise InvalidDocumentMapping("Metadata does not match the v1 contract.") from error
        if self.document_type == "invoice" and metadata.encryption != "A256GCM-v1":
            raise InvalidDocumentMapping("Invoice JSON must be encrypted before upload.")
        if self.document_type == "invoice" and metadata.media_type != "application/json":
            raise InvalidDocumentMapping("Invoice documents must use JSON.")
        if self.document_type == "receipt" and (
            metadata.encryption != "A256GCM-v1" or metadata.media_type != "application/pdf"
        ):
            raise InvalidDocumentMapping("Receipt PDFs must be encrypted before upload.")
        if self.document_type == "merchant_profile" and (
            metadata.media_type != "application/json"
            or metadata.encryption != "mixed-public-private-v1"
        ):
            raise InvalidDocumentMapping("Merchant Profile documents require the JSON profile format.")
        object.__setattr__(self, "metadata", metadata.model_dump())

    @staticmethod
    def _is_address(address):
        if not isinstance(address, str) or len(address) != 42 or not address.startswith("0x"):
            return False
        try:
            int(address[2:], 16)
        except ValueError:
            return False
        return True


class DocumentStore:
    """Persist document CID mappings in the configured PostgreSQL database."""

    def __init__(self, database_url):
        self.database_url = database_url

    @classmethod
    def from_config(cls):
        import os

        database_url = os.getenv("PAYMENT_DATABASE_URL")
        if not database_url:
            raise ValueError("Set PAYMENT_DATABASE_URL for document storage")
        return cls(database_url)

    def initialize(self):
        """Apply the repository's idempotent PostgreSQL migrations."""
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            conn.execute(
                "SELECT pg_advisory_xact_lock(hashtext(current_schema()), hashtext('bpg_migrations'))"
            )
            for migration in sorted(MIGRATIONS.glob("*.sql")):
                conn.execute(migration.read_text(encoding="utf-8"))

    def record_mapping(self, mapping: DocumentCIDMapping) -> int:
        """Insert a mapping once, returning its ID; reject identity conflicts."""
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            inserted = conn.execute(
                """
                INSERT INTO bpg_document_cid_mappings
                    (document_type, chain_id, gateway_address, invoice_id,
                     merchant_address, customer_address, source_tx_hash, cid, metadata)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT DO NOTHING
                RETURNING mapping_id
                """,
                (
                    mapping.document_type,
                    mapping.chain_id,
                    mapping.gateway_address,
                    mapping.invoice_id,
                    mapping.merchant_address,
                    mapping.customer_address,
                    mapping.source_tx_hash,
                    mapping.cid,
                    Jsonb(dict(mapping.metadata or {})),
                ),
            ).fetchone()
            if inserted:
                return inserted[0]

            existing = self._find_identity(conn, mapping)
            expected = (
                mapping.merchant_address,
                mapping.customer_address,
                mapping.source_tx_hash,
                mapping.cid,
            )
            if existing is None or tuple(existing[1:]) != expected:
                raise DocumentMappingConflict(
                    "The document identity already has a different CID or owner mapping."
                )
            return existing[0]

    @staticmethod
    def _find_identity(conn, mapping):
        if mapping.document_type == "merchant_profile":
            return conn.execute(
                """
                SELECT mapping_id, merchant_address, customer_address, source_tx_hash, cid
                FROM bpg_document_cid_mappings
                WHERE document_type = 'merchant_profile'
                  AND chain_id = %s AND gateway_address = %s
                  AND merchant_address = %s
                FOR UPDATE
                """,
                (mapping.chain_id, mapping.gateway_address, mapping.merchant_address),
            ).fetchone()
        return conn.execute(
            """
            SELECT mapping_id, merchant_address, customer_address, source_tx_hash, cid
            FROM bpg_document_cid_mappings
            WHERE document_type = %s AND chain_id = %s
              AND gateway_address = %s AND invoice_id = %s
            FOR UPDATE
            """,
            (
                mapping.document_type,
                mapping.chain_id,
                mapping.gateway_address,
                mapping.invoice_id,
            ),
        ).fetchone()

    def get_invoice_mapping(self, chain_id, gateway_address, invoice_id, document_type):
        if document_type not in {"invoice", "receipt"}:
            raise InvalidDocumentMapping("Use get_profile_mapping for Merchant Profiles.")
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            row = conn.execute(
                """
                SELECT mapping_id, merchant_address, customer_address, source_tx_hash,
                       cid, metadata, created_at
                FROM bpg_document_cid_mappings
                WHERE document_type = %s AND chain_id = %s
                  AND gateway_address = %s AND invoice_id = %s
                """,
                (document_type, chain_id, gateway_address.lower(), invoice_id),
            ).fetchone()
        return row

    def get_profile_mapping(self, chain_id, gateway_address, merchant_address):
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            row = conn.execute(
                """
                SELECT mapping_id, merchant_address, customer_address, source_tx_hash,
                       cid, metadata, created_at
                FROM bpg_document_cid_mappings
                WHERE document_type = 'merchant_profile' AND chain_id = %s
                  AND gateway_address = %s AND merchant_address = %s
                """,
                (chain_id, gateway_address.lower(), merchant_address.lower()),
            ).fetchone()
        return row

    def get_verified_payment_customer(self, chain_id, gateway_address, invoice_id):
        """Return the payer only when verified event history recorded its wallet."""
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            row = conn.execute(
                """
                SELECT lower(historical_payment->>'customer')
                FROM bpg_verified_payments
                WHERE chain_id = %s AND gateway_address = %s AND invoice_id = %s
                  AND historical_payment ? 'customer'
                """,
                (chain_id, gateway_address.lower(), invoice_id),
            ).fetchone()
        customer = row[0] if row else None
        if not DocumentCIDMapping._is_address(customer):
            return None
        return customer

    @contextmanager
    def lock_receipt(self, chain_id, gateway_address, invoice_id):
        key = json.dumps([chain_id, gateway_address, invoice_id], separators=(",", ":"))
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            conn.execute(
                "SELECT pg_advisory_xact_lock(hashtext(current_schema() || ':receipt'), hashtext(%s))",
                (key,),
            )
            yield

    def get_receipt_payment(self, chain_id, gateway_address, invoice_id):
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            return conn.execute(
                """
                SELECT tx_hash, historical_payment, original_amount, discount_amount, paid_amount
                FROM bpg_verified_payments
                WHERE (chain_id, gateway_address, invoice_id) = (%s, %s, %s)
                  AND payment_decimals = 2
                """,
                (chain_id, gateway_address, invoice_id),
            ).fetchone()

    def get_customer_history(self, chain_id, gateway_address, wallet_address):
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            return conn.execute(
                """
                SELECT p.invoice_id, p.historical_payment->>'merchant',
                       i.mapping_id IS NOT NULL, r.mapping_id IS NOT NULL
                FROM bpg_verified_payments AS p
                LEFT JOIN bpg_document_cid_mappings AS i
                    ON (i.chain_id, i.gateway_address, i.invoice_id) =
                       (p.chain_id, p.gateway_address, p.invoice_id) AND i.document_type = 'invoice'
                LEFT JOIN bpg_document_cid_mappings AS r
                    ON (r.chain_id, r.gateway_address, r.invoice_id) =
                       (p.chain_id, p.gateway_address, p.invoice_id) AND r.document_type = 'receipt'
                WHERE p.chain_id = %s AND p.gateway_address = %s
                  AND lower(p.historical_payment->>'customer') = %s
                  AND p.payment_decimals = 2
                ORDER BY p.block_number DESC, p.log_index DESC
                """,
                (chain_id, gateway_address.lower(), wallet_address.lower()),
            ).fetchall()

    def pending_receipt_identities(self):
        """Use durable verified payments as the retry queue when the Invoice snapshot is ready."""
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            return conn.execute(
                """
                SELECT p.chain_id, p.gateway_address, p.invoice_id
                FROM bpg_verified_payments AS p
                JOIN bpg_document_cid_mappings AS i USING (chain_id, gateway_address, invoice_id)
                WHERE i.document_type = 'invoice' AND p.payment_decimals = 2
                  AND p.historical_payment ?& ARRAY['merchant', 'customer', 'paid_at']
                  AND NOT EXISTS (
                      SELECT 1 FROM bpg_document_cid_mappings AS r
                      WHERE r.document_type = 'receipt'
                        AND (r.chain_id, r.gateway_address, r.invoice_id) =
                            (p.chain_id, p.gateway_address, p.invoice_id)
                  )
                ORDER BY p.recorded_at, p.chain_id, p.gateway_address, p.invoice_id
                """
            ).fetchall()
