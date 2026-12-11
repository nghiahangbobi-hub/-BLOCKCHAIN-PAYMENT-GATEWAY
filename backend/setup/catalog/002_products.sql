-- Run after 001_games.sql as the migration owner, in the same transaction.
SET LOCAL search_path = public, pg_catalog;

CREATE TABLE public.bpg_catalog_products (
    product_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    game_id uuid NOT NULL REFERENCES public.bpg_catalog_games(game_id) ON DELETE RESTRICT,
    code text NOT NULL CHECK (btrim(code) <> ''),
    name text NOT NULL CHECK (btrim(name) <> ''),
    description text,
    merchant_address text CHECK (merchant_address IS NULL OR
        (merchant_address ~ '^0x[0-9a-f]{40}$'
         AND merchant_address <> '0x0000000000000000000000000000000000000000')),
    price_myusd numeric(78,2) NOT NULL CHECK (
        price_myusd > 0 AND
        price_myusd <= 1157920892373161954235709850086879078532699846656405640394575840079131296399.35
    ),
    attributes jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(attributes) = 'object'),
    is_active boolean NOT NULL DEFAULT false,
    is_demo boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (updated_at >= created_at),
    -- Matches current UI deep links: game code + product code; no marketplace identity is introduced.
    UNIQUE (game_id, code)
);

CREATE INDEX bpg_catalog_products_listing_idx
    ON public.bpg_catalog_products (game_id, is_active, created_at DESC, product_id);

CREATE TRIGGER bpg_catalog_products_updated_at
BEFORE UPDATE ON public.bpg_catalog_products
FOR EACH ROW EXECUTE FUNCTION public.bpg_catalog_touch_updated_at();

ALTER TABLE public.bpg_catalog_products ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.bpg_catalog_products FROM PUBLIC, bpg_backend;
DO $$
DECLARE role_name text;
BEGIN
    FOREACH role_name IN ARRAY ARRAY['anon', 'authenticated'] LOOP
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = role_name) THEN
            EXECUTE format('REVOKE ALL ON TABLE public.bpg_catalog_products FROM %I', role_name);
        END IF;
    END LOOP;
END $$;
GRANT SELECT ON TABLE public.bpg_catalog_products TO bpg_backend;
CREATE POLICY bpg_catalog_products_backend_read ON public.bpg_catalog_products
    FOR SELECT TO bpg_backend USING (true);

COMMENT ON COLUMN public.bpg_catalog_products.merchant_address IS
    'Optional metadata, not proof of ownership or permission to modify a listing. Merchant CRUD authorization remains TBD.';
COMMENT ON COLUMN public.bpg_catalog_products.price_myusd IS
    'Listing price only, in MyUSD with two stored decimals; does not replace an invoice/quote/payment snapshot. Reject overprecision before casting to NUMERIC.';
COMMENT ON COLUMN public.bpg_catalog_products.attributes IS
    'Game-specific presentation attributes. Field names and per-game validation remain TBD; no game credentials are stored.';
COMMENT ON TABLE public.bpg_catalog_products IS
    'No stock, reservation, delivery or sold/payment automation. Existing invoice and transaction tables are unchanged.';
