-- Run after 002_products.sql as the migration owner, in the same transaction.
SET LOCAL search_path = public, pg_catalog;

CREATE TABLE public.bpg_catalog_product_images (
    image_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES public.bpg_catalog_products(product_id) ON DELETE RESTRICT,
    image_url text NOT NULL CHECK (btrim(image_url) <> ''),
    alt_text text,
    caption text,
    is_primary boolean NOT NULL DEFAULT false,
    sort_order integer NOT NULL DEFAULT 0,
    source_url text,
    usage_note text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (updated_at >= created_at)
);

CREATE UNIQUE INDEX bpg_catalog_product_images_one_primary_idx
    ON public.bpg_catalog_product_images (product_id) WHERE is_primary;
CREATE INDEX bpg_catalog_product_images_order_idx
    ON public.bpg_catalog_product_images (product_id, sort_order, image_id);

CREATE TRIGGER bpg_catalog_product_images_updated_at
BEFORE UPDATE ON public.bpg_catalog_product_images
FOR EACH ROW EXECUTE FUNCTION public.bpg_catalog_touch_updated_at();

ALTER TABLE public.bpg_catalog_product_images ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.bpg_catalog_product_images FROM PUBLIC, bpg_backend;
DO $$
DECLARE role_name text;
BEGIN
    FOREACH role_name IN ARRAY ARRAY['anon', 'authenticated'] LOOP
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = role_name) THEN
            EXECUTE format('REVOKE ALL ON TABLE public.bpg_catalog_product_images FROM %I', role_name);
        END IF;
    END LOOP;
END $$;
GRANT SELECT ON TABLE public.bpg_catalog_product_images TO bpg_backend;
CREATE POLICY bpg_catalog_product_images_backend_read ON public.bpg_catalog_product_images
    FOR SELECT TO bpg_backend USING (true);

COMMENT ON TABLE public.bpg_catalog_product_images IS
    'Public presentation image references, not image bytes or proof of account contents. Storage provider and image usage approval remain separate decisions.';
