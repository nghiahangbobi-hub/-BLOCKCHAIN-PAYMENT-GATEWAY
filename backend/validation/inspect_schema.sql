-- Read-only verification in Supabase SQL Editor after migrations.
SELECT table_name, count(*) AS column_count
FROM information_schema.columns
WHERE table_schema='public' AND table_name IN (
'bpg_verified_payments','bpg_invoice_drafts','bpg_invoice_index','bpg_transaction_attempts',
'bpg_receipt_handoffs','bpg_invoice_documents','bpg_receipts','bpg_merchant_profiles','bpg_auth_nonces','bpg_auth_sessions')
GROUP BY table_name ORDER BY table_name;

SELECT c.relname AS table_name, c.relrowsecurity AS rls_enabled
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='public' AND c.relkind='r' AND c.relname LIKE 'bpg_%' ORDER BY 1;

SELECT t.relname AS table_name, c.conname, pg_get_constraintdef(c.oid) AS definition
FROM pg_constraint c JOIN pg_class t ON t.oid=c.conrelid JOIN pg_namespace n ON n.oid=t.relnamespace
WHERE n.nspname='public' AND t.relname LIKE 'bpg_%' ORDER BY 1,2;

SELECT tablename, indexname FROM pg_indexes WHERE schemaname='public' AND tablename LIKE 'bpg_%' ORDER BY 1,2;
