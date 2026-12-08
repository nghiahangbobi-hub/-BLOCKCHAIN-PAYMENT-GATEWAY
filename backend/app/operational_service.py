"""Trusted integration boundary for I03, without implementing EPIC-04 authentication."""

from dataclasses import asdict

from .operations_models import (
    Identity, InvoiceObservation, OperationalConflict, OperationalForbidden,
    OperationalNotFound, Principal, Resolution, address, uuid_value,
)
from .services.refresh_policy import AttemptStatus, Operation, plan_refresh
from .services.invoice_reader import InvoiceStatus


class OperationsNotConfigured(Exception):
    pass


def observation_payload(observation):
    result = asdict(observation)
    result['original_raw'] = str(observation.original_raw)
    return result


class OperationalService:
    def __init__(self, store, gateways, *, read_invoice=None, verify_receipt=None,
                 validate_quantities=None, rate_snapshot=None, check_create=None):
        self.store = store
        self.gateways = {(chain, address(gateway)) for chain, gateway in gateways}
        self.read_invoice = read_invoice
        self.verify_receipt = verify_receipt
        self.validate_quantities = validate_quantities
        self.rate_snapshot = rate_snapshot
        self.check_create = check_create

    def _gateway(self, principal, gateway):
        if not isinstance(principal, Principal):
            raise OperationalForbidden('Verified principal required')
        gateway = address(gateway)
        if (principal.chain_id, gateway) not in self.gateways:
            raise OperationalForbidden('Gateway is not configured for this chain')
        return gateway

    def _read(self, identity):
        if self.read_invoice is None:
            raise OperationsNotConfigured('Trusted invoice adapter is not configured')
        observed = self.read_invoice(identity)
        if not isinstance(observed, InvoiceObservation) or observed.identity != identity:
            raise OperationalConflict('Invoice adapter returned a different identity')
        return observed

    def save_draft(self, principal, gateway, draft_id, order_id, items, total):
        gateway = self._gateway(principal, gateway)
        # Quantity rules and capture of R are not invented here. Both are server adapters.
        if self.validate_quantities is None or self.rate_snapshot is None:
            raise OperationsNotConfigured('Quantity policy and approved R snapshot provider are required')
        if self.validate_quantities(items) is not True:
            raise ValueError('Items do not satisfy the configured quantity policy')
        try:
            previous = self.store.get_draft(principal, draft_id)
        except OperationalNotFound:
            rate = self.rate_snapshot(principal, gateway, uuid_value(draft_id))
        else:
            # An idempotent retry must not recapture a new R for the old snapshot.
            rate = format(previous['exchange_rate'], '.2f')
        return self.store.save_draft(principal, gateway, draft_id, order_id, items, total, rate)

    def get_draft(self, principal, draft_id):
        row = self.store.get_draft(principal, draft_id)
        self._gateway(principal, row['gateway_address'])
        return row

    def begin_attempt(self, principal, gateway, attempt_id, operation, *, draft_id=None, invoice_id=None):
        gateway = self._gateway(principal, gateway)
        if operation == 'create':
            draft = self.get_draft(principal, draft_id)
            if self.check_create is None:
                raise OperationsNotConfigured('Create lookup/preflight adapter is not configured')
            if self.check_create(principal, draft) is not True:
                raise OperationalConflict('Create needs reconciliation or preflight')
        else:
            observation = self._read(Identity(principal.chain_id, gateway, invoice_id))
            if operation == 'withdraw':
                if observation.merchant != principal.wallet:
                    raise OperationalForbidden('Only the Merchant owner may withdraw')
                if observation.status != 'Paid':
                    raise OperationalConflict('Invoice is not withdrawable')
            elif operation in {'approve', 'pay'}:
                if observation.status != 'Unpaid':
                    raise OperationalConflict('Invoice is already paid or withdrawn')
            else:
                raise ValueError('Invalid operation')
        # This reserves/persists an attempt; it is not permission or a command to send.
        return self.store.begin_attempt(principal, gateway, attempt_id, operation, draft_id=draft_id, invoice_id=invoice_id)

    def attach_hash(self, principal, attempt_id, transaction_hash):
        row = self.store.get_attempt(principal, attempt_id)
        self._gateway(principal, row['gateway_address'])
        return self.store.attach_hash(principal, attempt_id, transaction_hash)

    def list_invoices(self, principal, gateway):
        gateway = self._gateway(principal, gateway)
        result = []
        for row in self.store.list_invoices(principal, gateway):
            observation = self._read(Identity(principal.chain_id, gateway, row['invoice_id']))
            if observation.merchant != principal.wallet:
                raise OperationalConflict('Indexed Merchant disagrees with chain')
            result.append({'index': row, 'chain_observation': observation_payload(observation)})
        return result

    def recovery(self, principal, attempt_id):
        row = self.store.get_attempt(principal, attempt_id)
        self._gateway(principal, row['gateway_address'])
        observation = None
        if row['invoice_id'] is not None:
            observation = self._read(Identity(row['chain_id'], row['gateway_address'], row['invoice_id']))
        decision = plan_refresh(Operation(row['operation']), AttemptStatus(row['status']),
            invoice_status=InvoiceStatus(observation.status) if observation else None,
            has_invoice_reference=row['invoice_id'] is not None, has_transaction_hash=row['tx_hash'] is not None)
        return {'attempt': row, 'decision': asdict(decision),
                'chain_observation': observation_payload(observation) if observation else None}

    def reconcile(self, principal, attempt_id):
        """Internal worker hook; no public API accepts receipt/status fields."""
        row = self.store.get_attempt(principal, attempt_id)
        self._gateway(principal, row['gateway_address'])
        if not row['tx_hash']:
            return self.recovery(principal, attempt_id)
        if self.verify_receipt is None:
            raise OperationsNotConfigured('Receipt verification adapter is not configured')
        evidence = self.verify_receipt(dict(row))  # network I/O outside the DB transaction
        if not isinstance(evidence, Resolution):
            raise OperationalConflict('Receipt adapter must return validated evidence')
        return self.store.resolve_attempt(principal, attempt_id, evidence)
