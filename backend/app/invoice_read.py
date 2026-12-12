"""Resolve public invoice fields from the Gateway getter supplied by EPIC-01."""

import json
import os
import re
from dataclasses import dataclass

from web3 import Web3
from web3.exceptions import ContractCustomError, Web3Exception

from .gateway import CHAIN_ID, INVOICE_INTEGER_TYPES, PaymentConfigurationError, configured_chain_id, load_gateway, require_chain
from .money import MYUSD_DECIMALS, myusd_amount


class InvalidInvoiceId(Exception):
    pass


class InvoiceNotFound(Exception):
    pass


class InvalidInvoiceData(Exception):
    pass


STATUS_NAMES = {'unpaid', 'paid', 'withdrawn'}
REQUIRED_FIELDS = {'merchant', 'amount', 'status'}


@dataclass(frozen=True)
class InvoiceReader:
    web3: Web3
    getter: object
    fields: dict
    statuses: dict
    decimals: int
    chain_id: int = CHAIN_ID

    @classmethod
    def from_config(cls):
        web3, contract = load_gateway()
        try:
            getter = contract.get_function_by_signature(os.environ['INVOICE_GETTER_SIGNATURE'])
            fields = json.loads(os.environ['INVOICE_GETTER_FIELDS'])
            statuses = json.loads(os.environ['INVOICE_STATUS_MAP'])
            decimals = int(os.environ['MYUSD_DECIMALS'])
            abi = getter.abi
            if abi['stateMutability'] not in {'view', 'pure'} or len(abi['inputs']) != 1:
                raise ValueError('Invoice getter must accept one argument and be read-only')
            id_type = abi['inputs'][0]['type']
            if not (re.fullmatch(INVOICE_INTEGER_TYPES, id_type) or id_type in {'string', 'bytes', 'bytes32'}):
                raise ValueError('Unsupported invoice identifier type')

            outputs = abi['outputs']
            tuple_output = len(outputs) == 1 and outputs[0]['type'] == 'tuple'
            if tuple_output:
                outputs = outputs[0]['components']
            if (
                not isinstance(fields, dict)
                or not REQUIRED_FIELDS <= fields.keys() <= (REQUIRED_FIELDS | {'order_id'})
                or any(type(index) is not int or not 0 <= index < len(outputs) for index in fields.values())
                or len(set(fields.values())) != len(fields)
            ):
                raise ValueError('Invalid invoice field mapping')
            if (
                outputs[fields['merchant']]['type'] != 'address'
                or not re.fullmatch(r'uint[0-9]*', outputs[fields['amount']]['type'])
                or not re.fullmatch(r'uint[0-9]*', outputs[fields['status']]['type'])
                or ('order_id' in fields and outputs[fields['order_id']]['type'] != 'string')
            ):
                raise ValueError('Invalid invoice output types')
            if (
                not isinstance(statuses, dict)
                or len(statuses) != len(STATUS_NAMES)
                or set(statuses.values()) != STATUS_NAMES
                or any(not re.fullmatch(r'0|[1-9][0-9]*', key) for key in statuses)
                or decimals != MYUSD_DECIMALS
            ):
                raise ValueError('Invalid invoice status or token decimals')
            # Read both historical amounts from the same getter call. Older interfaces
            # without this pair can still return the original price and status.
            names = [item.get('name') for item in outputs]
            history = ('discountAmount', 'paidAmount')
            if any(name in names for name in history):
                for name in history:
                    if names.count(name) != 1:
                        raise ValueError('Incomplete or ambiguous invoice history')
                    index = names.index(name)
                    if outputs[index]['type'] != 'uint256' or index in fields.values():
                        raise ValueError('Invalid invoice history mapping')
                    fields[name] = index
            return cls(web3, getter, fields, statuses, decimals, configured_chain_id())
        except (KeyError, TypeError, ValueError, Web3Exception) as error:
            raise PaymentConfigurationError('Invalid public invoice getter configuration') from error

    def read(self, invoice_id):
        if self.decimals != MYUSD_DECIMALS:
            raise PaymentConfigurationError('MyUSD must use two decimals')
        id_type = self.getter.abi['inputs'][0]['type']
        value = invoice_id
        if re.fullmatch(INVOICE_INTEGER_TYPES, id_type):
            if not re.fullmatch(r'-?(0|[1-9][0-9]{0,77})', invoice_id) or invoice_id == '-0':
                raise InvalidInvoiceId('Expected a canonical decimal invoice ID')
            value = int(invoice_id)
        elif id_type in {'bytes', 'bytes32'}:
            if not re.fullmatch(r'0x(?:[0-9a-f]{2})+', invoice_id):
                raise InvalidInvoiceId('Expected a lowercase hexadecimal invoice ID')
            value = bytes.fromhex(invoice_id[2:])
        if not self.web3.is_encodable(id_type, value):
            raise InvalidInvoiceId('Invoice ID is out of range for the configured getter')

        require_chain(self.web3, self.chain_id)
        try:
            result = self.getter(value).call()
        except ContractCustomError as error:
            expected = Web3.keccak(text='InvoiceNotFound()')[:4].hex().removeprefix('0x')
            if self.getter.abi['name'] == 'getInvoice' and getattr(error, 'data', None) == '0x' + expected:
                raise InvoiceNotFound('Invoice does not exist') from None
            raise
        merchant = result[self.fields['merchant']]
        if int(merchant, 16) == 0:
            raise InvoiceNotFound('The Gateway returned an empty invoice')
        amount = result[self.fields['amount']]
        status = self.statuses.get(str(result[self.fields['status']]))
        if amount <= 0 or status is None:
            raise InvalidInvoiceData('Invalid amount or unmapped invoice status')

        invoice = {
            'chain_id': self.chain_id,
            'gateway_address': self.getter.address,
            'invoice_id': invoice_id,
            'merchant': merchant,
            'amount_base_units': str(amount),
            'amount': myusd_amount(amount),
            'decimals': self.decimals,
            'status': status,
        }
        if 'order_id' in self.fields:
            invoice['order_id'] = result[self.fields['order_id']]
        if 'paidAmount' in self.fields:
            discount = result[self.fields['discountAmount']]
            paid = result[self.fields['paidAmount']]
            if status == 'unpaid':
                if discount or paid:
                    raise InvalidInvoiceData('Unexpected payment on unpaid invoice')
            elif paid <= 0 or discount < 0 or paid + discount != amount:
                raise InvalidInvoiceData('Inconsistent invoice payment')
            else:
                invoice.update(discount_base_units=str(discount), discount_amount=myusd_amount(discount),
                               paid_base_units=str(paid), paid_amount=myusd_amount(paid))
        return invoice
