-- Additive Marketplace projection. Catalog lives in a separate read-only database.
CREATE TABLE IF NOT EXISTS bpg_purchase_requests (
    request_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL,
    customer_wallet text NOT NULL CHECK (customer_wallet ~ '^0x[0-9a-f]{40}$'),
    merchant_wallet text NOT NULL CHECK (merchant_wallet ~ '^0x[0-9a-f]{40}$'),
    price_snapshot numeric(78,2) NOT NULL CHECK (price_snapshot > 0),
    product_snapshot jsonb NOT NULL CHECK (jsonb_typeof(product_snapshot) = 'object'),
    idempotency_key text NOT NULL CHECK (btrim(idempotency_key) <> ''),
    status text NOT NULL CHECK (status IN ('PENDING','APPROVED','REJECTED','CANCELLED')),
    order_id uuid,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    decided_at timestamptz,
    UNIQUE (customer_wallet, idempotency_key),
    UNIQUE (request_id, order_id)
);
CREATE INDEX IF NOT EXISTS bpg_purchase_requests_customer_idx
    ON bpg_purchase_requests (customer_wallet, created_at DESC);
CREATE INDEX IF NOT EXISTS bpg_purchase_requests_merchant_idx
    ON bpg_purchase_requests (merchant_wallet, status, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS bpg_purchase_requests_active_product_customer_idx
    ON bpg_purchase_requests (customer_wallet, product_id)
    WHERE status IN ('PENDING','APPROVED');

CREATE TABLE IF NOT EXISTS bpg_marketplace_orders (
    order_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id uuid NOT NULL UNIQUE REFERENCES bpg_purchase_requests(request_id) ON DELETE RESTRICT,
    product_id uuid NOT NULL,
    customer_wallet text NOT NULL CHECK (customer_wallet ~ '^0x[0-9a-f]{40}$'),
    expected_payer text NOT NULL CHECK (expected_payer ~ '^0x[0-9a-f]{40}$'),
    merchant_wallet text NOT NULL CHECK (merchant_wallet ~ '^0x[0-9a-f]{40}$'),
    price_snapshot numeric(78,2) NOT NULL CHECK (price_snapshot > 0),
    product_snapshot jsonb NOT NULL CHECK (jsonb_typeof(product_snapshot) = 'object'),
    status text NOT NULL CHECK (status IN ('AWAITING_INVOICE','AWAITING_PAYMENT','PAID','PAYMENT_REVIEW','CANCELLED')),
    chain_id bigint,
    gateway_address text CHECK (gateway_address IS NULL OR gateway_address ~ '^0x[0-9a-f]{40}$'),
    invoice_id text,
    draft_id uuid,
    actual_payer text CHECK (actual_payer IS NULL OR actual_payer ~ '^0x[0-9a-f]{40}$'),
    verified_tx_hash text CHECK (verified_tx_hash IS NULL OR verified_tx_hash ~ '^0x[0-9a-f]{64}$'),
    payment_review_reason text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (chain_id, gateway_address, invoice_id),
    UNIQUE (draft_id)
);
CREATE INDEX IF NOT EXISTS bpg_marketplace_orders_customer_idx
    ON bpg_marketplace_orders (customer_wallet, created_at DESC);
CREATE INDEX IF NOT EXISTS bpg_marketplace_orders_merchant_idx
    ON bpg_marketplace_orders (merchant_wallet, status, created_at DESC);

CREATE TABLE IF NOT EXISTS bpg_marketplace_reservations (
    reservation_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL,
    request_id uuid NOT NULL UNIQUE REFERENCES bpg_purchase_requests(request_id) ON DELETE RESTRICT,
    order_id uuid NOT NULL UNIQUE REFERENCES bpg_marketplace_orders(order_id) ON DELETE RESTRICT,
    status text NOT NULL CHECK (status IN ('ACTIVE','RELEASED','CONSUMED')),
    reserved_at timestamptz NOT NULL DEFAULT now(),
    released_at timestamptz,
    consumed_at timestamptz,
    release_reason text,
    CHECK ((status = 'ACTIVE' AND released_at IS NULL AND consumed_at IS NULL)
        OR (status = 'RELEASED' AND released_at IS NOT NULL AND consumed_at IS NULL)
        OR (status = 'CONSUMED' AND consumed_at IS NOT NULL AND released_at IS NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS bpg_marketplace_active_product_idx
    ON bpg_marketplace_reservations (product_id) WHERE status = 'ACTIVE';

CREATE OR REPLACE FUNCTION bpg_marketplace_touch_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at := statement_timestamp(); RETURN NEW; END $$;
DROP TRIGGER IF EXISTS bpg_purchase_requests_touch ON bpg_purchase_requests;
CREATE TRIGGER bpg_purchase_requests_touch BEFORE UPDATE ON bpg_purchase_requests
FOR EACH ROW EXECUTE FUNCTION bpg_marketplace_touch_updated_at();
DROP TRIGGER IF EXISTS bpg_marketplace_orders_touch ON bpg_marketplace_orders;
CREATE TRIGGER bpg_marketplace_orders_touch BEFORE UPDATE ON bpg_marketplace_orders
FOR EACH ROW EXECUTE FUNCTION bpg_marketplace_touch_updated_at();

DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['bpg_purchase_requests','bpg_marketplace_orders','bpg_marketplace_reservations'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON TABLE %I FROM PUBLIC', t);
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'bpg_backend') THEN
      EXECUTE format('GRANT SELECT, INSERT, UPDATE ON TABLE %I TO bpg_backend', t);
      IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = current_schema()
                     AND tablename = t AND policyname = t || '_backend_runtime') THEN
        EXECUTE format('CREATE POLICY %I ON %I FOR ALL TO bpg_backend USING (true) WITH CHECK (true)',
          t || '_backend_runtime', t);
      END IF;
    END IF;
  END LOOP;
END $$;
