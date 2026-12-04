"""Synthetic ABI/RPC fixtures only: not PaymentGateway artifacts or Sepolia evidence."""

from dataclasses import replace
from datetime import timezone

import pytest
from eth_abi import encode
from requests.exceptions import ConnectionError, Timeout
from web3 import Web3
from web3.exceptions import ContractLogicError
from web3.providers.base import BaseProvider

from app.config import GatewayConfig, HttpRpcConfig
from app.services.errors import (
    ContractReadFailed,
    GatewayUnavailable,
    IntegrationNotConfigured,
    InvalidInvoiceData,
    InvoiceNotFound,
    NetworkMismatch,
    UpstreamTimeout,
    UpstreamUnavailable,
)
from app.services.invoice_reader import (
    GatewayBinding,
    GatewayRegistry,
    InvoiceData,
    InvoiceReader,
    InvoiceStatus,
)
from app.services.web3_client import create_http_client


ADDRESS = "0x" + "11" * 20
OTHER_GATEWAY = "0x" + "22" * 20
MERCHANT = "0x" + "33" * 20
FIXTURE_CHAIN = 12345  # Synthetic; not a configured project network.
FIXTURE_ABI = [{
    "type": "function", "name": "fixtureInvoice", "stateMutability": "view",
    "inputs": [{"name": "id", "type": "uint256"}],
    "outputs": [
        {"name": "id", "type": "uint256"},
        {"name": "order", "type": "string"},
        {"name": "merchant", "type": "address"},
        {"name": "amount", "type": "uint256"},
        {"name": "state", "type": "uint8"},
    ],
}]


class FixtureProvider(BaseProvider):
    def __init__(self, *, chain=FIXTURE_CHAIN, state=0, error_method=None, error=None, code="0x01"):
        super().__init__()
        self.chain, self.state, self.code = chain, state, code
        self.error_method, self.error = error_method, error
        self.calls = []

    def make_request(self, method, params):
        self.calls.append((method, params))
        if method == self.error_method:
            raise self.error
        if method == "eth_chainId":
            result = hex(self.chain)
        elif method == "eth_getBlockByNumber":
            result = {"number": "0x2a", "hash": "0x" + "ab" * 32, "timestamp": "0x6553f100"}
        elif method == "eth_getCode":
            result = self.code
        elif method == "eth_call":
            result = "0x" + encode(
                ["uint256", "string", "address", "uint256", "uint8"],
                [7, "fixture-order", MERCHANT, 10005, self.state],
            ).hex()
        else:
            raise AssertionError(f"Unexpected RPC method: {method}")
        return {"jsonrpc": "2.0", "id": 1, "result": result}


class FixtureAdapter:
    def read_invoice(self, contract, invoice_id, *, block_number):
        result = contract.get_function_by_signature("fixtureInvoice(uint256)")(
            invoice_id
        ).call(block_identifier=block_number)
        # This enum mapping exists only in the fixture, never in production config.
        return InvoiceData(result[0], result[1], result[2], result[3], list(InvoiceStatus)[result[4]])


def binding(provider=None, adapter=None, *, gateway_id="fixture", address=ADDRESS):
    return GatewayBinding(
        GatewayConfig(gateway_id, FIXTURE_CHAIN, address, FIXTURE_ABI),
        Web3(provider or FixtureProvider()),
        adapter or FixtureAdapter(),
    )


@pytest.mark.parametrize("state", [0, 1, 2])
def test_reads_invoice_with_real_web3_decoding_at_one_block(state):
    provider = FixtureProvider(state=state)
    snapshot = InvoiceReader(GatewayRegistry([binding(provider)])).read_invoice("fixture", 7)
    assert snapshot.invoice.invoice_id == 7
    assert snapshot.invoice.order_id == "fixture-order"
    assert snapshot.invoice.merchant.lower() == MERCHANT.lower()
    assert snapshot.invoice.amount_raw == 10005  # No invented decimals conversion.
    assert snapshot.invoice.status == list(InvoiceStatus)[state]
    assert snapshot.gateway_address == Web3.to_checksum_address(ADDRESS)
    assert snapshot.chain_id == FIXTURE_CHAIN
    assert snapshot.observed_block_number == 42
    assert snapshot.observed_block_hash == bytes.fromhex("ab" * 32)
    assert snapshot.observed_block_time.tzinfo == timezone.utc
    code_call = next(p for m, p in provider.calls if m == "eth_getCode")
    invoice_call = next(p for m, p in provider.calls if m == "eth_call")
    assert code_call[1] == invoice_call[1] == "0x2a"
    assert invoice_call[0]["to"].lower() == ADDRESS.lower()
    assert not any(m.startswith("eth_send") for m, _ in provider.calls)


def test_unconfigured_client_gateway_is_rejected_before_rpc():
    provider = FixtureProvider()
    reader = InvoiceReader(GatewayRegistry([binding(provider)]))
    with pytest.raises(IntegrationNotConfigured):
        reader.read_invoice(OTHER_GATEWAY, 7)
    assert not provider.calls


def test_missing_adapter_does_not_guess_a_getter():
    configured = binding()
    reader = InvoiceReader(GatewayRegistry([replace(configured, adapter=None)]))
    with pytest.raises(IntegrationNotConfigured):
        reader.read_invoice("fixture", 7)
    assert not configured.client.provider.calls


def test_wrong_network_does_not_read_invoice():
    provider = FixtureProvider(chain=999)
    with pytest.raises(NetworkMismatch):
        InvoiceReader(GatewayRegistry([binding(provider)])).read_invoice("fixture", 7)
    assert [m for m, _ in provider.calls] == ["eth_chainId"]


def test_missing_contract_is_not_invoice_not_found():
    with pytest.raises(GatewayUnavailable):
        InvoiceReader(GatewayRegistry([binding(FixtureProvider(code="0x"))])).read_invoice("fixture", 7)


@pytest.mark.parametrize("method", ["eth_chainId", "eth_getBlockByNumber", "eth_getCode", "eth_call"])
@pytest.mark.parametrize("error,expected", [
    (Timeout("https://rpc.invalid/SECRET"), UpstreamTimeout),
    (ConnectionError("https://rpc.invalid/SECRET"), UpstreamUnavailable),
])
def test_rpc_errors_are_sanitized_not_nonexistence(method, error, expected):
    provider = FixtureProvider(error_method=method, error=error)
    with pytest.raises(expected) as caught:
        InvoiceReader(GatewayRegistry([binding(provider)])).read_invoice("fixture", 7)
    assert "SECRET" not in str(caught.value)
    assert not isinstance(caught.value, InvoiceNotFound)


def test_revert_is_not_automatically_404():
    provider = FixtureProvider(error_method="eth_call", error=ContractLogicError("revert SECRET"))
    with pytest.raises(ContractReadFailed) as caught:
        InvoiceReader(GatewayRegistry([binding(provider)])).read_invoice("fixture", 7)
    assert "SECRET" not in str(caught.value)


def test_not_found_requires_an_explicit_adapter_decision():
    class AbsentAdapter:
        def read_invoice(self, contract, invoice_id, *, block_number):
            raise InvoiceNotFound()
    with pytest.raises(InvoiceNotFound):
        InvoiceReader(GatewayRegistry([binding(adapter=AbsentAdapter())])).read_invoice("fixture", 7)


@pytest.mark.parametrize("change", [
    {"invoice_id": 8}, {"invoice_id": "7"}, {"amount_raw": 0},
    {"amount_raw": True}, {"merchant": "invalid"}, {"status": "Paid"},
])
def test_invalid_adapter_data_is_never_accepted(change):
    class InvalidAdapter:
        def read_invoice(self, contract, invoice_id, *, block_number):
            return replace(InvoiceData(7, "order", MERCHANT, 10005, InvoiceStatus.UNPAID), **change)
    with pytest.raises(InvalidInvoiceData):
        InvoiceReader(GatewayRegistry([binding(adapter=InvalidAdapter())])).read_invoice("fixture", 7)


def test_same_invoice_id_in_different_gateways_stays_scoped():
    reader = InvoiceReader(GatewayRegistry([
        binding(gateway_id="first"), binding(gateway_id="second", address=OTHER_GATEWAY),
    ]))
    assert reader.read_invoice("first", 7).gateway_address != reader.read_invoice("second", 7).gateway_address


def test_registry_rejects_missing_or_ambiguous_configuration():
    with pytest.raises(ValueError):
        GatewayRegistry([])
    with pytest.raises(ValueError):
        GatewayRegistry([binding(), binding(gateway_id="alias")])
    with pytest.raises(ValueError):
        GatewayRegistry([binding(), binding(address=OTHER_GATEWAY)])


def test_http_config_has_no_defaults_or_credential_repr():
    config = HttpRpcConfig("https://user:SECRET@rpc.invalid/KEY", 2)
    assert "SECRET" not in repr(config)
    assert "KEY" not in repr(config)
    client = create_http_client(config)
    assert client.provider._request_kwargs["timeout"] == 2
    assert client.provider.exception_retry_configuration is None


@pytest.mark.parametrize("url,timeout", [("", 2), ("ws://rpc.invalid", 2), ("https://rpc.invalid", 0)])
def test_http_config_requires_explicit_valid_values(url, timeout):
    with pytest.raises(ValueError):
        HttpRpcConfig(url, timeout)


def test_health_remains_available_without_gateway_configuration():
    from fastapi.testclient import TestClient
    from app.main import app
    with TestClient(app) as client:
        assert client.get("/health").json() == {"status": "ok"}
