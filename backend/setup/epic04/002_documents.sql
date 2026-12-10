-- BPG-19 only. Apply as migration owner after EPIC-03 and SIWE setup.
BEGIN;
SET LOCAL search_path = public, pg_catalog;

CREATE TABLE IF NOT EXISTS bpg_invoice_documents (
    chain_id bigint NOT NULL,
    gateway_address text NOT NULL,
    invoice_id text NOT NULL,
    invoice_cid text NOT NULL CHECK (btrim(invoice_cid) <> ''),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (chain_id, gateway_address, invoice_id),
    FOREIGN KEY (chain_id, gateway_address, invoice_id)
        REFERENCES bpg_invoice_index(chain_id, gateway_address, invoice_id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS bpg_merchant_profiles (
    merchant_address text PRIMARY KEY CHECK (merchant_address ~ '^0x[0-9a-f]{40}$'),
    profile_cid text NOT NULL CHECK (btrim(profile_cid) <> ''),
    updated_at timestamptz NOT NULL DEFAULT now()
);

DO $$
DECLARE t text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'bpg_backend'
                 AND NOT (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls))
     OR EXISTS (SELECT 1 FROM pg_auth_members
                WHERE member = (SELECT oid FROM pg_roles WHERE rolname = 'bpg_backend')) THEN
    RAISE EXCEPTION 'A restricted backend role is required';
  END IF;
  FOREACH t IN ARRAY ARRAY['bpg_invoice_documents', 'bpg_merchant_profiles'] LOOP
    IF EXISTS (SELECT 1 FROM pg_class WHERE oid = to_regclass(t)
               AND relowner = (SELECT oid FROM pg_roles WHERE rolname = 'bpg_backend')) THEN
      RAISE EXCEPTION 'Document tables must be owned by the migration role';
    END IF;
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON %I FROM PUBLIC, bpg_backend', t);
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
      EXECUTE format('REVOKE ALL ON %I FROM anon', t);
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
      EXECUTE format('REVOKE ALL ON %I FROM authenticated', t);
    END IF;
    EXECUTE format('GRANT SELECT, INSERT ON %I TO bpg_backend', t);
    EXECUTE format('DROP POLICY IF EXISTS bpg_documents_runtime ON %I', t);
    EXECUTE format('CREATE POLICY bpg_documents_runtime ON %I TO bpg_backend USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;
GRANT UPDATE (profile_cid, updated_at) ON bpg_merchant_profiles TO bpg_backend;
COMMIT;
