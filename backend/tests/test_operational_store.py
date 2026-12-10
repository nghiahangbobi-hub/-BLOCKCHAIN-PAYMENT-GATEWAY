import os
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from decimal import Decimal, localcontext
from uuid import uuid4

import psycopg
import pytest
from psycopg import sql
from psycopg.conninfo import make_conninfo

from app.operational_store import OperationalStore
from app.operational_service import OperationalService, OperationsNotConfigured
from app.operations_models import (Identity, InvoiceObservation, OperationalConflict,
    OperationalForbidden, Principal, Resolution, validated_snapshot)
from app.payment_store import PaymentStore


C = 11155111
G = '0x' + 'aa' * 20
M = '0x' + 'bb' * 20
U = '0x' + 'cc' * 20
H = '0x' + '11' * 32
ITEMS = [{'name': 'TFT', 'quantity': '1', 'unit_price': '29.00'}]
ACTOR = Principal(M, C)


@pytest.fixture
def operational_db():
    dsn = os.getenv('BPG_TEST_DATABASE_URL')
    if not dsn:
        pytest.skip('Set a dedicated BPG_TEST_DATABASE_URL, never the application DSN')
    schema = 'bpg_operations_test_' + uuid4().hex
    with psycopg.connect(dsn, autocommit=True) as admin:
        admin.execute(sql.SQL('CREATE SCHEMA {}').format(sql.Identifier(schema)))
        scoped = make_conninfo(dsn, options=f'-c search_path={schema}')
        try:
            PaymentStore(scoped).initialize()
            yield OperationalStore(scoped)
        finally:
            admin.execute(sql.SQL('DROP SCHEMA {} CASCADE').format(sql.Identifier(schema)))


def save(store, *, draft_id=None, order='order', items=None, total='29.00'):
    return store.save_draft(ACTOR, G, draft_id or uuid4(), order, items or ITEMS, total, '25000.00')


def create_attempt(store, draft=None, attempt_id=None):
    draft = draft or save(store)
    return store.begin_attempt(ACTOR, G, attempt_id or uuid4(), 'create', draft_id=draft['draft_id'])


def confirm_create(store, attempt, *, amount=2900, merchant=M, invoice_id='1'):
    store.attach_hash(ACTOR, attempt['attempt_id'], H)
    identity = Identity(C, G, invoice_id)
    observation = InvoiceObservation(identity, merchant, 'order', amount, 'Unpaid', 10)
    return store.resolve_attempt(ACTOR, attempt['attempt_id'], Resolution(identity, M, 'create', H, 'Success', observation))


def test_snapshot_validation_before_db_precision_coercion():
    with localcontext() as context:
        context.prec = 2
        items, total, rate = validated_snapshot('x', [
            {'name': name, 'quantity': '1', 'unit_price': '9007199254740993.01'} for name in ('x', 'y', 'z')
        ], '27021597764222979.03', '25000')
    assert total == Decimal('27021597764222979.03')
    assert items[0]['unit_price'] == '9007199254740993.01'
    for wrong in ['29.001', 'NaN', 'Infinity', '-1', '0']:
        with pytest.raises(ValueError):
            validated_snapshot('order', ITEMS, wrong, '25000')
    for wrong in ['25000.001', 'NaN', '0']:
        with pytest.raises(ValueError):
            validated_snapshot('order', ITEMS, '29', wrong)
    with pytest.raises(ValueError):
        validated_snapshot('order', [{'name': 'x', 'quantity': 1, 'unit_price': '29.00'}], '29', '25000')


def test_draft_replay_immutable_and_wallet_scoped(operational_db):
    row = save(operational_db)
    assert save(operational_db, draft_id=row['draft_id'])['draft_id'] == row['draft_id']
    with pytest.raises(OperationalConflict):
        save(operational_db, draft_id=row['draft_id'], order='changed')
    with pytest.raises(OperationalForbidden):
        operational_db.get_draft(Principal(U, C), row['draft_id'])
    assert operational_db.get_draft(ACTOR, row['draft_id'])['order_id'] == 'order'


def test_concurrent_draft_request_persists_once(operational_db):
    draft_id = uuid4()
    with ThreadPoolExecutor(max_workers=4) as executor:
        rows = list(executor.map(lambda _: save(operational_db, draft_id=draft_id), range(4)))
    assert {row['draft_id'] for row in rows} == {draft_id}
    with operational_db.transaction() as conn:
        assert conn.execute('SELECT count(*) AS n FROM bpg_invoice_drafts').fetchone()['n'] == 1


def test_unresolved_create_blocks_other_ids_and_edited_drafts(operational_db):
    draft = save(operational_db)
    original = create_attempt(operational_db, draft)
    assert create_attempt(operational_db, draft, original['attempt_id'])['attempt_id'] == original['attempt_id']
    edited = save(operational_db)  # same order, a new snapshot UUID
    with pytest.raises(OperationalConflict):
        create_attempt(operational_db, edited)
    with operational_db.transaction() as conn:
        assert conn.execute('SELECT count(*) AS n FROM bpg_transaction_attempts').fetchone()['n'] == 1


def test_concurrent_begin_one_reservation_per_scope(operational_db):
    draft = save(operational_db)
    def reserve(_):
        try:
            return create_attempt(operational_db, draft)['status']
        except OperationalConflict:
            return 'blocked'
    with ThreadPoolExecutor(max_workers=4) as executor:
        result = sorted(executor.map(reserve, range(4)))
    assert result == ['Pending', 'blocked', 'blocked', 'blocked']


def test_hash_binding_is_immutable_and_scoped(operational_db):
    attempt = create_attempt(operational_db)
    operational_db.attach_hash(ACTOR, attempt['attempt_id'], H)
    assert operational_db.attach_hash(ACTOR, attempt['attempt_id'], H)['tx_hash'] == H
    with pytest.raises(OperationalConflict):
        operational_db.attach_hash(ACTOR, attempt['attempt_id'], '0x' + '22' * 32)
    with pytest.raises(OperationalForbidden):
        operational_db.attach_hash(Principal(U, C), attempt['attempt_id'], H)
    other = create_attempt(operational_db, save(operational_db, order='other'))
    with pytest.raises(OperationalConflict):
        operational_db.attach_hash(ACTOR, other['attempt_id'], H)


def test_create_commit_index_atomic_and_retry_after_restart(operational_db):
    attempt = create_attempt(operational_db)
    with pytest.raises(OperationalConflict):
        confirm_create(operational_db, attempt, amount=3000)
    assert operational_db.get_attempt(ACTOR, attempt['attempt_id'])['status'] == 'Pending'
    assert operational_db.list_invoices(ACTOR, G) == []
    confirmed = confirm_create(operational_db, attempt)
    restarted = OperationalStore(operational_db.database_url)
    assert restarted.get_attempt(ACTOR, attempt['attempt_id'])['status'] == 'Success'
    assert len(restarted.list_invoices(ACTOR, G)) == 1
    assert restarted.list_invoices(Principal(U, C), G) == []
    assert restarted.list_invoices(ACTOR, '0x' + 'dd' * 20) == []
    assert create_attempt(restarted, restarted.get_draft(ACTOR, attempt['draft_id']), attempt['attempt_id'])['invoice_id'] == confirmed['invoice_id']


def test_unknown_resolves_without_new_attempt_and_terminal_result_is_not_overwritten(operational_db):
    attempt = create_attempt(operational_db)
    operational_db.attach_hash(ACTOR, attempt['attempt_id'], H)
    unknown = Resolution(None, M, 'create', H, 'Unknown')
    operational_db.resolve_attempt(ACTOR, attempt['attempt_id'], unknown)
    with pytest.raises(OperationalConflict):
        create_attempt(operational_db)
    confirm_create(operational_db, attempt)
    with pytest.raises(OperationalConflict):
        operational_db.resolve_attempt(ACTOR, attempt['attempt_id'], unknown)


def test_checkout_approve_pending_blocks_pay_and_cannot_cross_identity(operational_db):
    attempt = operational_db.begin_attempt(Principal(U, C), G, uuid4(), 'approve', invoice_id='999')
    with pytest.raises(OperationalConflict):
        operational_db.begin_attempt(Principal(U, C), G, uuid4(), 'pay', invoice_id='999')
    operational_db.attach_hash(Principal(U, C), attempt['attempt_id'], H)
    bad = Resolution(Identity(C, G, '998'), U, 'approve', H, 'Success')
    with pytest.raises(OperationalConflict):
        operational_db.resolve_attempt(Principal(U, C), attempt['attempt_id'], bad)
    good = replace(bad, identity=Identity(C, G, '999'))
    operational_db.resolve_attempt(Principal(U, C), attempt['attempt_id'], good)
    assert operational_db.begin_attempt(Principal(U, C), G, uuid4(), 'pay', invoice_id='999')['status'] == 'Pending'
    with operational_db.transaction() as conn:
        assert conn.execute('SELECT count(*) AS n FROM bpg_verified_payments').fetchone()['n'] == 0


def test_service_auth_policy_chain_observation_and_readonly_recovery(operational_db):
    identity = Identity(C, G, '1')
    observed = InvoiceObservation(identity, M, 'order', 2900, 'Paid', 11)
    service = OperationalService(operational_db, [(C, G)], read_invoice=lambda _: observed)
    with pytest.raises(OperationsNotConfigured):
        service.save_draft(ACTOR, G, str(uuid4()), 'order', ITEMS, '29.00')
    with pytest.raises(OperationalForbidden):
        service.begin_attempt(Principal(U, C), G, str(uuid4()), 'withdraw', invoice_id='1')
    attempt = service.begin_attempt(ACTOR, G, str(uuid4()), 'withdraw', invoice_id='1')
    service.attach_hash(ACTOR, attempt['attempt_id'], H)
    recovered = service.recovery(ACTOR, attempt['attempt_id'])
    assert recovered['decision']['resend_blocked'] is True
    assert recovered['chain_observation']['status'] == 'Paid'
    assert recovered['attempt']['status'] == 'Pending'
    service.read_invoice = lambda _: replace(observed, status='Withdrawn')
    assert service.recovery(ACTOR, attempt['attempt_id'])['decision']['reason'] == 'already_completed'
    with pytest.raises(OperationalConflict):
        service.begin_attempt(ACTOR, G, str(uuid4()), 'withdraw', invoice_id='1')


def test_nonce_and_receipt_tables_are_not_used_by_operational_repository(operational_db):
    create_attempt(operational_db)
    with operational_db.transaction() as conn:
        for table in ['bpg_receipts', 'bpg_receipt_handoffs', 'bpg_auth_nonces', 'bpg_auth_sessions']:
            assert conn.execute(sql.SQL('SELECT count(*) AS n FROM {}').format(sql.Identifier(table))).fetchone()['n'] == 0


def test_parallel_create_resolution_writes_one_index(operational_db):
    attempt = create_attempt(operational_db)
    with ThreadPoolExecutor(max_workers=3) as executor:
        result = list(executor.map(lambda _: confirm_create(operational_db, attempt)['status'], range(3)))
    assert result == ['Success'] * 3
    assert len(operational_db.list_invoices(ACTOR, G)) == 1


def test_interruption_after_index_insert_rolls_back_both_changes(operational_db):
    attempt = create_attempt(operational_db)
    operational_db.attach_hash(ACTOR, attempt['attempt_id'], H)
    with operational_db.transaction() as conn:
        conn.execute('''CREATE FUNCTION fail_attempt_update() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN IF NEW.status='Success' THEN RAISE EXCEPTION 'forced test interruption'; END IF;
            RETURN NEW; END $$''')
        conn.execute('''CREATE TRIGGER fail_attempt BEFORE UPDATE ON bpg_transaction_attempts
            FOR EACH ROW EXECUTE FUNCTION fail_attempt_update()''')
    with pytest.raises(psycopg.Error):
        confirm_create(operational_db, attempt)
    assert operational_db.list_invoices(ACTOR, G) == []
    assert operational_db.get_attempt(ACTOR, attempt['attempt_id'])['status'] == 'Pending'


def test_supplied_smoke_script_rolls_back_all_sample_data(operational_db):
    path = Path(__file__).resolve().parents[1] / 'validation' / 'rollback_smoke_test.sql'
    with psycopg.connect(operational_db.database_url, autocommit=True) as conn:
        conn.execute(path.read_text(encoding='utf-8'))
        assert conn.execute('SELECT count(*) FROM bpg_invoice_drafts').fetchone() == (0,)
        assert conn.execute('SELECT count(*) FROM bpg_verified_payments').fetchone() == (0,)


def test_runtime_role_grants_and_rls_do_not_replace_wallet_authorization(operational_db):
    if os.getenv('BPG_TEST_ROLE_SETUP') != '1':
        pytest.skip('Role setup requires a disposable dedicated PostgreSQL test server')
    setup = Path(__file__).resolve().parents[1] / 'setup' / '004_backend_access.sql'
    with psycopg.connect(operational_db.database_url, autocommit=True) as conn:
        schema = conn.execute('SELECT current_schema()').fetchone()[0]
        # Same grants/policies as supplied setup, scoped to this test schema instead of public.
        quoted = sql.Identifier(schema).as_string(conn)
        conn.execute(setup.read_text(encoding='utf-8').replace('public.', quoted + '.').replace('SCHEMA public', 'SCHEMA ' + quoted))
    first = save(operational_db)
    operational_db.save_draft(Principal(U, C), G, uuid4(), 'another-wallet', ITEMS, '29.00', '25000')
    with psycopg.connect(operational_db.database_url) as conn:
        conn.execute('SET LOCAL ROLE bpg_backend')
        assert conn.execute('SELECT count(*) FROM bpg_invoice_drafts').fetchone() == (2,)
        for statement in [
            "UPDATE bpg_invoice_drafts SET order_id='changed'",
            'DELETE FROM bpg_invoice_drafts',
            'CREATE TABLE must_not_exist (id int)',
        ]:
            with pytest.raises(psycopg.errors.InsufficientPrivilege):
                with conn.transaction():
                    conn.execute(statement)
    # Repository authorizes the resource even though the shared SQL role can read both wallets.
    with pytest.raises(OperationalForbidden):
        operational_db.get_draft(Principal(U, C), first['draft_id'])


def test_snapshot_retry_does_not_recapture_exchange_rate(operational_db):
    captured = []
    def rate(*args):
        captured.append(args)
        return '25000' if len(captured) == 1 else '30000'
    service = OperationalService(operational_db, [(C, G)], validate_quantities=lambda _: True,
                                 rate_snapshot=rate, check_create=lambda *_: True)
    draft_id = str(uuid4())
    attempt_id = str(uuid4())
    first = service.prepare_create(ACTOR, G, draft_id, attempt_id, 'order', ITEMS, '29.00')['snapshot']
    again = service.prepare_create(ACTOR, G, draft_id, attempt_id, 'order', ITEMS, '29.00')['snapshot']
    assert first['exchange_rate'] == again['exchange_rate'] == Decimal('25000.00')
    assert len(captured) == 1


def test_prepare_create_rollback_leaves_no_snapshot_when_attempt_insert_fails(operational_db):
    with operational_db.transaction() as conn:
        conn.execute('''CREATE FUNCTION fail_prepare() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN RAISE EXCEPTION 'forced attempt failure'; END; $$''')
        conn.execute('''CREATE TRIGGER fail_prepare BEFORE INSERT ON bpg_transaction_attempts
            FOR EACH ROW EXECUTE FUNCTION fail_prepare()''')
    with pytest.raises(psycopg.Error):
        operational_db.prepare_create(ACTOR, G, uuid4(), uuid4(), 'order', ITEMS, '29.00', lambda *_: '25000')
    with operational_db.transaction() as conn:
        assert conn.execute('SELECT count(*) AS n FROM bpg_invoice_drafts').fetchone()['n'] == 0
        assert conn.execute('SELECT count(*) AS n FROM bpg_transaction_attempts').fetchone()['n'] == 0


def test_parallel_confirmation_captures_rate_once_and_commits_one_pair(operational_db):
    draft_id, attempt_id, captures = uuid4(), uuid4(), []
    def rate(*_):
        captures.append(True)
        return '25000'
    def prepare(_):
        return operational_db.prepare_create(ACTOR, G, draft_id, attempt_id, 'order', ITEMS, '29.00', rate)
    with ThreadPoolExecutor(max_workers=3) as executor:
        results = list(executor.map(prepare, range(3)))
    assert len(captures) == 1
    assert all(result['snapshot']['exchange_rate'] == Decimal('25000') for result in results)
    with operational_db.transaction() as conn:
        assert conn.execute('SELECT count(*) AS n FROM bpg_invoice_drafts').fetchone()['n'] == 1
        assert conn.execute('SELECT count(*) AS n FROM bpg_transaction_attempts').fetchone()['n'] == 1


def test_edited_snapshot_does_not_replace_inflight_attempt_and_rolls_back(operational_db):
    first = operational_db.prepare_create(ACTOR, G, uuid4(), uuid4(), 'order', ITEMS, '29.00', lambda *_: '25000')
    changed = [{'name': 'another acc', 'quantity': '1', 'unit_price': '30.00'}]
    with pytest.raises(OperationalConflict):
        operational_db.prepare_create(ACTOR, G, uuid4(), uuid4(), 'order', changed, '30.00', lambda *_: '26000')
    with operational_db.transaction() as conn:
        assert conn.execute('SELECT count(*) AS n FROM bpg_invoice_drafts').fetchone()['n'] == 1
    assert operational_db.get_draft(ACTOR, first['snapshot']['draft_id'])['exchange_rate'] == Decimal('25000')


def test_wallet_report_never_releases_resend_guard_or_overwrites_chain_evidence(operational_db):
    attempt = create_attempt(operational_db)
    report = operational_db.report_wallet_rejection(ACTOR, attempt['attempt_id'])
    assert report['status'] == 'Unknown'
    assert report['error_category'] == 'wallet_rejected_unverified'
    with pytest.raises(OperationalConflict):
        create_attempt(operational_db, draft=operational_db.get_draft(ACTOR, attempt['draft_id']))
    with pytest.raises(OperationalForbidden):
        operational_db.report_wallet_rejection(Principal(U, C), attempt['attempt_id'])
    operational_db.attach_hash(ACTOR, attempt['attempt_id'], H)
    with pytest.raises(OperationalConflict):
        operational_db.report_wallet_rejection(ACTOR, attempt['attempt_id'])


def test_owner_can_cancel_rejected_create_and_prepare_same_order(operational_db):
    attempt = create_attempt(operational_db)
    attempt_id = attempt['attempt_id']
    service = OperationalService(operational_db, [(C, G)], check_create=lambda actor, draft: True)
    with pytest.raises(OperationalConflict):
        service.cancel_rejected_create(ACTOR, attempt_id)
    operational_db.report_wallet_rejection(ACTOR, attempt_id)
    with pytest.raises(OperationalForbidden):
        service.cancel_rejected_create(Principal(U, C), attempt_id)
    service.check_create = lambda actor, draft: False
    with pytest.raises(OperationalConflict):
        service.cancel_rejected_create(ACTOR, attempt_id)
    assert operational_db.get_attempt(ACTOR, attempt_id)['status'] == 'Unknown'

    def check_order(actor, draft):
        assert actor == ACTOR and draft['order_id'] == 'order'
        return True

    service.check_create = check_order
    result = service.cancel_rejected_create(ACTOR, attempt_id)
    assert result['attempt']['status'] == 'Rejected'
    assert result['attempt']['error_category'] == 'create_cancelled_before_hash'
    assert result['snapshot']['draft_id'] == attempt['draft_id']
    assert service.cancel_rejected_create(ACTOR, attempt_id) == result
    assert operational_db.unresolved_attempts(ACTOR, G) == []
    retry = create_attempt(operational_db)
    assert retry['attempt_id'] != attempt_id and retry['status'] == 'Pending'
    with pytest.raises(OperationalConflict):
        operational_db.attach_hash(ACTOR, attempt_id, H)


def test_cancel_create_preserves_hash_attached_during_gateway_check(operational_db):
    attempt = create_attempt(operational_db)
    attempt_id = attempt['attempt_id']
    operational_db.report_wallet_rejection(ACTOR, attempt_id)

    def check_order(actor, draft):
        operational_db.attach_hash(actor, attempt_id, H)
        return True

    service = OperationalService(operational_db, [(C, G)], check_create=check_order)
    with pytest.raises(OperationalConflict):
        service.cancel_rejected_create(ACTOR, attempt_id)
    assert operational_db.get_attempt(ACTOR, attempt_id)['tx_hash'] == H
    assert operational_db.get_attempt(ACTOR, attempt_id)['status'] == 'Unknown'


def test_unresolved_recovery_list_is_scoped_to_wallet_chain_gateway(operational_db):
    own=create_attempt(operational_db)
    other=Principal(U,C)
    draft=operational_db.save_draft(other,G,uuid4(),'another',ITEMS,'29.00','25000.00')
    operational_db.begin_attempt(other,G,uuid4(),'create',draft_id=draft['draft_id'])
    assert [row['attempt_id'] for row in operational_db.unresolved_attempts(ACTOR,G)] == [own['attempt_id']]
    assert operational_db.unresolved_attempts(ACTOR,'0x'+'dd'*20) == []
    assert operational_db.unresolved_attempts(Principal(M,31337),G) == []
    confirm_create(operational_db,own)
    assert operational_db.unresolved_attempts(ACTOR,G) == []
