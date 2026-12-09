-- EPIC-03-only deployment candidate; derived from migration 003, which stays unchanged.
-- Run as migration owner, with prerequisites 001/002 already present. Review before applying.
-- Deliberately aborts on existing operational objects instead of hiding schema drift.
BEGIN;
SET LOCAL search_path = public, pg_catalog;
SELECT pg_advisory_xact_lock(hashtext('public'), hashtext('bpg_migrations'));
DO $$
BEGIN
  IF to_regclass('public.bpg_verified_payments') IS NULL THEN
    RAISE EXCEPTION 'Prerequisite 001_verified_payments is missing';
  END IF;
  IF (SELECT count(*) FROM information_schema.columns
      WHERE table_schema='public' AND table_name='bpg_verified_payments'
      AND column_name IN ('payment_decimals','original_amount','discount_amount','paid_amount')) <> 4 THEN
    RAISE EXCEPTION 'Prerequisite 002_payment_amounts is missing or incomplete';
  END IF;
  IF to_regclass('public.bpg_invoice_drafts') IS NOT NULL
     OR to_regclass('public.bpg_invoice_index') IS NOT NULL
     OR to_regclass('public.bpg_transaction_attempts') IS NOT NULL
     OR to_regprocedure('public.bpg_is_invoice_id(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'Operational objects already exist: inspect compatibility; do not overwrite';
  END IF;
END $$;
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


-- Only EPIC-03 tables. No documents, Receipt/handoff, Profile or auth objects.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['bpg_verified_payments','bpg_invoice_drafts','bpg_invoice_index','bpg_transaction_attempts']
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC', t);
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN
      EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon', t);
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN
      EXECUTE format('REVOKE ALL ON TABLE public.%I FROM authenticated', t);
    END IF;
  END LOOP;
END $$;
REVOKE ALL ON FUNCTION public.bpg_is_invoice_id(text) FROM PUBLIC;
COMMIT;
