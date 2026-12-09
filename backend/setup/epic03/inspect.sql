-- Read-only pre/postflight. Contains metadata only; no rows, secrets or credential output.
BEGIN READ ONLY;
SELECT current_database() AS database_name, current_schema() AS schema_name, current_user AS connection_role;
SELECT rolname, rolsuper, rolcreatedb, rolcreaterole, rolreplication, rolbypassrls, rolcanlogin
FROM pg_roles WHERE rolname IN (current_user,'bpg_backend');
SELECT c.relname, pg_get_userbyid(c.relowner) AS owner, c.relrowsecurity
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='public' AND c.relkind='r'
AND c.relname IN ('bpg_verified_payments','bpg_invoice_drafts','bpg_invoice_index','bpg_transaction_attempts');
SELECT table_name,column_name,data_type,is_nullable,numeric_precision,numeric_scale
FROM information_schema.columns WHERE table_schema='public'
AND table_name IN ('bpg_verified_payments','bpg_invoice_drafts','bpg_invoice_index','bpg_transaction_attempts')
ORDER BY table_name,ordinal_position;
SELECT c.conname,pg_get_constraintdef(c.oid) AS definition
FROM pg_constraint c WHERE c.conrelid IN (
to_regclass('public.bpg_verified_payments'),to_regclass('public.bpg_invoice_drafts'),
to_regclass('public.bpg_invoice_index'),to_regclass('public.bpg_transaction_attempts'));
SELECT tablename,policyname,roles,cmd,qual,with_check FROM pg_policies
WHERE schemaname='public' AND tablename IN ('bpg_verified_payments','bpg_invoice_drafts','bpg_invoice_index','bpg_transaction_attempts');
SELECT table_name,grantee,privilege_type FROM information_schema.table_privileges WHERE table_schema='public'
AND grantee IN ('bpg_backend','PUBLIC','anon','authenticated')
AND table_name IN ('bpg_verified_payments','bpg_invoice_drafts','bpg_invoice_index','bpg_transaction_attempts');
ROLLBACK;
