"""Deployment candidate tests run ONLY on an explicitly disposable PostgreSQL server."""
import os
from pathlib import Path
from uuid import uuid4

import psycopg
import pytest
from psycopg import sql
from psycopg.conninfo import make_conninfo

from app.operational_store import OperationalStore
from app.operations_models import Principal

BACKEND = Path(__file__).resolve().parents[1]
BUNDLE = BACKEND / 'setup' / 'epic03'


@pytest.fixture
def deployment_db():
    dsn = os.getenv('BPG_TEST_DATABASE_URL')
    if not dsn or os.getenv('BPG_TEST_ROLE_SETUP') != '1':
        pytest.skip('Requires an explicitly disposable PostgreSQL test server and role setup flag')
    name = 'bpg_deploy_test_' + uuid4().hex
    with psycopg.connect(dsn, autocommit=True) as admin:
        admin.execute(sql.SQL('CREATE DATABASE {}').format(sql.Identifier(name)))
        try:
            target = make_conninfo(dsn, dbname=name)
            with psycopg.connect(target) as conn:
                for file in ('001_verified_payments.sql','002_payment_amounts.sql'):
                    conn.execute((BACKEND / 'migrations' / file).read_text(encoding='utf-8'))
                conn.execute("""INSERT INTO bpg_verified_payments
                    (chain_id,gateway_address,invoice_id,tx_hash,log_index,block_number,block_hash)
                    VALUES (11155111,%s,'legacy-text-id',%s,0,1,%s)""",
                    ('0x'+'a'*40,'0x'+'b'*64,'0x'+'c'*64))
            yield target
        finally:
            admin.execute(sql.SQL('DROP DATABASE {} WITH (FORCE)').format(sql.Identifier(name)))


def apply(dsn, filename):
    with psycopg.connect(dsn) as conn:
        conn.execute((BUNDLE / filename).read_text(encoding='utf-8'))


def test_bundle_preserves_evidence_and_creates_no_other_epic_objects(deployment_db):
    apply(deployment_db,'001_operational.sql')
    with psycopg.connect(deployment_db) as conn:
        tables = {row[0] for row in conn.execute("SELECT tablename FROM pg_tables WHERE schemaname='public'")}
        assert tables == {'bpg_verified_payments','bpg_invoice_drafts','bpg_invoice_index','bpg_transaction_attempts'}
        assert conn.execute('SELECT invoice_id FROM bpg_verified_payments').fetchall() == [('legacy-text-id',)]
        assert all(row[0] for row in conn.execute("SELECT relrowsecurity FROM pg_class WHERE oid IN (SELECT tablename::regclass FROM pg_tables WHERE schemaname='public')"))
    with pytest.raises(psycopg.errors.RaiseException):
        apply(deployment_db,'001_operational.sql')  # do not silently skip potentially incompatible objects
    with psycopg.connect(deployment_db) as conn:
        assert conn.execute('SELECT count(*) FROM bpg_verified_payments').fetchone()[0] == 1


def test_narrow_role_can_prepare_and_recover_without_editing_snapshots(deployment_db):
    apply(deployment_db,'001_operational.sql')
    apply(deployment_db,'002_runtime_access.sql')
    # SET ROLE is test-only; production uses a separately provisioned LOGIN/password.
    runtime = make_conninfo(deployment_db, options='-c role=bpg_backend')
    actor = Principal('0x'+'b'*40,11155111)
    store = OperationalStore(runtime)
    result = store.prepare_create(actor,'0x'+'a'*40,uuid4(),uuid4(),'order',
        [{'name':'acc','quantity':'1','unit_price':'29.00'}],'29.00',lambda *_:'25000.00')
    assert store.get_attempt(actor,result['attempt']['attempt_id'])['status'] == 'Pending'
    with psycopg.connect(runtime) as conn:
        for table in ('bpg_invoice_drafts','bpg_invoice_index'):
            with pytest.raises(psycopg.errors.InsufficientPrivilege):
                with conn.transaction():
                    conn.execute(sql.SQL('UPDATE {} SET chain_id=chain_id').format(sql.Identifier(table)))
        with pytest.raises(psycopg.errors.InsufficientPrivilege):
            with conn.transaction():
                conn.execute('DELETE FROM bpg_transaction_attempts')
    report = store.report_wallet_rejection(actor,result['attempt']['attempt_id'])
    assert report['status'] == 'Unknown'
    with psycopg.connect(deployment_db) as conn:
        assert conn.execute('SELECT rolbypassrls,rolsuper FROM pg_roles WHERE rolname=%s',('bpg_backend',)).fetchone() == (False,False)


def test_partial_operational_schema_aborts_without_overwrite(deployment_db):
    with psycopg.connect(deployment_db) as conn:
        conn.execute('CREATE TABLE bpg_invoice_drafts(sentinel text)')
        conn.execute("INSERT INTO bpg_invoice_drafts VALUES ('keep')")
    with pytest.raises(psycopg.errors.RaiseException):
        apply(deployment_db,'001_operational.sql')
    with psycopg.connect(deployment_db) as conn:
        assert conn.execute('SELECT sentinel FROM bpg_invoice_drafts').fetchone()[0] == 'keep'
        assert conn.execute("SELECT to_regclass('public.bpg_invoice_index')").fetchone()[0] is None
