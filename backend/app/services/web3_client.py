"""Read-only Web3 transport with sanitized errors and no network defaults."""

from contextlib import contextmanager

from requests.exceptions import ConnectionError as RequestsConnectionError
from requests.exceptions import Timeout as RequestsTimeout
from web3 import HTTPProvider, Web3
from web3.exceptions import (
    BadFunctionCallOutput,
    ContractLogicError,
    ProviderConnectionError,
    RequestTimedOut,
    TimeExhausted,
    Web3RPCError,
)

from app.config import HttpRpcConfig
from app.services.errors import (
    ContractReadFailed,
    UpstreamTimeout,
    UpstreamUnavailable,
)


def create_http_client(config: HttpRpcConfig) -> Web3:
    # Retry/confirmation policy remains TBD. No automatic transport retry here.
    provider = HTTPProvider(
        endpoint_uri=config.rpc_url,
        request_kwargs={"timeout": config.timeout_seconds},
        exception_retry_configuration=None,
    )
    return Web3(provider)


@contextmanager
def translate_rpc_errors():
    """Never expose provider errors, RPC credentials, or revert payloads."""
    try:
        yield
    except (RequestsTimeout, TimeoutError, TimeExhausted, RequestTimedOut):
        raise UpstreamTimeout() from None
    except (ContractLogicError, BadFunctionCallOutput):
        # A revert/empty return is not evidence that an invoice is absent.
        raise ContractReadFailed() from None
    except (RequestsConnectionError, ConnectionError, ProviderConnectionError, Web3RPCError):
        raise UpstreamUnavailable() from None
