-- EPIC-03-only runtime grants. Run after 001_operational.sql as migration owner.
-- Local file numbers are execution order, not a new agreed project schema version.
BEGIN;
SET LOCAL search_path = public, pg_catalog;
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['bpg_verified_payments','bpg_invoice_drafts','bpg_invoice_index','bpg_transaction_attempts']
  LOOP
    IF to_regclass('public.'||t) IS NULL THEN
      RAISE EXCEPTION 'Required EPIC-03 table is missing: %', t;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_class WHERE oid=to_regclass('public.'||t)
               AND relowner=(SELECT oid FROM pg_roles WHERE rolname='bpg_backend')) THEN
      RAISE EXCEPTION 'Runtime role must not own application tables';
    END IF;
  END LOOP;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='bpg_backend') THEN
    CREATE ROLE bpg_backend NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='bpg_backend'
      AND (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls))
     OR EXISTS (SELECT 1 FROM pg_auth_members WHERE member=(SELECT oid FROM pg_roles WHERE rolname='bpg_backend')) THEN
    RAISE EXCEPTION 'Existing runtime role has privileged flags or role memberships: review separately';
  END IF;
END $$;
GRANT USAGE ON SCHEMA public TO bpg_backend;
GRANT EXECUTE ON FUNCTION public.bpg_is_invoice_id(text) TO bpg_backend;
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['bpg_verified_payments','bpg_invoice_drafts','bpg_invoice_index','bpg_transaction_attempts']
  LOOP
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM bpg_backend', t);
    EXECUTE format('GRANT SELECT, INSERT ON TABLE public.%I TO bpg_backend', t);
    IF t IN ('bpg_verified_payments','bpg_transaction_attempts') THEN
      EXECUTE format('GRANT UPDATE ON TABLE public.%I TO bpg_backend', t);
    END IF;
    EXECUTE format('DROP POLICY IF EXISTS bpg_backend_access ON public.%I', t);
    EXECUTE format('CREATE POLICY bpg_backend_access ON public.%I FOR ALL TO bpg_backend USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;
-- Shared server role: RLS here is NOT per-wallet authorization. SIWE/resource checks remain mandatory.
-- No passwords in SQL/Git. Owner sets password and LOGIN privately after review.
-- Does not revoke pre-existing grants on EPIC-04 objects; review those separately if role was reused.
COMMIT;
