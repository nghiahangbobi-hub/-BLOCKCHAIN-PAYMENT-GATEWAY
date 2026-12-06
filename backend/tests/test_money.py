import pytest

from app.money import MAX_RAW_AMOUNT, myusd_amount


def test_exact_money_at_javascript_precision_boundary_and_uint256_limit():
    assert myusd_amount(900719925474099301) == '9007199254740993.01'
    assert myusd_amount(MAX_RAW_AMOUNT) == str(MAX_RAW_AMOUNT)[:-2] + '.' + str(MAX_RAW_AMOUNT)[-2:]
    assert myusd_amount(1) == '0.01'
    assert myusd_amount(12000) == '120.00'


@pytest.mark.parametrize('raw', [-1, MAX_RAW_AMOUNT + 1, 1.2, True])
def test_rejects_money_that_is_not_unsigned_raw_integer(raw):
    with pytest.raises(ValueError):
        myusd_amount(raw)
