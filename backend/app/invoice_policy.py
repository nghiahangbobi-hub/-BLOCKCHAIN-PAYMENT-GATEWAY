"""BPG-31 DB-D05-D08 / QUANTITY-A. Wire remains the existing local string schema."""

import os
import re
from decimal import Decimal, ROUND_HALF_UP, localcontext

DEFAULT_RATE = '25000.00'


def validate_quantities(items):
    if not isinstance(items, list) or not items:
        return False
    # Numeric comparison does not invent a new lexical rule for '1.0'.
    return all(isinstance(item, dict) and isinstance(item.get('quantity'), str)
               and re.fullmatch(r'\d+(?:\.\d+)?', item['quantity']) is not None
               and Decimal(item['quantity']) == 1 for item in items)


def parse_rate(value):
    if not isinstance(value, str) or not re.fullmatch(r'\d+(?:\.\d{1,2})?', value):
        raise ValueError('R must be a positive exact decimal with scale at most two')
    rate = Decimal(value)
    if not 0 < rate <= Decimal('9999999999999999.99'):
        raise ValueError('R exceeds NUMERIC(18,2)')
    return rate


def configured_rate(*_context):
    """Local config key, not an externally agreed API. Never accepts browser R."""
    return format(parse_rate(os.getenv('INVOICE_VND_RATE', DEFAULT_RATE)), '.2f')


def reference_vnd(amount_myusd, rate_snapshot):
    if not isinstance(amount_myusd, str) or not re.fullmatch(r'\d+(?:\.\d{1,2})?', amount_myusd):
        raise ValueError('Expected exact nonnegative MyUSD')
    rate = parse_rate(rate_snapshot)
    with localcontext() as context:
        context.prec = max(100, len(amount_myusd) + 24)
        return format((Decimal(amount_myusd) * rate).quantize(Decimal('1'), rounding=ROUND_HALF_UP), 'f')
