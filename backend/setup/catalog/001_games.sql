-- Catalog presentation schema, approved for creation by the repository owner.
-- Run 001 -> 002 -> 003 as the migration owner in ONE transaction.
-- Deliberately not part of migrations/: PaymentStore.initialize() scans that folder.
-- Fail on existing objects rather than silently accepting incompatible schemas.
SET LOCAL search_path = public, pg_catalog;

DO $$
BEGIN
    IF NOT pg_try_advisory_xact_lock(hashtext('public'), hashtext('bpg_catalog_setup')) THEN
        RAISE EXCEPTION 'Another catalog setup is running';
    END IF;
    IF to_regclass('public.bpg_catalog_games') IS NOT NULL
       OR to_regclass('public.bpg_catalog_products') IS NOT NULL
       OR to_regclass('public.bpg_catalog_product_images') IS NOT NULL THEN
        RAISE EXCEPTION 'Catalog objects already exist: inspect schema; do not overwrite';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'bpg_backend'
                   AND NOT (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls))
       OR EXISTS (SELECT 1 FROM pg_auth_members
                  WHERE member = (SELECT oid FROM pg_roles WHERE rolname = 'bpg_backend')) THEN
        RAISE EXCEPTION 'An existing restricted bpg_backend role is required';
    END IF;
END $$;

CREATE TABLE public.bpg_catalog_games (
    game_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text NOT NULL UNIQUE CHECK (btrim(code) <> ''),
    name text NOT NULL CHECK (btrim(name) <> ''),
    description text,
    cover_image_url text CHECK (cover_image_url IS NULL OR btrim(cover_image_url) <> ''),
    sort_order integer NOT NULL DEFAULT 0,
    is_active boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (updated_at >= created_at)
);

CREATE FUNCTION public.bpg_catalog_touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
BEGIN
    NEW.updated_at := statement_timestamp();
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.bpg_catalog_touch_updated_at() FROM PUBLIC;

CREATE TRIGGER bpg_catalog_games_updated_at
BEFORE UPDATE ON public.bpg_catalog_games
FOR EACH ROW EXECUTE FUNCTION public.bpg_catalog_touch_updated_at();

ALTER TABLE public.bpg_catalog_games ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.bpg_catalog_games FROM PUBLIC, bpg_backend;
DO $$
DECLARE role_name text;
BEGIN
    FOREACH role_name IN ARRAY ARRAY['anon', 'authenticated'] LOOP
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = role_name) THEN
            EXECUTE format('REVOKE ALL ON TABLE public.bpg_catalog_games FROM %I', role_name);
        END IF;
    END LOOP;
END $$;
GRANT SELECT ON TABLE public.bpg_catalog_games TO bpg_backend;
CREATE POLICY bpg_catalog_games_backend_read ON public.bpg_catalog_games
    FOR SELECT TO bpg_backend USING (true);

COMMENT ON TABLE public.bpg_catalog_games IS
    'Presentation catalog only. Backend reads are granted; Merchant CRUD and publication API remain separate decisions.';
