"""AES-256-GCM envelope used for private EPIC-04 document payloads."""

import json
import os
import re
from base64 import urlsafe_b64decode, urlsafe_b64encode
from typing import Mapping

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from .document_contracts import EncryptionEnvelope


class DocumentEncryptionError(RuntimeError):
    """Configuration, envelope, or authentication failure without secret data."""


def _key_from_config() -> bytes:
    value = os.getenv("DOCUMENT_ENCRYPTION_KEY_HEX", "")
    if not re.fullmatch(r"[0-9a-fA-F]{64}", value):
        raise DocumentEncryptionError(
            "DOCUMENT_ENCRYPTION_KEY_HEX must contain exactly 32 bytes as 64 hex characters."
        )
    return bytes.fromhex(value)


def _aad(context: Mapping[str, object]) -> bytes:
    required = {"document_type", "chain_id", "gateway_address"}
    if not required.issubset(context):
        raise DocumentEncryptionError("Document encryption context is incomplete.")
    if context["document_type"] not in {"invoice", "receipt", "merchant_profile"}:
        raise DocumentEncryptionError("Document encryption type is invalid.")
    if type(context["chain_id"]) is not int or context["chain_id"] <= 0:
        raise DocumentEncryptionError("Document encryption chain identity is invalid.")
    gateway = str(context["gateway_address"])
    if not re.fullmatch(r"0x[0-9a-fA-F]{40}", gateway):
        raise DocumentEncryptionError("Document encryption Gateway identity is invalid.")
    identity_key = "merchant_address" if context["document_type"] == "merchant_profile" else "invoice_id"
    if identity_key not in context:
        raise DocumentEncryptionError("Document encryption identity is incomplete.")
    identity_value = context[identity_key]
    if identity_key == "merchant_address":
        if not isinstance(identity_value, str) or not re.fullmatch(r"0x[0-9a-fA-F]{40}", identity_value):
            raise DocumentEncryptionError("Document encryption Merchant identity is invalid.")
        identity_value = identity_value.lower()
    elif not isinstance(identity_value, str) or not identity_value.strip():
        raise DocumentEncryptionError("Document encryption invoice identity is invalid.")
    canonical = {
        "version": 1,
        "document_type": context["document_type"],
        "chain_id": context["chain_id"],
        "gateway_address": gateway.lower(),
        identity_key: identity_value,
    }
    return json.dumps(canonical, sort_keys=True, separators=(",", ":")).encode("utf-8")


def _encode(value: bytes) -> str:
    return urlsafe_b64encode(value).decode("ascii").rstrip("=")


def _decode(value: str) -> bytes:
    if not re.fullmatch(r"[A-Za-z0-9_-]+", value):
        raise DocumentEncryptionError("The encryption envelope is malformed.")
    try:
        return urlsafe_b64decode(value + "=" * (-len(value) % 4))
    except (ValueError, TypeError) as error:
        raise DocumentEncryptionError("The encryption envelope is malformed.") from error


def encrypt_document(plaintext: bytes, context: Mapping[str, object]) -> EncryptionEnvelope:
    if not isinstance(plaintext, bytes):
        raise TypeError("plaintext must be bytes")
    key = _key_from_config()
    nonce = os.urandom(12)
    ciphertext = AESGCM(key).encrypt(nonce, plaintext, _aad(context))
    return EncryptionEnvelope(
        nonce=_encode(nonce),
        ciphertext=_encode(ciphertext),
    )


def decrypt_document(
    envelope: EncryptionEnvelope | Mapping[str, object], context: Mapping[str, object]
) -> bytes:
    try:
        parsed = (
            envelope
            if isinstance(envelope, EncryptionEnvelope)
            else EncryptionEnvelope.model_validate(envelope)
        )
        nonce = _decode(parsed.nonce)
        ciphertext = _decode(parsed.ciphertext)
        if len(nonce) != 12 or len(ciphertext) < 16:
            raise DocumentEncryptionError("The encryption envelope is malformed.")
        return AESGCM(_key_from_config()).decrypt(nonce, ciphertext, _aad(context))
    except InvalidTag as error:
        raise DocumentEncryptionError("Document authentication failed.") from error
    except (ValueError, TypeError) as error:
        if isinstance(error, DocumentEncryptionError):
            raise
        raise DocumentEncryptionError("The encryption envelope is malformed.") from error
