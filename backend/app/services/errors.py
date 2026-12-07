"""Internal errors. Public HTTP routes/envelopes still require agreement."""


class InvoiceReadError(Exception):
    message = "Invoice data could not be read."

    def __init__(self):
        super().__init__(self.message)


class IntegrationNotConfigured(InvoiceReadError):
    message = "The gateway or its invoice adapter has not been configured."


class UpstreamUnavailable(InvoiceReadError):
    message = "The blockchain dependency is temporarily unavailable."


class UpstreamTimeout(InvoiceReadError):
    message = "The blockchain dependency did not respond in time."


class NetworkMismatch(InvoiceReadError):
    message = "The RPC network does not match the configured gateway."


class GatewayUnavailable(InvoiceReadError):
    message = "The configured gateway has no contract code at the observed block."


class ContractReadFailed(InvoiceReadError):
    message = "The contract read failed; invoice existence is not established."


class InvalidInvoiceData(InvoiceReadError):
    message = "The invoice adapter returned invalid or inconsistent data."


class InvoiceNotFound(InvoiceReadError):
    # Only the supplied adapter may establish this from official contract semantics.
    message = "The contract interface established that this invoice does not exist."
