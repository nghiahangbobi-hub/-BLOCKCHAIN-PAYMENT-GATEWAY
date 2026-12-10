"""Minimal Pinata JSON transport for encrypted EPIC-04 documents."""

import json
import os
import re
from urllib.parse import urlsplit

import httpx


class IPFSUnavailable(RuntimeError):
    pass


class IPFSTimeout(RuntimeError):
    pass


class PinataJSONClient:
    API_URL = "https://api.pinata.cloud/pinning/pinJSONToIPFS"
    DEFAULT_GATEWAY = "https://gateway.pinata.cloud"

    def __init__(self, jwt, gateway=None, *, timeout_seconds=20):
        gateway = (gateway or self.DEFAULT_GATEWAY).rstrip("/")
        parsed = urlsplit(gateway)
        if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password:
            raise ValueError("PINATA_GATEWAY must be an HTTPS gateway origin")
        if parsed.path not in {"", "/"} or parsed.query or parsed.fragment:
            raise ValueError("PINATA_GATEWAY must be a gateway origin without a path")
        self._jwt = jwt
        self.gateway = gateway
        self.timeout_seconds = timeout_seconds

    @classmethod
    def from_config(cls):
        jwt = os.getenv("PINATA_JWT", "")
        if not jwt:
            raise ValueError("PINATA_JWT is not configured")
        return cls(jwt, os.getenv("PINATA_GATEWAY") or None)

    @classmethod
    def for_reading(cls):
        return cls(None, os.getenv("PINATA_GATEWAY") or None)

    def pin_json(self, value):
        if not self._jwt:
            raise ValueError("PINATA_JWT is not configured")
        try:
            response = httpx.post(
                self.API_URL,
                headers={"Authorization": f"Bearer {self._jwt}"},
                json={"pinataContent": value},
                timeout=self.timeout_seconds,
            )
        except httpx.TimeoutException as error:
            raise IPFSTimeout("IPFS upload timed out") from error
        except httpx.HTTPError as error:
            raise IPFSUnavailable("IPFS upload is unavailable") from error
        if response.status_code >= 500:
            raise IPFSUnavailable("IPFS upload is unavailable")
        if response.status_code >= 400:
            raise IPFSUnavailable("IPFS rejected the document upload")
        try:
            cid = response.json().get("IpfsHash")
        except (ValueError, AttributeError) as error:
            raise IPFSUnavailable("IPFS returned an invalid upload response") from error
        if not isinstance(cid, str) or not re.fullmatch(
            r"(?:Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{20,120})", cid
        ):
            raise IPFSUnavailable("IPFS returned an invalid content identifier")
        return cid

    def fetch_json(self, cid):
        if not isinstance(cid, str) or not re.fullmatch(
            r"(?:Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{20,120})", cid
        ):
            raise ValueError("Invalid content identifier")
        try:
            response = httpx.get(
                f"{self.gateway}/ipfs/{cid}", timeout=self.timeout_seconds
            )
        except httpx.TimeoutException as error:
            raise IPFSTimeout("IPFS retrieval timed out") from error
        except httpx.HTTPError as error:
            raise IPFSUnavailable("IPFS retrieval is unavailable") from error
        if response.status_code >= 500:
            raise IPFSUnavailable("IPFS retrieval is unavailable")
        if response.status_code >= 400:
            raise IPFSUnavailable("IPFS content could not be retrieved")
        try:
            value = response.json()
        except ValueError as error:
            raise IPFSUnavailable("IPFS returned invalid JSON") from error
        if not isinstance(value, dict):
            raise IPFSUnavailable("IPFS returned invalid JSON")
        return value


def canonical_json(value):
    return json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
