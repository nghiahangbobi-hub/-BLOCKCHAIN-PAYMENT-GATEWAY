# EPIC-03 application DB deployment candidate

**Status 09/12/2026: applied to the configured application DB with user authorization. Runtime login, narrow grants, RLS and TLS verify-full passed postflight. The preparation/preflight notes below are historical; see the deployment record at the end.**

Prepared 09/12/2026 for BPG-15/17/18 and BPG-33/36. Business timing follows the user's accepted Option 2: immutable items/R snapshot and create attempt commit together before signing. File numbers here are local execution order, not a newly agreed shared schema version.

## Scope and current preflight

The application DB was inspected **read-only** on 09/12/2026:

- All required 001/002 column names were present; original/discount/paid amounts were NUMERIC(78,2).
- The three operational tables and `bpg_is_invoice_id(text)` were absent.
- The configured connection had BYPASSRLS; `bpg_backend` did not exist.
- No application table, data, role or private `.env` credential was changed during preparation.

This candidate derives the three operational tables and indexes from unchanged `migrations/003_bpg_operational_schema.sql`. It creates no Invoice document, Receipt/handoff, Profile, nonce or session table. Existing verified payment columns and historical values are retained, including legacy text invoice IDs. The new uint256 helper applies to new index/attempt identifiers only.

## Review and execution order

1. Review target database/schema and existing DDL/grants using [inspect.sql](inspect.sql). Arrange the owner's backup/restore procedure before actual deployment; its operational details are not certified here.
2. Confirm migrations 001/002 are already compatible. Do not rerun broader initialization as a substitute for this review.
3. Apply [001_operational.sql](001_operational.sql) using the migration owner. It wraps DDL in one transaction, enables RLS and removes browser/PUBLIC table access only within EPIC-03. It aborts if any target operational object/helper already exists; inspect drift rather than overwrite or drop it.
4. Apply [002_runtime_access.sql](002_runtime_access.sql). It creates `bpg_backend` as NOLOGIN/non-privileged, or refuses privileged flags/memberships/ownership on an existing role. It grants SELECT/INSERT on four EPIC-03 tables and UPDATE only on verified payments/attempts. No DELETE/DDL or grants to EPIC-04 tables are introduced.
5. Owner privately provisions password/LOGIN and verifies TLS/connection details. Put the restricted runtime DSN in `backend/.env` as PAYMENT_DATABASE_URL. Do not copy migration credentials into the runtime or frontend. These credentials have **not** been created or changed by this preparation.
6. Re-run metadata inspection and `python -m app.check_persistence` using the actual runtime connection. Check table owner, RLS, grants, constraints and required UPDATE permissions, not merely table existence.

Execute only the two reviewed files explicitly. **Do not run `python -m app.payment_store` or `PaymentStore.initialize()` against the application DB for this step**: it currently loops through all migration files, including the combined 003 with EPIC-04 objects. `004_backend_access.sql` likewise grants access to multiple Epics and is not this narrow deployment script. All original scripts remain unchanged.

If either candidate fails, its enclosing transaction rolls back. There is no automatic destructive down script after commit; the owner must review any subsequent change. Existing objects are never dropped to make preparation pass. The runtime role's shared RLS policy permits server operations, not per-wallet authorization: EPIC-04 SIWE/resource checks remain mandatory.

## Validation evidence and remaining work

193 backend tests passed on an isolated disposable PostgreSQL 17 server, including three deployment-candidate tests:

- Preserve an existing legacy verified payment and create only the four total EPIC-03 tables.
- Use the restricted role for atomic prepare/recovery, denying snapshot/index UPDATE and attempt DELETE.
- Abort on a partially existing incompatible operational schema without replacing it or changing its data.

No schema SQL was executed on the application database. Application post-deployment writes, role login, Supabase pooler/TLS behavior, wallet Auth and Sepolia E2E remain unverified. This is a reviewable deployment candidate, not BPG-15/17/18 acceptance or Q-10 closure.

To reproduce the SQL tests, set BPG_TEST_DATABASE_URL and BPG_TEST_ROLE_SETUP=1 **only for a disposable PostgreSQL server**, then run `python -m pytest -q tests/test_epic03_deployment.py`. Tests create/drop random test databases and a restricted test role; never use the application's DSN for them.

## Deployment record — 09/12/2026

Applied the reviewed 001_operational and 002_runtime_access bodies inside one owner transaction after a metadata/data backup. Added only the three operational tables and helper; retained all verified-payment rows and other public tables. Backup/result files are machine-local under ignored docs/local/db-deployment-backups/20261209T110334Z-* and contain no DSN/password.

Created bpg_backend, provisioned LOGIN with a generated password and SCRAM verifier, and verified a new connection. Its grants match the narrow script: no UPDATE on draft/index, no DELETE/TRUNCATE/REFERENCES/TRIGGER, no ownership/superuser/BYPASSRLS. All four EPIC-03 tables have RLS enabled. Helper checks and R NUMERIC(18,2) passed; constraints/indexes exist.

PAYMENT_DATABASE_URL in private backend/.env now uses this runtime credential. The previous owner credential is retained only as PAYMENT_MIGRATION_DATABASE_URL in the same ignored file; the application does not read it as a fallback. Both connections were verified with sslmode=verify-full and the official public Supabase CA at backend/certs/prod-ca-2021.crt. No password/DSN was printed or committed. Restart existing backend processes to reload the changed environment.

check_persistence returned ready_for_runtime_review with no missing tables/insufficient basic access and no runtime superuser/BYPASSRLS. Postflight was read-only: no application sample rows, wallet transactions or Auth bypass. The 193 isolated SQL/backend tests remain separate evidence, not an application DML/E2E test. Auth/resource integration from EPIC-04 and pre-hash release policy are still outstanding.
