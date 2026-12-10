-- BPG-20/BPG-34 only. Apply as migration owner after EPIC-03.
BEGIN;
SET LOCAL search_path = public, pg_catalog;

CREATE TABLE IF NOT EXISTS bpg_receipts (
    receipt_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    chain_id bigint NOT NULL,
    gateway_address text NOT NULL,
    invoice_id text NOT NULL CHECK (bpg_is_invoice_id(invoice_id)),
    receipt_cid text CHECK (btrim(receipt_cid) <> ''),
    created_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz,
    FOREIGN KEY (chain_id, gateway_address, invoice_id)
        REFERENCES bpg_verified_payments(chain_id, gateway_address, invoice_id) ON DELETE RESTRICT,
    UNIQUE (chain_id, gateway_address, invoice_id),
    UNIQUE (chain_id, gateway_address, invoice_id, receipt_id, receipt_cid),
    CHECK ((receipt_cid IS NULL AND completed_at IS NULL) OR
           (receipt_cid IS NOT NULL AND completed_at IS NOT NULL AND completed_at >= created_at))
);

CREATE TABLE IF NOT EXISTS bpg_receipt_handoffs (
    chain_id bigint NOT NULL,
    gateway_address text NOT NULL,
    invoice_id text NOT NULL CHECK (bpg_is_invoice_id(invoice_id)),
    requested_at timestamptz NOT NULL DEFAULT now(),
    last_attempt_at timestamptz,
    last_error text,
    receipt_id_ref uuid,
    receipt_cid_ref text,
    completed_at timestamptz,
    PRIMARY KEY (chain_id, gateway_address, invoice_id),
    FOREIGN KEY (chain_id, gateway_address, invoice_id)
        REFERENCES bpg_verified_payments(chain_id, gateway_address, invoice_id) ON DELETE RESTRICT,
    FOREIGN KEY (chain_id, gateway_address, invoice_id, receipt_id_ref, receipt_cid_ref)
        REFERENCES bpg_receipts(chain_id, gateway_address, invoice_id, receipt_id, receipt_cid) ON DELETE RESTRICT,
    CHECK ((receipt_id_ref IS NULL AND receipt_cid_ref IS NULL AND completed_at IS NULL) OR
           (receipt_id_ref IS NOT NULL AND receipt_cid_ref IS NOT NULL AND completed_at IS NOT NULL AND completed_at >= requested_at)),
    CHECK (last_attempt_at IS NULL OR last_attempt_at >= requested_at)
);
CREATE INDEX IF NOT EXISTS bpg_handoffs_pending_idx ON bpg_receipt_handoffs (requested_at) WHERE completed_at IS NULL;

DO $$
DECLARE t text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'bpg_backend'
                 AND NOT (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls))
     OR EXISTS (SELECT 1 FROM pg_auth_members
                WHERE member = (SELECT oid FROM pg_roles WHERE rolname = 'bpg_backend')) THEN
    RAISE EXCEPTION 'A restricted backend role is required';
  END IF;
  FOREACH t IN ARRAY ARRAY['bpg_receipts', 'bpg_receipt_handoffs'] LOOP
    IF EXISTS (SELECT 1 FROM pg_class WHERE oid = to_regclass(t)
               AND relowner = (SELECT oid FROM pg_roles WHERE rolname = 'bpg_backend')) THEN
      RAISE EXCEPTION 'Receipt tables must be owned by the migration role';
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
    EXECUTE format('DROP POLICY IF EXISTS bpg_receipts_runtime ON %I', t);
    EXECUTE format('CREATE POLICY bpg_receipts_runtime ON %I TO bpg_backend USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;
GRANT UPDATE (receipt_cid, completed_at) ON bpg_receipts TO bpg_backend;
GRANT UPDATE (last_attempt_at, last_error, receipt_id_ref, receipt_cid_ref, completed_at)
    ON bpg_receipt_handoffs TO bpg_backend;
COMMIT;
