"""Exact MyUSD formatting under the accepted two-decimal token definition."""


MYUSD_DECIMALS = 2
MAX_RAW_AMOUNT = 2 ** 256 - 1


def myusd_amount(raw):
    if type(raw) is not int or not 0 <= raw <= MAX_RAW_AMOUNT:
        raise ValueError('Expected an unsigned uint256 MyUSD amount')
    return f'{raw // 100}.{raw % 100:02d}'
