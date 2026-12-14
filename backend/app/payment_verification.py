"""Read and verify a payment using a trusted deployment and its supplied ABI."""

import json
import os
import re
from dataclasses import dataclass
from datetime import datetime, timezone

from hexbytes import HexBytes
from web3 import Web3
from web3.exceptions import BlockNotFound, TransactionNotFound, Web3Exception

from .gateway import INVOICE_INTEGER_TYPES, PaymentConfigurationError, configured_chain_id, load_gateway, require_chain
from .money import MYUSD_DECIMALS, myusd_amount


HISTORICAL_FIELDS = {
    'merchant': 'address',
    'customer': 'address',
    'original_base_units': r'uint[0-9]*',
    'discount_base_units': r'uint[0-9]*',
    'paid_base_units': r'uint[0-9]*',
}


class NoMatchingPayment(Exception):
    pass


class InvalidPaymentHistory(Exception):
    pass


class PaymentRangeUnavailable(Exception):
    pass


def load_history_mapping(event):
    setting = os.getenv('PAYMENT_EVENT_HISTORY_FIELDS')
    if not setting:
        return None

    mapping = json.loads(setting)
    if (
        not isinstance(mapping, dict)
        or mapping.keys() != HISTORICAL_FIELDS.keys()
        or any(not isinstance(value, str) for value in mapping.values())
        or len(set(mapping.values())) != len(mapping)
    ):
        raise ValueError('Invalid historical payment field mapping')
    event_types = {field['name']: field['type'] for field in event.abi['inputs']}
    for field, pattern in HISTORICAL_FIELDS.items():
        if not re.fullmatch(pattern, event_types.get(mapping[field], '')):
            raise ValueError(f'Incompatible event field for {field}')
    return mapping


@dataclass(frozen=True)
class PaymentVerifier:
    web3: Web3
    gateway: str
    chain_id: int
    event: object
    invoice_field: str
    historical_fields: dict | None = None

    @classmethod
    def from_config(cls):
        web3, contract = load_gateway()
        try:
            if int(os.environ['MYUSD_DECIMALS']) != MYUSD_DECIMALS:
                raise ValueError('MyUSD must use two decimals')
            signature = os.environ['PAYMENT_EVENT_SIGNATURE']
            invoice_field = os.environ['PAYMENT_EVENT_INVOICE_FIELD']
            event = contract.get_event_by_signature(signature)()
            if event.abi['name'] != 'InvoicePaid' or event.abi.get('anonymous', False):
                raise ValueError('Expected InvoicePaid event')
            field = next(item for item in event.abi['inputs'] if item['name'] == invoice_field)
            field_type = field['type']
            if not (
                re.fullmatch(INVOICE_INTEGER_TYPES, field_type)
                or field_type in {'string', 'bytes32', 'bytes'}
            ):
                raise ValueError('Unsupported invoice identifier type')
            if field['indexed'] and field_type in {'string', 'bytes'}:
                raise ValueError('Indexed dynamic invoice ID cannot be recovered from an event')
            return cls(web3, contract.address, configured_chain_id(), event, invoice_field, load_history_mapping(event))
        except (ValueError, KeyError, TypeError, StopIteration, Web3Exception) as error:
            raise PaymentConfigurationError('Invalid payment deployment or event configuration') from error

    def verify(self, tx_hash, invoice_id, *, include_history=False, expected_event=None):
        self.check_network()
        try:
            receipt = self.web3.eth.get_transaction_receipt(tx_hash)
        except TransactionNotFound:
            return {'status': 'unconfirmed'}

        if receipt.transactionHash != HexBytes(tx_hash):
            raise NoMatchingPayment('Receipt does not match the requested transaction')
        if expected_event is None and (receipt.get('to') or '').lower() != self.gateway.lower():
            raise NoMatchingPayment('Transaction was not sent to the configured gateway')
        if expected_event is not None and (expected_event.blockHash != receipt.blockHash
                or expected_event.blockNumber != receipt.blockNumber or expected_event.get('removed', False)):
            return {'status': 'unconfirmed'}
        try:
            block = self.web3.eth.get_block(receipt.blockNumber)
        except BlockNotFound:
            return {'status': 'unconfirmed'}
        if receipt.blockHash != block.hash:
            return {'status': 'unconfirmed'}
        if receipt.status != 1:
            raise NoMatchingPayment('Transaction reverted')

        matches = []
        for log in receipt.logs:
            if not self.is_payment_log(log):
                continue
            if expected_event is not None and log.logIndex != expected_event.logIndex:
                continue
            if (
                log.transactionHash != receipt.transactionHash
                or log.blockHash != receipt.blockHash
                or log.blockNumber != receipt.blockNumber
                or log.get('removed', False)
            ):
                continue
            decoded = self.event.process_log(log)
            if self.invoice_id(decoded) == invoice_id:
                matches.append(decoded)
        if len(matches) != 1:
            raise NoMatchingPayment('Expected exactly one matching InvoicePaid event')

        return self.proof_from_verified_event(matches[0], block, include_history=include_history)

    def proof_from_verified_event(self, decoded, block, *, include_history=False):
        """Build storage evidence after the caller has checked the receipt and event."""
        proof = {
            'status': 'verified',
            'chain_id': self.chain_id,
            'gateway_address': self.gateway,
            'invoice_id': self.invoice_id(decoded),
            'tx_hash': Web3.to_hex(decoded.transactionHash),
            'block_number': decoded.blockNumber,
            'block_hash': Web3.to_hex(decoded.blockHash),
            'log_index': decoded.logIndex,
        }
        if include_history and self.historical_fields is not None:
            proof['historical_payment'] = self.read_history(decoded, block.timestamp)
        return proof

    def read_history(self, decoded, timestamp):
        values = {field: decoded.args[name] for field, name in self.historical_fields.items()}
        original = values['original_base_units']
        discount = values['discount_base_units']
        paid = values['paid_base_units']
        if (
            paid <= 0
            or original - discount != paid
            or int(values['merchant'], 16) == 0
            or int(values['customer'], 16) == 0
        ):
            raise InvalidPaymentHistory('Inconsistent historical payment in verified event')
        return {
            'merchant': values['merchant'],
            'customer': values['customer'],
            'original_base_units': str(original),
            'discount_base_units': str(discount),
            'paid_base_units': str(paid),
            'decimals': MYUSD_DECIMALS,
            'original_amount': myusd_amount(original),
            'discount_amount': myusd_amount(discount),
            'paid_amount': myusd_amount(paid),
            'paid_at': datetime.fromtimestamp(timestamp, timezone.utc).isoformat(),
        }

    def scan(self, from_block, to_block, *, require_complete=False):
        """Read a bounded block range and verify each payment against its receipt."""
        if not 0 <= from_block <= to_block:
            raise ValueError('Expected a valid block range')
        self.check_network()
        for log in self.event.get_logs(from_block=from_block, to_block=to_block):
            try:
                proof = self.verify(Web3.to_hex(log.transactionHash), self.invoice_id(log), include_history=True,
                                    expected_event=log if require_complete else None)
            except NoMatchingPayment:
                if require_complete:
                    raise PaymentRangeUnavailable('InvoicePaid log did not match its canonical receipt') from None
                continue
            if proof['status'] == 'verified':
                yield proof
            elif require_complete:
                raise PaymentRangeUnavailable('InvoicePaid receipt is not canonical yet')

    def check_network(self):
        require_chain(self.web3, self.chain_id)

    def is_payment_log(self, log):
        return (
            log.address.lower() == self.gateway.lower()
            and bool(log.topics)
            and log.topics[0] == HexBytes(self.event.topic)
        )

    def invoice_id(self, decoded):
        value = decoded.args[self.invoice_field]
        return Web3.to_hex(value) if isinstance(value, bytes) else str(value)
