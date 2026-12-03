import os
from concurrent.futures import ThreadPoolExecutor
from uuid import uuid4

import psycopg
import pytest
from psycopg import sql
from psycopg.conninfo import make_conninfo

from app.payment_store import PaymentEvidenceConflict, PaymentStore


@pytest.fixture
def database():
    dsn = os.getenv('BPG_TEST_DATABASE_URL')
    if not dsn:
        pytest.skip('Set BPG_TEST_DATABASE_URL to run PostgreSQL integration tests')
    schema = 'bpg_test_' + uuid4().hex
    with psycopg.connect(dsn, autocommit=True) as admin:
        admin.execute(sql.SQL('CREATE SCHEMA {}').format(sql.Identifier(schema)))
        scoped_dsn = make_conninfo(dsn, options=f'-c search_path={schema}')
        try:
            store = PaymentStore(scoped_dsn)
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


def test_history_can_be_filled_once_without_another_new_payment(database, proof):
    assert database.record_batch([proof]) == [proof]
    history = {'original_base_units': '900719925474099301', 'paid_base_units': '900719925474099301'}
    assert database.record_batch([dict(proof, historical_payment=history)]) == []
    assert database.record_batch([proof, dict(proof, historical_payment=history)]) == []
    with pytest.raises(PaymentEvidenceConflict):
        database.record_batch([dict(proof, historical_payment={'paid_base_units': '1'})])
    assert rows(database) == [('invoice-7', history)]
