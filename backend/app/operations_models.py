"""Internal I03 operational types; not an approved shared API contract."""

import re
from dataclasses import dataclass
from decimal import Decimal
from uuid import UUID

from .money import MAX_RAW_AMOUNT, myusd_amount
from .invoice_policy import validate_quantities
from .services.invoice_draft import DraftLineItem, InvoiceDraft, parse_myusd


class OperationalError(Exception):
    pass


class OperationalConflict(OperationalError):
    pass


class OperationalForbidden(OperationalError):
    pass


class OperationalNotFound(OperationalError):
    pass


def address(value):
    if not isinstance(value, str) or not re.fullmatch(r'0x[0-9a-fA-F]{40}', value) or int(value, 16) == 0:
        raise ValueError('Expected a nonzero hexadecimal address')
    return value.lower()


def identifier(value):
    if not isinstance(value, str) or not re.fullmatch(r'[1-9][0-9]{0,77}', value) or int(value) > MAX_RAW_AMOUNT:
        raise ValueError('Expected a canonical positive uint256 invoice ID')
    return value


def tx_hash(value):
    if not isinstance(value, str) or not re.fullmatch(r'0x[0-9a-fA-F]{64}', value):
        raise ValueError('Expected a transaction hash')
    return value.lower()


def uuid_value(value):
    return UUID(str(value))


@dataclass(frozen=True)
class Principal:
    """Must originate from the configured, trusted EPIC-04 auth dependency."""
    wallet: str
    chain_id: int

    def __post_init__(self):
        object.__setattr__(self, 'wallet', address(self.wallet))
        if type(self.chain_id) is not int or not 0 < self.chain_id <= 2**63 - 1:
            raise ValueError('Invalid chain ID')


@dataclass(frozen=True)
class Identity:
    chain_id: int
    gateway: str
    invoice_id: str

    def __post_init__(self):
        Principal(self.gateway, self.chain_id)
        object.__setattr__(self, 'gateway', address(self.gateway))
        identifier(self.invoice_id)


@dataclass(frozen=True)
class InvoiceObservation:
    """Provided by a trusted read adapter, never constructed from HTTP input."""
    identity: Identity
    merchant: str
    order_id: str
    original_raw: int
    status: str
    block_number: int

    def __post_init__(self):
        if not isinstance(self.identity, Identity):
            raise ValueError('A complete invoice identity is required')
        object.__setattr__(self, 'merchant', address(self.merchant))
        if not isinstance(self.order_id, str) or not self.order_id or self.status not in {'Unpaid', 'Paid', 'Withdrawn'}:
            raise ValueError('Invalid invoice observation')
        if type(self.block_number) is not int or self.block_number < 0 or self.original_raw == 0:
            raise ValueError('Invalid observation block or amount')
        myusd_amount(self.original_raw)


@dataclass(frozen=True)
class Resolution:
    """Result of a trusted receipt adapter, not a client-supplied status."""
    identity: Identity | None
    wallet: str
    operation: str
    tx_hash: str
    status: str
    invoice: InvoiceObservation | None = None
    payment_proof: dict | None = None

    def __post_init__(self):
        if self.identity is not None and not isinstance(self.identity, Identity):
            raise ValueError('Invalid resolution identity')
        object.__setattr__(self, 'wallet', address(self.wallet))
        object.__setattr__(self, 'tx_hash', tx_hash(self.tx_hash))
        if self.operation not in {'create', 'approve', 'pay', 'withdraw'} or self.status not in {'Success', 'Failed', 'Unknown'}:
            raise ValueError('Invalid receipt resolution')
        if self.invoice is not None and (not isinstance(self.invoice, InvoiceObservation) or self.invoice.identity != self.identity):
            raise ValueError('Receipt and observation identity disagree')
        if self.payment_proof is not None:
            proof = self.payment_proof
            if (self.operation != 'pay' or self.status != 'Success' or self.invoice is None
                    or proof.get('status') != 'verified'
                    or Identity(proof['chain_id'], proof['gateway_address'], proof['invoice_id']) != self.identity
                    or tx_hash(proof['tx_hash']) != self.tx_hash
                    or address(proof['historical_payment']['customer']) != self.wallet
                    or address(proof['historical_payment']['merchant']) != self.invoice.merchant
                    or proof['historical_payment']['original_base_units'] != str(self.invoice.original_raw)
                    or proof['block_number'] != self.invoice.block_number or self.invoice.status == 'Unpaid'):
                raise ValueError('Payment proof does not match the verified receipt')


def validated_snapshot(order_id, items, total, exchange_rate):
    """Enforce QUANTITY-A before persisting the immutable signing snapshot."""
    if not validate_quantities(items):
        raise ValueError('Every game-account line must have quantity one')
    if not isinstance(items, list) or not items:
        raise ValueError('Items must be a nonempty array')
    lines = []
    for item in items:
        if not isinstance(item, dict) or set(item) != {'name', 'quantity', 'unit_price'}:
            raise ValueError('Expected name, quantity and unit_price per item')
        if any(not isinstance(item[key], str) for key in item):
            raise ValueError('Item fields must be strings')
        lines.append(DraftLineItem(item['name'], item['quantity'], item['unit_price']))
    if not isinstance(total, str) or not isinstance(exchange_rate, str):
        raise ValueError('Amounts must be exact strings')
    snapshot = InvoiceDraft(order_id, tuple(lines)).capture_snapshot(total)
    if snapshot.amount > Decimal(myusd_amount(MAX_RAW_AMOUNT)):
        raise ValueError('Invoice amount exceeds uint256')
    rate = parse_myusd(exchange_rate)
    # This is the storage limit of supplied migration 003, not a chosen rate/source.
    if not 0 < rate <= Decimal('9999999999999999.99'):
        raise ValueError('Exchange rate exceeds the supplied schema')
    normalized = [{'name': line.label, 'quantity': str(line.quantity), 'unit_price': format(line.unit_price, '.2f')} for line in lines]
    return normalized, snapshot.amount, rate
