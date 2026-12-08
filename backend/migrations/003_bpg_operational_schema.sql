-- BPG Phase 3 | schema MVP | 2026-12-07
-- Prerequisite: unchanged repository migrations 001 and 002.
-- Executed in an enclosing transaction by PaymentStore.initialize().
-- No DROP, TRUNCATE, or changes to existing verified payment columns.

-- Canonical, positive uint256 invoice IDs, persisted as TEXT to match the repo.
-- CASE prevents casting invalid text; leading zeroes are not allowed.
CREATE OR REPLACE FUNCTION bpg_is_invoice_id(value text)
RETURNS boolean LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
AS $$
    SELECT CASE WHEN value ~ '^[1-9][0-9]{0,77}$' THEN
        value::numeric <= 115792089237316195423570985008687907853269984665640564039457584007913129639935
    ELSE false END
$$;

CREATE TABLE IF NOT EXISTS bpg_invoice_drafts (
    draft_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    chain_id bigint NOT NULL CHECK (chain_id > 0),
    gateway_address text NOT NULL CHECK (gateway_address ~ '^0x[0-9a-f]{40}$'),
    merchant_address text NOT NULL CHECK (merchant_address ~ '^0x[0-9a-f]{40}$' AND merchant_address <> '0x0000000000000000000000000000000000000000'),
    order_id text NOT NULL CHECK (order_id <> ''),
    items jsonb NOT NULL CHECK (CASE WHEN jsonb_typeof(items) = 'array' THEN jsonb_array_length(items) > 0 ELSE false END),
    total_amount numeric(78,2) NOT NULL CHECK (total_amount > 0 AND total_amount <= 1157920892373161954235709850086879078532699846656405640394575840079131296399.35),
    exchange_rate numeric(18,2) NOT NULL CHECK (exchange_rate > 0 AND exchange_rate <> 'NaN'::numeric),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (draft_id, chain_id, gateway_address),
    UNIQUE (draft_id, chain_id, gateway_address, merchant_address, order_id, total_amount)
);

CREATE TABLE IF NOT EXISTS bpg_invoice_index (
    chain_id bigint NOT NULL CHECK (chain_id > 0),
    gateway_address text NOT NULL CHECK (gateway_address ~ '^0x[0-9a-f]{40}$'),
    invoice_id text NOT NULL CHECK (bpg_is_invoice_id(invoice_id)),
    draft_id uuid NOT NULL UNIQUE,
    merchant_address text NOT NULL CHECK (merchant_address ~ '^0x[0-9a-f]{40}$'),
    order_id text NOT NULL CHECK (order_id <> ''),
    original_amount numeric(78,2) NOT NULL CHECK (original_amount > 0 AND original_amount <= 1157920892373161954235709850086879078532699846656405640394575840079131296399.35),
    observed_status text NOT NULL CHECK (observed_status IN ('Unpaid','Paid','Withdrawn')),
    observed_block bigint NOT NULL CHECK (observed_block >= 0),
    create_tx_hash text NOT NULL CHECK (create_tx_hash ~ '^0x[0-9a-f]{64}$'),
    created_at timestamptz NOT NULL,
    synced_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (chain_id, gateway_address, invoice_id),
    FOREIGN KEY (draft_id, chain_id, gateway_address, merchant_address, order_id, original_amount)
        REFERENCES bpg_invoice_drafts(draft_id, chain_id, gateway_address, merchant_address, order_id, total_amount)
        ON DELETE RESTRICT,
    UNIQUE (chain_id, gateway_address, merchant_address, order_id)
);
CREATE INDEX IF NOT EXISTS bpg_invoice_index_merchant_idx
    ON bpg_invoice_index (merchant_address, chain_id, gateway_address, created_at DESC);

CREATE TABLE IF NOT EXISTS bpg_transaction_attempts (
    attempt_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    chain_id bigint NOT NULL CHECK (chain_id > 0),
    gateway_address text NOT NULL CHECK (gateway_address ~ '^0x[0-9a-f]{40}$'),
    invoice_id text CHECK (bpg_is_invoice_id(invoice_id)),
    draft_id uuid,
    wallet_address text NOT NULL CHECK (wallet_address ~ '^0x[0-9a-f]{40}$'),
    operation text NOT NULL CHECK (operation IN ('create','approve','pay','withdraw')),
    tx_hash text CHECK (tx_hash ~ '^0x[0-9a-f]{64}$'),
    status text NOT NULL CHECK (status IN ('Pending','Success','Failed','Rejected','Unknown')),
    error_category text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (draft_id, chain_id, gateway_address)
        REFERENCES bpg_invoice_drafts(draft_id, chain_id, gateway_address) ON DELETE RESTRICT,
    CHECK ((operation = 'create' AND draft_id IS NOT NULL) OR
           (operation <> 'create' AND invoice_id IS NOT NULL)),
    CHECK (updated_at >= created_at)
    -- invoice_id intentionally has no FK to index: external invoices may exist.
);
CREATE INDEX IF NOT EXISTS bpg_attempts_invoice_idx
    ON bpg_transaction_attempts (chain_id, gateway_address, invoice_id, created_at DESC);
CREATE INDEX IF NOT EXISTS bpg_attempts_draft_idx ON bpg_transaction_attempts (draft_id);
CREATE INDEX IF NOT EXISTS bpg_attempts_tx_idx ON bpg_transaction_attempts (chain_id, tx_hash) WHERE tx_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS bpg_attempts_unresolved_idx ON bpg_transaction_attempts (updated_at) WHERE status IN ('Pending','Unknown');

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

CREATE TABLE IF NOT EXISTS bpg_merchant_profiles (
    merchant_address text PRIMARY KEY CHECK (merchant_address ~ '^0x[0-9a-f]{40}$'),
    profile_cid text NOT NULL CHECK (btrim(profile_cid) <> ''),
    updated_at timestamptz NOT NULL DEFAULT now()
);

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
CREATE INDEX IF NOT EXISTS bpg_sessions_wallet_idx ON bpg_auth_sessions (wallet_address, chain_id, expires_at) WHERE revoked_at IS NULL;

-- Supabase: browser roles have no intended access. Owner/privileged migration
-- role can administer tables; restricted runtime role is configured separately.
-- RLS does not enforce per-wallet authorization for the shared backend role.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['bpg_verified_payments','bpg_invoice_drafts','bpg_invoice_index',
    'bpg_transaction_attempts','bpg_receipt_handoffs','bpg_invoice_documents',
    'bpg_receipts','bpg_merchant_profiles','bpg_auth_nonces','bpg_auth_sessions']
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON TABLE %I FROM PUBLIC', t);
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
      EXECUTE format('REVOKE ALL ON TABLE %I FROM anon', t);
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
      EXECUTE format('REVOKE ALL ON TABLE %I FROM authenticated', t);
    END IF;
  END LOOP;
END $$;
