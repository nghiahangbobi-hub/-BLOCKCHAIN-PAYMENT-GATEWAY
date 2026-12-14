"""EPIC-01 manifest -> I03 read/preflight/receipt hooks. Never signs or sends."""

import json
from dataclasses import replace
from pathlib import Path

from hexbytes import HexBytes
from web3 import Web3
from web3.exceptions import TransactionNotFound

from .gateway import HARDHAT_CHAIN_ID, PaymentConfigurationError, configured_chain_id, require_chain
from .money import myusd_amount
from .operations_models import Identity, InvoiceObservation, OperationalConflict, Resolution, address
from .payment_verification import PaymentVerifier, load_history_mapping

STATUSES = ('Unpaid', 'Paid', 'Withdrawn')


class GatewayAdapter:
    def __init__(self, web3, manifest):
        try:
            chain_id = configured_chain_id()
            expected_network, environment = ('hardhatMainnet', 'local-simulation') if chain_id == HARDHAT_CHAIN_ID else ('sepolia', 'sepolia')
            if (manifest['chainId'] != chain_id or manifest['network'] != expected_network
                    or manifest['environment'] != environment or not manifest['version']):
                raise ValueError()
            entries = manifest['contracts']
            self.chain_id = chain_id
            self.web3 = web3
            self.contracts = {name: web3.eth.contract(address=Web3.to_checksum_address(entries[name]['address']),
                                                     abi=entries[name]['abi'])
                              for name in ('PaymentGateway', 'MyUSD', 'MyUSDLoyaltyNFT')}
            if len({address(c.address) for c in self.contracts.values()}) != 3:
                raise ValueError()
            self.gateway = self.contracts['PaymentGateway']
            self.token = self.contracts['MyUSD']
            self.loyalty = self.contracts['MyUSDLoyaltyNFT']
            for signature in ('getInvoice(uint256)', 'findInvoiceId(address,string)', 'createInvoice(string,uint256)',
                              'payInvoice(uint256,uint256)', 'withdrawFunds(uint256)'):
                self.gateway.get_function_by_signature(signature)
            for event in ('InvoiceCreated', 'InvoicePaid', 'FundsWithdrawn'):
                self.gateway.events[event]
        except (KeyError, TypeError, ValueError, AttributeError) as error:
            raise PaymentConfigurationError('Invalid manifest for the configured network') from error

    @classmethod
    def from_file(cls, web3, path):
        try:
            return cls(web3, json.loads(Path(path).read_text(encoding='utf-8')))
        except (OSError, ValueError) as error:
            raise PaymentConfigurationError('Unable to load deployment manifest') from error

    def _block(self):
        require_chain(self.web3, self.chain_id)
        block = self.web3.eth.get_block('latest')
        for contract in self.contracts.values():
            if not self.web3.eth.get_code(contract.address, block_identifier=block.number):
                raise PaymentConfigurationError('Manifest contract has no code')
        if (address(self.gateway.functions.myUsd().call(block_identifier=block.number)) != address(self.token.address)
                or address(self.gateway.functions.loyalty().call(block_identifier=block.number)) != address(self.loyalty.address)
                or self.token.functions.decimals().call(block_identifier=block.number) != 2):
            raise PaymentConfigurationError('Deployment dependencies do not match manifest')
        role = self.loyalty.functions.MINTER_ROLE().call(block_identifier=block.number)
        if not self.loyalty.functions.hasRole(role, self.gateway.address).call(block_identifier=block.number):
            raise PaymentConfigurationError('Gateway has no mint role')
        return block

    def _scope(self, identity):
        if identity.chain_id != self.chain_id or identity.gateway != address(self.gateway.address):
            raise OperationalConflict('Identity does not match trusted deployment')

    def _observation(self, identity, block):
        self._scope(identity)
        result = self.gateway.functions.getInvoice(int(identity.invoice_id)).call(block_identifier=block)
        merchant, order, amount, status, customer, discount, paid = result
        if (type(status) is not int or status not in range(3) or amount <= 0 or
                (status == 0 and (int(customer, 16) != 0 or discount != 0 or paid != 0)) or
                (status != 0 and (int(customer, 16) == 0 or paid <= 0 or discount < 0 or amount != discount + paid))):
            raise OperationalConflict('Invalid contract invoice data')
        return InvoiceObservation(identity, merchant, order, amount, STATUSES[status], block)

    def read_invoice(self, identity):
        block = self._block()
        observation = self._observation(identity, block.number)
        self._same_block(block)
        return observation

    def _same_block(self, block):
        require_chain(self.web3, self.chain_id)
        if self.web3.eth.get_block(block.number).hash != block.hash:
            raise OperationalConflict('Chain snapshot changed; read again')

    def check_create(self, principal, draft):
        if (principal.chain_id != self.chain_id or principal.wallet != draft['merchant_address']
                or draft['gateway_address'] != address(self.gateway.address)):
            raise OperationalConflict('Draft does not match Merchant/deployment')
        block = self._block()
        invoice_id = self.gateway.functions.findInvoiceId(Web3.to_checksum_address(principal.wallet),
                                                          draft['order_id']).call(block_identifier=block.number)
        self._same_block(block)
        return invoice_id == 0

    def verify_receipt(self, row):
        """Bind tx sender, calldata, receipt, emitter, event and block to persisted attempt."""
        block = self._block()
        if row['chain_id'] != self.chain_id or row['gateway_address'] != address(self.gateway.address):
            raise OperationalConflict('Attempt deployment mismatch')
        operation = row['operation']
        identity = None if operation == 'create' else Identity(self.chain_id, row['gateway_address'], row['invoice_id'])
        def resolution(status, observed=None, resolved_identity=identity):
            return Resolution(resolved_identity, row['wallet_address'], operation, row['tx_hash'], status, observed)
        try:
            receipt = self.web3.eth.get_transaction_receipt(row['tx_hash'])
            transaction = self.web3.eth.get_transaction(row['tx_hash'])
        except TransactionNotFound:
            return resolution('Unknown')
        expected_contract = self.token if operation == 'approve' else self.gateway
        target = address(transaction['to'])
        direct = target == address(expected_contract.address)
        # A wallet may initialize delegation with type 4, then reuse its wrapper with type 2.
        # The trusted Gateway event plus persisted identity/history remains mandatory below.
        delegated = (not direct and operation in {'create', 'pay', 'withdraw'} and transaction.get('type') in {2, 4}
                     and receipt.get('type') == transaction.get('type')
                     and address(receipt['from']) == row['wallet_address'])
        if (receipt.transactionHash != HexBytes(row['tx_hash']) or transaction.hash != receipt.transactionHash
                or address(transaction['from']) != row['wallet_address']
                or address(receipt['to']) != target or not (direct or delegated)):
            raise OperationalConflict('Transaction does not match persisted attempt')
        receipt_block = self.web3.eth.get_block(receipt.blockNumber)
        if receipt.blockHash != receipt_block.hash:
            return resolution('Unknown')
        if direct:
            function, args = expected_contract.decode_function_input(transaction['input'])
            expected_function = {'create': 'createInvoice', 'approve': 'approve', 'pay': 'payInvoice', 'withdraw': 'withdrawFunds'}[operation]
            if function.fn_name != expected_function:
                raise OperationalConflict('Transaction operation mismatch')
            if operation == 'approve':
                if address(args['spender']) != address(self.gateway.address):
                    raise OperationalConflict('Approval targets another spender')
            elif operation != 'create' and str(args['invoiceId']) != row['invoice_id']:
                raise OperationalConflict('Transaction invoice mismatch')
            if receipt.status == 0:
                self._same_block(receipt_block)
                return resolution('Failed')
        if receipt.status != 1:
            return resolution('Unknown')
        event_name = {'create': 'InvoiceCreated', 'approve': 'Approval', 'pay': 'InvoicePaid', 'withdraw': 'FundsWithdrawn'}[operation]
        event = expected_contract.events[event_name]()
        matches = []
        for log in receipt.logs:
            if (address(log.address) != address(expected_contract.address) or log.get('removed', False)
                    or log.transactionHash != receipt.transactionHash or log.blockHash != receipt.blockHash
                    or log.blockNumber != receipt.blockNumber or not log.topics or log.topics[0] != HexBytes(event.topic)):
                continue
            matches.append(event.process_log(log))
        if len(matches) != 1:
            raise OperationalConflict('Expected exactly one matching operation event')
        decoded = matches[0]
        data = decoded.args
        if operation == 'approve':
            if (address(data['owner']) != row['wallet_address'] or address(data['spender']) != address(self.gateway.address)
                    or data['value'] != args['value']):
                raise OperationalConflict('Approval evidence mismatch')
            result = resolution('Success')
        else:
            invoice_id = str(data['invoiceId'])
            verified_identity = Identity(self.chain_id, row['gateway_address'], invoice_id)
            if identity is not None and identity != verified_identity:
                raise OperationalConflict('Event invoice mismatch')
            observed = self._observation(verified_identity, receipt.blockNumber)
            if operation == 'create':
                # A delegated create uses the Gateway event and immutable draft in place of outer calldata.
                if delegated:
                    matches_create = (data['orderId'] == row.get('draft_order_id')
                                      and myusd_amount(data['amount']) == row.get('draft_total_amount'))
                else:
                    matches_create = data['orderId'] == args['orderId'] and data['amount'] == args['amount']
                if (not matches_create or address(data['merchant']) != row['wallet_address']
                        or observed.order_id != data['orderId'] or observed.original_raw != data['amount']
                        or observed.merchant != row['wallet_address']):
                    raise OperationalConflict('Create evidence mismatch')
            elif operation == 'pay':
                historical = self.gateway.functions.getInvoice(int(invoice_id)).call(block_identifier=receipt.blockNumber)
                if (address(data['customer']) != row['wallet_address'] or observed.status == 'Unpaid'
                        or address(data['merchant']) != observed.merchant or data['originalAmount'] != observed.original_raw
                        or (direct and data['paidAmount'] != args['expectedPaidRaw']) or data['paidAmount'] <= 0
                        or data['originalAmount'] != data['discountAmount'] + data['paidAmount']
                        or address(historical[4]) != row['wallet_address']
                        or historical[5] != data['discountAmount'] or historical[6] != data['paidAmount']):
                    raise OperationalConflict('Payment evidence mismatch')
            else:
                historical = self.gateway.functions.getInvoice(int(invoice_id)).call(block_identifier=receipt.blockNumber)
                if (observed.status != 'Withdrawn' or address(data['merchant']) != row['wallet_address']
                        or observed.merchant != row['wallet_address'] or data['amount'] <= 0 or data['amount'] != historical[6]):
                    raise OperationalConflict('Withdrawal evidence mismatch')
            result = resolution('Success', observed, verified_identity)
        self._same_block(receipt_block)
        self._same_block(block)
        if operation == 'pay':
            history = load_history_mapping(event)
            if history is not None:
                verifier = PaymentVerifier(self.web3, self.gateway.address, self.chain_id, event, 'invoiceId', history)
                result = replace(result, payment_proof=verifier.proof_from_verified_event(
                    decoded, receipt_block, include_history=True))
        return result


def build_operational_service(store, adapter, *, rate_snapshot=None):
    """Option 2 captures configured R at atomic prepare-create; caller supplies auth."""
    from .invoice_policy import configured_rate
    from .operational_service import OperationalService
    return OperationalService(store, [(adapter.chain_id, adapter.gateway.address)],
                              read_invoice=adapter.read_invoice, verify_receipt=adapter.verify_receipt,
                              check_create=adapter.check_create, rate_snapshot=rate_snapshot or configured_rate)
