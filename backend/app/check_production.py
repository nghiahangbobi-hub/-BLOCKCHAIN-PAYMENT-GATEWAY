"""Validate the local GameVault production configuration without sending transactions."""

import argparse
import os
import re
from urllib.parse import urlsplit

from dotenv import load_dotenv

from .deployment import public_deployment
from .document_auth import AuthConfig
from .document_ipfs import PinataJSONClient
from .gateway import CHAIN_ID, PaymentConfigurationError, load_gateway, require_chain
from .invoice_read import InvoiceReader
from .payment_verification import PaymentVerifier


def deployment_block():
    value = os.getenv("PAYMENT_DEPLOYMENT_BLOCK", "")
    if not re.fullmatch(r"[0-9]+", value):
        raise ValueError("Set PAYMENT_DEPLOYMENT_BLOCK from the deployment manifest.")
    return int(value)


def local_server_port(auth):
    uri = urlsplit(auth.uri)
    if (uri.scheme != "http" or uri.hostname not in {"localhost", "127.0.0.1"}
            or uri.username is not None or uri.password is not None or uri.path not in {"", "/"}
            or uri.query or uri.fragment or auth.cookie_secure):
        raise ValueError("The loopback server requires a local HTTP AUTH_URI and AUTH_COOKIE_SECURE=false.")
    port = uri.port if uri.port is not None else 80
    if port == 0:
        raise ValueError("AUTH_URI requires a fixed local port.")
    return port


def validate_configuration(*, rpc=False):
    deployment = public_deployment()
    block = deployment_block()
    auth = AuthConfig.from_env()
    port = local_server_port(auth)
    if auth.chain_id != CHAIN_ID:
        raise ValueError("AUTH_CHAIN_ID must match the payment network.")
    if not os.getenv("PAYMENT_DATABASE_URL"):
        raise ValueError("Set PAYMENT_DATABASE_URL.")
    if not re.fullmatch(r"[0-9a-fA-F]{64}", os.getenv("DOCUMENT_ENCRYPTION_KEY_HEX", "")):
        raise ValueError("Set DOCUMENT_ENCRYPTION_KEY_HEX to a stable 32-byte key.")
    PinataJSONClient.from_config()
    InvoiceReader.from_config()
    if not PaymentVerifier.from_config().historical_fields:
        raise ValueError("Set PAYMENT_EVENT_HISTORY_FIELDS for Receipt generation.")
    if rpc:
        verify_deployment(deployment, block)
    return port


def verify_deployment(deployment, block):
    try:
        web3, gateway = load_gateway()
        require_chain(web3, deployment["chain_id"])
        if block > web3.eth.block_number or gateway.address != deployment["gateway_address"]:
            raise ValueError("Deployment block or Gateway address mismatch.")
        if not all(web3.eth.get_code(deployment[key]) for key in ("gateway_address", "myusd_address", "loyalty_nft_address")):
            raise ValueError("A configured address has no deployed contract.")
        if (gateway.functions.myUsd().call().lower() != deployment["myusd_address"].lower()
                or gateway.functions.loyalty().call().lower() != deployment["loyalty_nft_address"].lower()):
            raise ValueError("Gateway dependencies do not match deployment.")
    except Exception as error:
        raise PaymentConfigurationError(f"RPC deployment check failed ({type(error).__name__}).") from error


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rpc", action="store_true", help="Read chain ID, block and deployed contracts")
    args = parser.parse_args()
    load_dotenv()
    try:
        port = validate_configuration(rpc=args.rpc)
    except (ValueError, OSError, PaymentConfigurationError) as error:
        parser.exit(1, f"{error}\n")
    print(f"GameVault local configuration valid on port {port}.")
    if args.rpc:
        print("Sepolia deployment verified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
