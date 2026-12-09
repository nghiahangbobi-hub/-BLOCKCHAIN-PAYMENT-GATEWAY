"""Read-only readiness of the configured application DB; never migrates or tests writes."""

import json
import os
from pathlib import Path

import psycopg
from dotenv import load_dotenv

TABLES = ('bpg_verified_payments', 'bpg_invoice_drafts', 'bpg_invoice_index', 'bpg_transaction_attempts')


def inspect(conn):
    role = conn.execute('SELECT rolsuper, rolbypassrls FROM pg_roles WHERE rolname=current_user').fetchone()
    missing, insufficient = [], []
    for name in TABLES:
        if conn.execute('SELECT to_regclass(%s)', (name,)).fetchone()[0] is None:
            missing.append(name)
        elif not conn.execute("SELECT has_table_privilege(current_user,%s,'SELECT') AND has_table_privilege(current_user,%s,'INSERT')",
                              (name, name)).fetchone()[0]:
            insufficient.append(name)
    ready = not (missing or insufficient or role[0] or role[1])
    return {'status': 'ready_for_runtime_review' if ready else 'not_ready', 'missing_tables': missing,
            'insufficient_table_access': insufficient, 'runtime_superuser': role[0], 'runtime_bypassrls': role[1]}


def main():
    load_dotenv(Path(__file__).resolve().parents[1] / '.env')
    if not os.getenv('PAYMENT_DATABASE_URL'):
        print(json.dumps({'status': 'not_configured', 'missing': ['PAYMENT_DATABASE_URL']}))
        return 1
    try:
        with psycopg.connect(os.environ['PAYMENT_DATABASE_URL'], connect_timeout=8,
                             options='-c default_transaction_read_only=on') as conn:
            result = inspect(conn)
        print(json.dumps(result))
        return int(result['status'] != 'ready_for_runtime_review')
    except Exception:
        print(json.dumps({'status': 'unavailable', 'message': 'Check private DB connection and role configuration'}))
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
