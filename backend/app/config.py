"""Explicit, programmatic configuration; no deployment values are assumed."""

from copy import deepcopy
from dataclasses import dataclass, field
from math import isfinite
from typing import Any
from urllib.parse import urlsplit

from web3 import Web3


@dataclass(frozen=True)
class GatewayConfig:
    gateway_id: str
    chain_id: int
    address: str
    abi: list[dict[str, Any]] = field(repr=False)

    def __post_init__(self):
        if not isinstance(self.gateway_id, str) or not self.gateway_id.strip():
            raise ValueError("A configured gateway ID is required.")
        if type(self.chain_id) is not int or self.chain_id <= 0:
            raise ValueError("A positive chain ID is required.")
        if not Web3.is_address(self.address):
            raise ValueError("A valid gateway address is required.")
        if int(self.address, 16) == 0:
            raise ValueError("The gateway cannot be the zero address.")
        if not isinstance(self.abi, list) or not self.abi:
            raise ValueError("An explicitly supplied ABI is required.")
        object.__setattr__(self, "address", Web3.to_checksum_address(self.address))
        object.__setattr__(self, "abi", deepcopy(self.abi))


@dataclass(frozen=True)
class HttpRpcConfig:
    rpc_url: str = field(repr=False)
    timeout_seconds: float

    def __post_init__(self):
        # Do not include a credential-bearing URL in errors or dataclass repr.
        try:
            parsed = urlsplit(self.rpc_url)
            valid_url = parsed.scheme in {"http", "https"} and bool(parsed.hostname)
        except (TypeError, ValueError):
            valid_url = False
        if not valid_url:
            raise ValueError("An explicit HTTP(S) RPC URL is required.")
        if (
            isinstance(self.timeout_seconds, bool)
            or not isinstance(self.timeout_seconds, (int, float))
            or not isfinite(self.timeout_seconds)
            or self.timeout_seconds <= 0
        ):
            raise ValueError("An explicit positive RPC timeout is required.")
