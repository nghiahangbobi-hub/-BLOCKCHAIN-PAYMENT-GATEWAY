-- Apply after migrations/005_payment_listener_checkpoints.sql as the migration owner.
BEGIN;
SET LOCAL search_path = public, pg_catalog;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'bpg_backend'
                 AND NOT (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls))
     OR EXISTS (SELECT 1 FROM pg_auth_members
                WHERE member = (SELECT oid FROM pg_roles WHERE rolname = 'bpg_backend'))
     OR EXISTS (SELECT 1 FROM pg_class WHERE oid = 'bpg_payment_checkpoints'::regclass
                AND relowner = (SELECT oid FROM pg_roles WHERE rolname = 'bpg_backend')) THEN
    RAISE EXCEPTION 'A restricted backend role is required';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON bpg_payment_checkpoints FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON bpg_payment_checkpoints FROM authenticated;
  END IF;
END $$;
REVOKE ALL ON bpg_payment_checkpoints FROM bpg_backend;
GRANT SELECT, INSERT ON bpg_payment_checkpoints TO bpg_backend;
GRANT UPDATE (next_block, last_block_hash, updated_at) ON bpg_payment_checkpoints TO bpg_backend;
DROP POLICY IF EXISTS bpg_payment_checkpoints_runtime ON bpg_payment_checkpoints;
CREATE POLICY bpg_payment_checkpoints_runtime ON bpg_payment_checkpoints TO bpg_backend
    USING (true) WITH CHECK (true);
COMMIT;
