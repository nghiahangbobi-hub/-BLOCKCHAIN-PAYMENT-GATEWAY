-- Run as migration owner after EPIC-03 runtime-role setup.
BEGIN;
SET LOCAL search_path = public, pg_catalog;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'bpg_backend'
                 AND NOT (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls))
     OR EXISTS (SELECT 1 FROM pg_auth_members
                WHERE member = (SELECT oid FROM pg_roles WHERE rolname = 'bpg_backend')) THEN
    RAISE EXCEPTION 'A restricted EPIC-03 runtime role is required';
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS bpg_auth_nonces (
    nonce text PRIMARY KEY CHECK (nonce ~ '^[a-zA-Z0-9]{8,}$'),
    wallet_address text NOT NULL CHECK (wallet_address ~ '^0x[0-9a-f]{40}$'),
    chain_id bigint NOT NULL CHECK (chain_id > 0),
    domain text NOT NULL CHECK (domain <> ''),
    uri text NOT NULL CHECK (uri <> ''),
    issued_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    consumed_at timestamptz,
    CHECK (expires_at = issued_at + interval '5 minutes'),
    CHECK (consumed_at IS NULL OR (consumed_at >= issued_at AND consumed_at < expires_at))
);
CREATE INDEX IF NOT EXISTS bpg_nonces_expiry_idx ON bpg_auth_nonces (expires_at) WHERE consumed_at IS NULL;

CREATE TABLE IF NOT EXISTS bpg_auth_sessions (
    token_hash text PRIMARY KEY CHECK (token_hash ~ '^[0-9a-f]{64}$'),
    wallet_address text NOT NULL CHECK (wallet_address ~ '^0x[0-9a-f]{40}$'),
    chain_id bigint NOT NULL CHECK (chain_id > 0),
    issued_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    revoked_at timestamptz,
    CHECK (expires_at = issued_at + interval '60 minutes'),
    CHECK (revoked_at IS NULL OR revoked_at >= issued_at)
);
CREATE INDEX IF NOT EXISTS bpg_sessions_wallet_idx ON bpg_auth_sessions (wallet_address, chain_id, expires_at)
    WHERE revoked_at IS NULL;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['bpg_auth_nonces', 'bpg_auth_sessions'] LOOP
    IF EXISTS (SELECT 1 FROM pg_class WHERE oid = to_regclass(t)
               AND relowner = (SELECT oid FROM pg_roles WHERE rolname = 'bpg_backend')) THEN
      RAISE EXCEPTION 'Auth tables must be owned by the migration role';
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
    EXECUTE format('DROP POLICY IF EXISTS bpg_siwe_runtime ON %I', t);
    EXECUTE format('CREATE POLICY bpg_siwe_runtime ON %I TO bpg_backend USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;
GRANT UPDATE (consumed_at) ON bpg_auth_nonces TO bpg_backend;
GRANT UPDATE (revoked_at) ON bpg_auth_sessions TO bpg_backend;
COMMIT;
