"""Same-origin SIWE for externally owned wallets on the configured network."""

import hashlib
import os
import re
import secrets
from datetime import timezone
from urllib.parse import urlsplit

import psycopg
from eth_account import Account
from eth_account.messages import encode_defunct
from eth_keys.exceptions import BadSignature
from eth_utils import to_checksum_address
from fastapi import APIRouter, HTTPException, Request, Response
from psycopg.rows import dict_row
from pydantic import Field

from .gateway import CHAIN_ID, HARDHAT_CHAIN_ID, configured_chain_id
from .operations_api import StrictBody
from .operations_models import Principal, address


def token_hash(token):
    if isinstance(token, str) and re.fullmatch(r'[0-9a-f]{64}', token):
        return hashlib.sha256(token.encode('ascii')).hexdigest()
    return None


def format_time(value):
    return value.astimezone(timezone.utc).isoformat().replace('+00:00', 'Z')


def challenge_message(row):
    wallet = to_checksum_address(row['wallet_address'])
    origin = urlsplit(row['uri'])
    return (
        f"{origin.scheme}://{row['domain']} wants you to sign in with your Ethereum account:\n"
        f"{wallet}\n\nSign in to GameVault. This signature authorizes no transaction.\n\n"
        f"URI: {row['uri']}\nVersion: 1\nChain ID: {row['chain_id']}\nNonce: {row['nonce']}\n"
        f"Issued At: {format_time(row['issued_at'])}\nExpiration Time: {format_time(row['expires_at'])}"
    )


class ChallengeBody(StrictBody):
    wallet: str = Field(pattern=r'^0x[0-9a-fA-F]{40}$')
    chain_id: int


class VerifyBody(StrictBody):
    nonce: str = Field(pattern=r'^[0-9a-f]{64}$')
    signature: str = Field(pattern=r'^0x[0-9a-fA-F]{130}$')


class WalletAuth:
    def __init__(self, database_url, origin, chain_id=CHAIN_ID):
        parsed = urlsplit(origin)
        loopback = parsed.hostname in {'127.0.0.1', 'localhost', '::1'}
        if (not parsed.hostname or parsed.username is not None or origin != f'{parsed.scheme}://{parsed.netloc}'
                or re.search(r'[^a-z0-9.\-:\[\]]', parsed.netloc)
                or not (parsed.scheme == 'https' or (parsed.scheme == 'http' and loopback))):
            raise ValueError('SIWE_ORIGIN must be an HTTPS origin or an HTTP loopback origin')
        self.origin = origin
        self.chain_id = chain_id
        if chain_id == HARDHAT_CHAIN_ID and not loopback:
            raise ValueError('Hardhat SIWE requires a loopback UI origin')
        self.domain = parsed.netloc
        self.database_url = database_url
        prefix = '__Host-' if parsed.scheme == 'https' else ''
        if chain_id == HARDHAT_CHAIN_ID:
            prefix += 'hardhat_'
        self.session_cookie = prefix + 'bpg_session'
        self.challenge_cookie = prefix + 'bpg_siwe_challenge'
        self.cookie_options = {'secure': parsed.scheme == 'https', 'httponly': True, 'samesite': 'strict', 'path': '/'}

    def connection(self):
        return psycopg.connect(self.database_url, row_factory=dict_row, connect_timeout=5)

    def require_origin(self, request):
        if request.headers.getlist('origin') != [self.origin]:
            raise HTTPException(403, 'Origin is not allowed')

    @staticmethod
    def revoke(conn, session_hash):
        if session_hash:
            conn.execute('''UPDATE bpg_auth_sessions SET revoked_at = statement_timestamp()
                WHERE token_hash = %s AND revoked_at IS NULL AND expires_at > statement_timestamp()''',
                (session_hash,))

    def authentication(self, request: Request):
        session_hash = token_hash(request.cookies.get(self.session_cookie))
        if not session_hash:
            raise HTTPException(401, 'Verified wallet session required')
        if request.method not in {'GET', 'HEAD', 'OPTIONS'}:
            self.require_origin(request)
        try:
            with self.connection() as conn:
                row = conn.execute('''SELECT wallet_address, chain_id, expires_at FROM bpg_auth_sessions
                    WHERE token_hash = %s AND chain_id = %s AND revoked_at IS NULL
                      AND expires_at > statement_timestamp()''', (session_hash, self.chain_id)).fetchone()
        except psycopg.Error:
            raise HTTPException(503, 'Wallet authentication is unavailable') from None
        if row is None:
            raise HTTPException(401, 'Verified wallet session required')
        request.state.wallet_session_expires_at = format_time(row['expires_at'])
        return Principal(row['wallet_address'], row['chain_id'])

    def challenge(self, body, response):
        try:
            wallet = address(body.wallet)
        except ValueError:
            raise HTTPException(422, 'Invalid wallet address') from None
        if body.chain_id != self.chain_id:
            raise HTTPException(422, 'Use the configured wallet network')
        browser_token = secrets.token_hex(32)
        nonce = token_hash(browser_token)
        with self.connection() as conn:
            row = conn.execute('''INSERT INTO bpg_auth_nonces
                (nonce, wallet_address, chain_id, domain, uri, issued_at, expires_at)
                VALUES (%s, %s, %s, %s, %s, statement_timestamp(), statement_timestamp() + interval '5 minutes')
                RETURNING *''', (nonce, wallet, self.chain_id, self.domain, self.origin)).fetchone()
        response.set_cookie(self.challenge_cookie, browser_token, max_age=300, **self.cookie_options)
        return {'nonce': nonce, 'message': challenge_message(row)}

    def verify(self, body, request, response):
        if token_hash(request.cookies.get(self.challenge_cookie)) != body.nonce:
            raise HTTPException(401, 'Invalid or expired SIWE challenge')
        session_token = secrets.token_hex(32)
        with self.connection() as conn:
            row = conn.execute('''SELECT * FROM bpg_auth_nonces WHERE nonce = %s AND domain = %s AND uri = %s
                AND chain_id = %s AND consumed_at IS NULL AND expires_at > statement_timestamp()''',
                (body.nonce, self.domain, self.origin, self.chain_id)).fetchone()
            if row is None:
                raise HTTPException(401, 'Invalid or expired SIWE challenge')
            try:
                recovered = Account.recover_message(encode_defunct(text=challenge_message(row)), signature=body.signature)
            except (BadSignature, ValueError):
                raise HTTPException(401, 'Invalid wallet signature') from None
            if recovered.lower() != row['wallet_address']:
                raise HTTPException(401, 'Invalid wallet signature')
            consumed = conn.execute('''UPDATE bpg_auth_nonces SET consumed_at = statement_timestamp()
                WHERE nonce = %s AND consumed_at IS NULL AND expires_at > statement_timestamp()
                RETURNING nonce''', (body.nonce,)).fetchone()
            if consumed is None:
                raise HTTPException(401, 'Invalid or expired SIWE challenge')
            self.revoke(conn, token_hash(request.cookies.get(self.session_cookie)))
            conn.execute('''INSERT INTO bpg_auth_sessions (token_hash, wallet_address, chain_id, issued_at, expires_at)
                VALUES (%s, %s, %s, statement_timestamp(), statement_timestamp() + interval '60 minutes')''',
                (token_hash(session_token), row['wallet_address'], row['chain_id']))
        response.delete_cookie(self.challenge_cookie, **self.cookie_options)
        response.set_cookie(self.session_cookie, session_token, max_age=3600, **self.cookie_options)
        return {'wallet': row['wallet_address'], 'chain_id': row['chain_id']}

    def logout(self, request, response):
        session_hash = token_hash(request.cookies.get(self.session_cookie))
        if session_hash:
            with self.connection() as conn:
                self.revoke(conn, session_hash)
        response.delete_cookie(self.session_cookie, **self.cookie_options)
        response.delete_cookie(self.challenge_cookie, **self.cookie_options)
        return {'signed_out': True}


def mount_wallet_auth(app):
    origin, dsn = os.getenv('SIWE_ORIGIN'), os.getenv('PAYMENT_DATABASE_URL')
    auth = WalletAuth(dsn, origin, configured_chain_id()) if origin and dsn else None
    if auth is not None:
        app.state.wallet_auth = auth.authentication
    router = APIRouter(prefix='/auth', tags=['wallet-auth'])

    def invoke(request, response, action):
        if auth is None:
            raise HTTPException(503, 'Wallet authentication is not configured')
        auth.require_origin(request)
        response.headers['Cache-Control'] = 'no-store'
        try:
            return action()
        except psycopg.Error:
            raise HTTPException(503, 'Wallet authentication is unavailable') from None

    @router.post('/challenge')
    def challenge(body: ChallengeBody, request: Request, response: Response):
        return invoke(request, response, lambda: auth.challenge(body, response))

    @router.post('/verify')
    def verify(body: VerifyBody, request: Request, response: Response):
        return invoke(request, response, lambda: auth.verify(body, request, response))

    @router.post('/logout')
    def logout(request: Request, response: Response):
        return invoke(request, response, lambda: auth.logout(request, response))

    app.include_router(router)
