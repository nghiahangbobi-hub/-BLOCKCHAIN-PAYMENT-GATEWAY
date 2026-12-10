"""SIWE wallet authentication and opaque, revocable document sessions."""

from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
import hashlib
import os
import re
import secrets
from urllib.parse import urlsplit

import psycopg
from eth_account import Account
from eth_account.messages import encode_defunct
from web3 import Web3


class AuthenticationError(ValueError):
    """Invalid, expired, replayed, or incorrectly configured authentication."""


@dataclass(frozen=True)
class AuthConfig:
    domain: str
    uri: str
    chain_id: int
    nonce_ttl_seconds: int
    session_ttl_seconds: int
    cookie_secure: bool

    @classmethod
    def from_env(cls):
        try:
            domain = os.environ["AUTH_DOMAIN"]
            uri = os.environ["AUTH_URI"]
            chain_id = int(os.environ["AUTH_CHAIN_ID"])
            nonce_ttl = int(os.environ["SIWE_NONCE_TTL_SECONDS"])
            session_ttl = int(os.environ["AUTH_SESSION_TTL_SECONDS"])
            secure_raw = os.environ["AUTH_COOKIE_SECURE"].lower()
        except (KeyError, ValueError) as error:
            raise AuthenticationError("Wallet authentication is not configured.") from error
        try:
            parsed_uri = urlsplit(uri)
            valid_origin = (
                parsed_uri.scheme in {"http", "https"}
                and bool(parsed_uri.hostname)
                and parsed_uri.netloc.lower() == domain.lower()
            )
        except ValueError:
            valid_origin = False
        if (
            not domain or not valid_origin or chain_id <= 0 or nonce_ttl <= 0
            or session_ttl <= 0 or secure_raw not in {"true", "false"}
        ):
            raise AuthenticationError("Wallet authentication is not configured.")
        return cls(domain, uri, chain_id, nonce_ttl, session_ttl, secure_raw == "true")


class DocumentAuthStore:
    def __init__(self, database_url):
        self.database_url = database_url

    @classmethod
    def from_config(cls):
        dsn = os.getenv("PAYMENT_DATABASE_URL")
        if not dsn:
            raise AuthenticationError("Wallet authentication storage is not configured.")
        return cls(dsn)

    @staticmethod
    def _hash(value):
        return hashlib.sha256(value.encode("utf-8")).hexdigest()

    def issue_challenge(self, address, config, now=None):
        now = now or datetime.now(timezone.utc)
        address = Web3.to_checksum_address(address)
        nonce = secrets.token_hex(16)
        issued = now.replace(microsecond=0)
        expires = issued + timedelta(seconds=config.nonce_ttl_seconds)
        message = (
            f"{config.domain} wants you to sign in with your Ethereum account:\n"
            f"{address}\n\n"
            "Sign in to Blockchain Payment Gateway.\n\n"
            f"URI: {config.uri}\nVersion: 1\nChain ID: {config.chain_id}\n"
            f"Nonce: {nonce}\nIssued At: {issued.isoformat().replace('+00:00', 'Z')}\n"
            f"Expiration Time: {expires.isoformat().replace('+00:00', 'Z')}"
        )
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            conn.execute(
                "INSERT INTO bpg_siwe_challenges (nonce, wallet_address, message, expires_at) "
                "VALUES (%s, %s, %s, %s)", (nonce, address.lower(), message, expires),
            )
        return {"message": message, "expires_at": expires}

    def consume_challenge(self, nonce, address, message, now=None):
        now = now or datetime.now(timezone.utc)
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            row = conn.execute(
                "UPDATE bpg_siwe_challenges SET consumed_at = %s "
                "WHERE nonce = %s AND wallet_address = %s AND message = %s "
                "AND consumed_at IS NULL AND expires_at > %s RETURNING nonce",
                (now, nonce, address.lower(), message, now),
            ).fetchone()
        return row is not None

    def create_session(self, address, ttl_seconds, now=None, *, previous_token=None):
        now = now or datetime.now(timezone.utc)
        token = secrets.token_urlsafe(32)
        expires = now + timedelta(seconds=ttl_seconds)
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            if previous_token and len(previous_token) <= 256:
                conn.execute(
                    "UPDATE bpg_wallet_sessions SET revoked_at = %s "
                    "WHERE token_hash = %s AND revoked_at IS NULL",
                    (now, self._hash(previous_token)),
                )
            conn.execute(
                "INSERT INTO bpg_wallet_sessions (token_hash, wallet_address, expires_at) "
                "VALUES (%s, %s, %s)", (self._hash(token), address.lower(), expires),
            )
        return token, expires

    def get_session(self, token, now=None):
        if not token or len(token) > 256:
            return None
        now = now or datetime.now(timezone.utc)
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            row = conn.execute(
                "SELECT wallet_address, expires_at FROM bpg_wallet_sessions "
                "WHERE token_hash = %s AND revoked_at IS NULL AND expires_at > %s",
                (self._hash(token), now),
            ).fetchone()
        return row

    def revoke_session(self, token, now=None):
        if not token or len(token) > 256:
            return
        now = now or datetime.now(timezone.utc)
        with psycopg.connect(self.database_url, connect_timeout=5) as conn:
            conn.execute(
                "UPDATE bpg_wallet_sessions SET revoked_at = %s "
                "WHERE token_hash = %s AND revoked_at IS NULL",
                (now, self._hash(token)),
            )


def _nonce_from_message(message, config):
    """Apply the strict SIWE fields required by this application's challenge."""
    if not isinstance(message, str) or len(message) > 4096:
        raise AuthenticationError("Invalid sign-in message.")
    lines = message.splitlines()
    if len(lines) < 9 or lines[0] != f"{config.domain} wants you to sign in with your Ethereum account:":
        raise AuthenticationError("Invalid sign-in message.")
    if not re.fullmatch(r"0x[0-9a-fA-F]{40}", lines[1]):
        raise AuthenticationError("Invalid sign-in message.")
    fields = {}
    for line in lines[3:]:
        if ": " in line:
            key, value = line.split(": ", 1)
            fields[key] = value
    if (
        fields.get("URI") != config.uri
        or fields.get("Version") != "1"
        or fields.get("Chain ID") != str(config.chain_id)
        or not re.fullmatch(r"[A-Za-z0-9]{8,}", fields.get("Nonce", ""))
        or not fields.get("Issued At")
        or not fields.get("Expiration Time")
    ):
        raise AuthenticationError("Sign-in message does not match the issued challenge.")
    return fields["Nonce"], lines[1].lower()


def verify_siwe_signature(message, signature, config):
    nonce, address = _nonce_from_message(message, config)
    try:
        recovered = Account.recover_message(encode_defunct(text=message), signature=signature)
    except (TypeError, ValueError) as error:
        raise AuthenticationError("Invalid wallet signature.") from error
    if recovered.lower() != address:
        raise AuthenticationError("Wallet signature does not match the challenge address.")
    return nonce, address


@dataclass(frozen=True)
class WalletSession:
    wallet_address: str
    expires_at: datetime


def require_private_document_access(
    session,
    *,
    document_type,
    merchant_address,
    verified_customer_address=None,
):
    """Enforce owner/payer rules before any private content fetch or decrypt."""
    if session is None or not merchant_address:
        raise PermissionError("A valid wallet session and document are required.")
    wallet = session.wallet_address.lower()
    merchant = merchant_address.lower()
    if document_type == "merchant_profile":
        allowed = wallet == merchant
    elif document_type in {"invoice", "receipt"}:
        payer = (verified_customer_address or "").lower()
        allowed = wallet == merchant or bool(payer and wallet == payer)
    else:
        allowed = False
    if not allowed:
        raise PermissionError("This wallet is not authorized for the document.")
