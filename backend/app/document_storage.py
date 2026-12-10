"""Encrypted document blocks stored and pinned through a private Kubo RPC."""

import base64
import hashlib
import json
import os
import re
import secrets
from urllib.parse import urlsplit

import httpx
from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM


class DocumentStorageError(Exception):
    pass


class DocumentStorageTimeout(DocumentStorageError):
    pass


class DocumentBlockMissing(DocumentStorageError):
    pass


class DocumentTooLarge(Exception):
    pass


HEADER = b'BPGDOC\x01'
NONCE_BYTES = 12
TAG_BYTES = 16
MAX_BLOCK_BYTES = 2 * 1024 * 1024  # Kubo's transferable raw block limit
CID_PATTERN = re.compile(r'bafkrei[a-z2-7]{52}')


def _json_bytes(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'), allow_nan=False).encode('utf-8')


def _raw_cid(block):
    # CIDv1, raw multicodec, sha2-256 multihash, base32 multibase.
    cid = b'\x01\x55\x12\x20' + hashlib.sha256(block).digest()
    return 'b' + base64.b32encode(cid).decode('ascii').rstrip('=').lower()


class EncryptedDocuments:
    @classmethod
    def from_config(cls):
        return cls(os.getenv('IPFS_RPC_ORIGIN', ''), os.getenv('DOCUMENT_ENCRYPTION_KEY_HEX', ''))

    def __init__(self, rpc_origin, key_hex):
        parsed = urlsplit(rpc_origin)
        loopback = parsed.hostname in {'127.0.0.1', 'localhost', '::1'}
        if (not parsed.hostname or parsed.username is not None or parsed.query or parsed.fragment
                or parsed.path not in {'', '/'}
                or not (parsed.scheme == 'https' or (parsed.scheme == 'http' and loopback))):
            raise ValueError('Use a private HTTPS Kubo RPC origin or an HTTP loopback origin')
        if not re.fullmatch(r'[0-9a-fA-F]{64}', key_hex):
            raise ValueError('Document key must be 32 bytes encoded as hex')
        self.rpc_url = rpc_origin.rstrip('/') + '/api/v0/'
        self.cipher = AESGCM(bytes.fromhex(key_hex))

    def _post(self, path, params, *, limit, files=None):
        try:
            with httpx.Client(timeout=8, trust_env=False) as client:
                with client.stream('POST', self.rpc_url + path, params=params, files=files) as response:
                    if path == 'block/get' and response.status_code in {404, 500}:
                        error_body = next(response.iter_bytes(chunk_size=8192), b'')
                        try:
                            message = json.loads(error_body)['Message']
                        except (ValueError, TypeError, KeyError):
                            message = None
                        missing = f"ipld: could not find {params['arg']}"
                        if message == missing or message == f'block was not found locally (offline): {missing}':
                            raise DocumentBlockMissing('The IPFS block is unavailable')
                    response.raise_for_status()
                    data = bytearray()
                    for chunk in response.iter_bytes(chunk_size=65536):
                        if len(data) + len(chunk) > limit:
                            raise DocumentStorageError('Unexpected IPFS response size')
                        data.extend(chunk)
                    return bytes(data)
        except httpx.TimeoutException:
            raise DocumentStorageTimeout('IPFS timed out') from None
        except httpx.HTTPError:
            raise DocumentStorageError('IPFS request failed') from None

    def upload(self, context, document):
        return self._upload_bytes(context, _json_bytes(document))

    def upload_pdf(self, context, pdf):
        if not pdf.startswith(b'%PDF-'):
            raise DocumentStorageError('Invalid receipt PDF')
        return self._upload_bytes(context, pdf)

    def _upload_bytes(self, context, plaintext):
        if len(plaintext) + len(HEADER) + NONCE_BYTES + TAG_BYTES > MAX_BLOCK_BYTES:
            raise DocumentTooLarge()
        nonce = secrets.token_bytes(NONCE_BYTES)
        block = HEADER + nonce + self.cipher.encrypt(nonce, plaintext, HEADER + _json_bytes(context))
        expected_cid = _raw_cid(block)
        response = self._post('block/put', {'cid-codec': 'raw', 'mhtype': 'sha2-256', 'pin': 'true'},
                              limit=65536, files={'file': ('document.bin', block, 'application/octet-stream')})
        try:
            if json.loads(response)['Key'] == expected_cid:
                return expected_cid
        except (ValueError, TypeError, KeyError):
            pass
        raise DocumentStorageError('IPFS returned an unexpected CID')

    def read(self, context, cid):
        try:
            document = json.loads(self._read_bytes(context, cid))
            if isinstance(document, dict):
                return document
        except ValueError:
            pass
        raise DocumentStorageError('Invalid JSON document')

    def read_pdf(self, context, cid):
        pdf = self._read_bytes(context, cid)
        if not pdf.startswith(b'%PDF-'):
            raise DocumentStorageError('Invalid receipt PDF')
        return pdf

    def _read_bytes(self, context, cid):
        if not CID_PATTERN.fullmatch(cid):
            raise DocumentStorageError('Invalid document CID')
        block = self._post('block/get', {'arg': cid}, limit=MAX_BLOCK_BYTES)
        if _raw_cid(block) != cid or not block.startswith(HEADER) or len(block) < len(HEADER) + NONCE_BYTES + TAG_BYTES:
            raise DocumentStorageError('Encrypted block did not match its CID or format')
        at = len(HEADER)
        try:
            return self.cipher.decrypt(block[at:at + NONCE_BYTES], block[at + NONCE_BYTES:],
                                       HEADER + _json_bytes(context))
        except InvalidTag:
            raise DocumentStorageError('Document authentication failed') from None
