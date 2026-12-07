"""BPG-17 reader core; no invented PaymentGateway ABI or public API schema."""

from dataclasses import dataclass
from datetime import datetime, timezone
from enum import Enum
from typing import Protocol

from web3 import Web3
from web3.contract import Contract

from app.config import GatewayConfig
from app.services.errors import (
    GatewayUnavailable,
    IntegrationNotConfigured,
    InvalidInvoiceData,
    NetworkMismatch,
)
from app.services.web3_client import translate_rpc_errors


class InvoiceStatus(str, Enum):
    UNPAID = "Unpaid"
    PAID = "Paid"
    WITHDRAWN = "Withdrawn"


@dataclass(frozen=True)
class InvoiceData:
    """Internal adapter result, NOT a JSON/wire contract.

    Invoice/Order ID encoding is deliberately left to the handed-over adapter.
    amount_raw is the integer returned by the contract, without decimal conversion.
    """

    invoice_id: object
    order_id: object
    merchant: str
    amount_raw: int
    status: InvoiceStatus


class InvoiceAdapter(Protocol):
    def read_invoice(
        self, contract: Contract, invoice_id: object, *, block_number: int
    ) -> InvoiceData:
        """Use the supplied official ABI and pin every read to block_number.

        Raise InvoiceNotFound only with official evidence of non-existence.
        Do not infer existence from a zero amount, a revert or a cached record.
        """
        ...


@dataclass(frozen=True)
class GatewayBinding:
    config: GatewayConfig
    client: Web3
    adapter: InvoiceAdapter | None


class GatewayRegistry:
    def __init__(self, bindings: list[GatewayBinding]):
        if not bindings:
            raise ValueError("At least one trusted gateway binding is required.")
        self._bindings = {}
        identities = set()
        for binding in bindings:
            config = binding.config
            identity = (config.chain_id, config.address.lower())
            if config.gateway_id in self._bindings or identity in identities:
                raise ValueError("Gateway IDs and configured identities must be unambiguous.")
            self._bindings[config.gateway_id] = binding
            identities.add(identity)

    def resolve(self, gateway_id: str) -> GatewayBinding:
        try:
            return self._bindings[gateway_id]
        except KeyError:
            # Do not construct a contract from an arbitrary client-supplied address.
            raise IntegrationNotConfigured() from None


@dataclass(frozen=True)
class InvoiceSnapshot:
    gateway_id: str
    chain_id: int
    gateway_address: str
    invoice: InvoiceData
    observed_block_number: int
    observed_block_hash: bytes
    observed_block_time: datetime


class InvoiceReader:
    def __init__(self, registry: GatewayRegistry):
        self._registry = registry

    def read_invoice(self, gateway_id: str, invoice_id: object) -> InvoiceSnapshot:
        binding = self._registry.resolve(gateway_id)
        if binding.adapter is None:
            raise IntegrationNotConfigured()
        config, client = binding.config, binding.client
        with translate_rpc_errors():
            if client.eth.chain_id != config.chain_id:
                raise NetworkMismatch()
            block = client.eth.get_block("latest")
            block_number = block["number"]
            if not client.eth.get_code(config.address, block_identifier=block_number):
                raise GatewayUnavailable()
            contract = client.eth.contract(address=config.address, abi=config.abi)
            try:
                invoice = binding.adapter.read_invoice(
                    contract, invoice_id, block_number=block_number
                )
            except (ValueError, TypeError, KeyError, IndexError):
                raise InvalidInvoiceData() from None
        self._validate_invoice(invoice, invoice_id)
        return InvoiceSnapshot(
            gateway_id=config.gateway_id,
            chain_id=config.chain_id,
            gateway_address=config.address,
            invoice=invoice,
            observed_block_number=block_number,
            observed_block_hash=bytes(block["hash"]),
            observed_block_time=datetime.fromtimestamp(block["timestamp"], tz=timezone.utc),
        )

    @staticmethod
    def _validate_invoice(invoice: InvoiceData, requested_id: object):
        if not isinstance(invoice, InvoiceData):
            raise InvalidInvoiceData()
        if type(invoice.invoice_id) is not type(requested_id) or invoice.invoice_id != requested_id:
            raise InvalidInvoiceData()
        if (
            not Web3.is_address(invoice.merchant)
            or int(invoice.merchant, 16) == 0
            or type(invoice.amount_raw) is not int
            or invoice.amount_raw <= 0
            or not isinstance(invoice.status, InvoiceStatus)
        ):
            raise InvalidInvoiceData()
