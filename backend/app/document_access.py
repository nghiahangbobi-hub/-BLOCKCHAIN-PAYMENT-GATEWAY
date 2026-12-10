"""Authorization before accessing private document metadata or content."""

from enum import Enum
from contextlib import nullcontext

import psycopg

from .operations_models import Identity, OperationalForbidden, Principal, address


class DocumentAction(Enum):
    READ_INVOICE = 'read_invoice'
    READ_RECEIPT = 'read_receipt'
    UPLOAD_INVOICE = 'upload_invoice'
    READ_PROFILE = 'read_profile'
    UPLOAD_PROFILE = 'upload_profile'


class DocumentAccess:
    def __init__(self, database_url):
        self.database_url = database_url

    def require(self, actor, action, *, invoice=None, merchant=None, connection=None):
        """Require private access. Public checkout/profile projections use separate APIs."""
        if not isinstance(actor, Principal) or not isinstance(action, DocumentAction):
            raise OperationalForbidden('Document access denied')
        if action in {DocumentAction.READ_PROFILE, DocumentAction.UPLOAD_PROFILE}:
            if actor.wallet != address(merchant):
                raise OperationalForbidden('Document access denied')
            return
        if not isinstance(invoice, Identity) or actor.chain_id != invoice.chain_id:
            raise OperationalForbidden('Document access denied')

        scope = nullcontext(connection) if connection is not None else psycopg.connect(self.database_url, connect_timeout=5)
        with scope as conn:
            indexed_owner, paid_owner, payer = conn.execute('''
                WITH identity AS (SELECT %s::bigint AS chain_id, %s::text AS gateway_address, %s::text AS invoice_id)
                SELECT i.merchant_address, lower(p.historical_payment ->> 'merchant'),
                       lower(p.historical_payment ->> 'customer')
                FROM identity
                LEFT JOIN bpg_invoice_index AS i USING (chain_id, gateway_address, invoice_id)
                LEFT JOIN bpg_verified_payments AS p USING (chain_id, gateway_address, invoice_id)
            ''', (invoice.chain_id, invoice.gateway, invoice.invoice_id)).fetchone()
        if indexed_owner and paid_owner and indexed_owner != paid_owner:
            raise OperationalForbidden('Document access denied')
        if action is DocumentAction.UPLOAD_INVOICE:
            allowed = actor.wallet == indexed_owner
        else:
            allowed = actor.wallet == (indexed_owner or paid_owner) or (bool(paid_owner) and actor.wallet == payer)
        if not allowed:
            raise OperationalForbidden('Document access denied')
