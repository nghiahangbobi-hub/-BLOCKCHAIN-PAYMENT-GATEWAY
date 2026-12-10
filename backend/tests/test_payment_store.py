import os
from decimal import Decimal
from concurrent.futures import ThreadPoolExecutor
from uuid import uuid4

import psycopg
import pytest
from psycopg import sql
from psycopg.types.json import Jsonb
from psycopg.conninfo import make_conninfo

from app.payment_store import PaymentEvidenceConflict, PaymentStore, SCHEMA


@pytest.fixture
def database(request):
    dsn = os.getenv('BPG_TEST_DATABASE_URL')
    if not dsn:
        pytest.skip('Set BPG_TEST_DATABASE_URL to run PostgreSQL integration tests')
    schema = 'bpg_test_' + uuid4().hex
    with psycopg.connect(dsn, autocommit=True) as admin:
        admin.execute(sql.SQL('CREATE SCHEMA {}').format(sql.Identifier(schema)))
        scoped_dsn = make_conninfo(dsn, options=f'-c search_path={schema}')
        try:
            store = PaymentStore(scoped_dsn)
            if getattr(request, 'param', None) == 'v1':
                with psycopg.connect(scoped_dsn) as conn:
                    conn.execute(SCHEMA.read_text(encoding='utf-8'))
            else:
                store.initialize()
            yield store
        finally:
            admin.execute(sql.SQL('DROP SCHEMA {} CASCADE').format(sql.Identifier(schema)))


@pytest.fixture
def proof():
    return {
        'status': 'verified',
        'chain_id': 11155111,
        'gateway_address': '0x' + 'Aa' * 20,
        'invoice_id': 'invoice-7',
        'tx_hash': '0x' + 'bb' * 32,
        'log_index': 3,
        'block_number': 42,
        'block_hash': '0x' + 'cc' * 32,
    }


def rows(database):
    with psycopg.connect(database.database_url) as conn:
        return conn.execute(
            'SELECT invoice_id, historical_payment FROM bpg_verified_payments ORDER BY invoice_id'
        ).fetchall()


def test_repeat_and_restart_do_not_emit_duplicate(database, proof):
    assert database.record_batch([proof, proof]) == [proof]
    assert PaymentStore(database.database_url).record_batch([proof]) == []
    assert rows(database) == [('invoice-7', None)]


def test_parallel_writers_record_once(database, proof):
    with ThreadPoolExecutor(max_workers=4) as executor:
        sizes = [len(result) for result in executor.map(database.record_batch, [[proof]] * 4)]
    assert sorted(sizes) == [0, 0, 0, 1]
    assert rows(database) == [('invoice-7', None)]


def test_conflicting_payment_rolls_back_full_batch(database, proof):
    assert database.record_batch([proof]) == [proof]
    other = dict(proof, invoice_id='invoice-8', log_index=4)
    conflict = dict(proof, tx_hash='0x' + 'dd' * 32)

    with pytest.raises(PaymentEvidenceConflict):
        database.record_batch([other, conflict])
    with pytest.raises(PaymentEvidenceConflict):
        database.record_batch([dict(proof, invoice_id='wrong-invoice')])
    assert rows(database) == [('invoice-7', None)]


def test_checkpoint_survives_restart_and_only_one_parallel_scan_commits(database, proof):
    key = (proof['chain_id'], proof['gateway_address'])
    assert database.checkpoint(*key) is None
    start = database.checkpoint(*key, from_block=40)
    assert (start.start_block, start.next_block, start.last_block_hash) == (40, 40, None)
    with ThreadPoolExecutor(max_workers=3) as executor:
        results = list(executor.map(lambda _: database.commit_range(start, 42, proof['block_hash'], [proof]), range(3)))
    assert results.count([proof]) == 1 and results.count(None) == 2
    restarted = PaymentStore(database.database_url)
    resume = restarted.checkpoint(*key, from_block=99)
    assert (resume.start_block, resume.next_block, resume.last_block_hash) == (40, 43, proof['block_hash'])
    end_hash = '0x' + 'dd' * 32
    assert restarted.commit_range(resume, 45, end_hash, []) == []
    assert restarted.checkpoint(*key).next_block == 46
    assert restarted.checkpoint(proof['chain_id'], '0x' + 'ee' * 20) is None
    assert rows(restarted) == [('invoice-7', None)]


def test_failed_range_rolls_back_both_new_payments_and_checkpoint(database, proof):
    checkpoint = database.checkpoint(proof['chain_id'], proof['gateway_address'], from_block=42)
    assert database.record_batch([proof]) == [proof]
    new = dict(proof, invoice_id='invoice-8', log_index=4)
    conflict = dict(proof, tx_hash='0x' + 'dd' * 32)
    with pytest.raises(PaymentEvidenceConflict):
        database.commit_range(checkpoint, 42, proof['block_hash'], [new, conflict])
    assert database.checkpoint(proof['chain_id'], proof['gateway_address']) == checkpoint
    assert rows(database) == [('invoice-7', None)]
    assert database.commit_range(checkpoint, 42, proof['block_hash'], [proof, new]) == [new]
    assert database.checkpoint(proof['chain_id'], proof['gateway_address']).next_block == 43


def test_history_can_be_filled_once_without_another_new_payment(database, proof):
    assert database.record_batch([proof]) == [proof]
    history = {'original_base_units': '900719925474099301', 'paid_base_units': '900719925474099301'}
    assert database.record_batch([dict(proof, historical_payment=history)]) == []
    assert database.record_batch([proof, dict(proof, historical_payment=history)]) == []
    with pytest.raises(PaymentEvidenceConflict):
        database.record_batch([dict(proof, historical_payment={'paid_base_units': '1'})])
    assert rows(database) == [('invoice-7', history)]


@pytest.mark.parametrize('database', ['v1'], indirect=True)
def test_migration_preserves_old_raw_history_until_units_are_verified(database, proof):
    history = {'original_base_units': '12000', 'discount_base_units': '1200', 'paid_base_units': '10800'}
    with psycopg.connect(database.database_url) as conn:
        conn.execute(
            """
            INSERT INTO bpg_verified_payments
            (chain_id, gateway_address, invoice_id, tx_hash, log_index, block_number, block_hash, historical_payment)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (proof['chain_id'], proof['gateway_address'].lower(), proof['invoice_id'], proof['tx_hash'],
             proof['log_index'], proof['block_number'], proof['block_hash'], Jsonb(history)),
        )
    database.initialize()
    database.initialize()
    with psycopg.connect(database.database_url) as conn:
        assert conn.execute('SELECT paid_amount FROM bpg_verified_payments').fetchone() == (None,)
    enriched = dict(history, decimals=2)
    assert database.record_batch([dict(proof, historical_payment=enriched)]) == []
    assert database.record_batch([dict(proof, historical_payment=history)]) == []
    with psycopg.connect(database.database_url) as conn:
        assert conn.execute(
            'SELECT payment_decimals, original_amount, discount_amount, paid_amount FROM bpg_verified_payments'
        ).fetchone() == (2, Decimal('120.00'), Decimal('12.00'), Decimal('108.00'))
    assert rows(database) == [('invoice-7', enriched)]


def test_postgres_money_keeps_all_uint256_digits(database, proof):
    raw = str(2 ** 256 - 1)
    history = {'decimals': 2, 'original_base_units': raw, 'discount_base_units': '0', 'paid_base_units': raw}
    database.record_batch([dict(proof, historical_payment=history)])
    with psycopg.connect(database.database_url) as conn:
        assert conn.execute('SELECT paid_amount FROM bpg_verified_payments').fetchone()[0] == Decimal(raw[:-2] + '.' + raw[-2:])


@pytest.mark.parametrize('changes', [
    {'decimals': 6}, {'paid_amount': '108.01'}, {'paid_base_units': '10799'},
])
def test_conflicting_money_rejects_batch(database, proof, changes):
    history = dict(decimals=2, original_base_units='12000', discount_base_units='1200', paid_base_units='10800')
    history.update(changes)
    with pytest.raises(PaymentEvidenceConflict):
        database.record_batch([dict(proof, historical_payment=history)])
    assert rows(database) == []
