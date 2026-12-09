-- Run separately as migration administrator in the public schema after 003.
-- Role is NOLOGIN initially: set a strong password privately, then enable LOGIN.
-- Do not use this role to execute migrations or expose its credentials to React.
BEGIN;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'bpg_backend') THEN
    CREATE ROLE bpg_backend NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'bpg_backend' AND (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls)) THEN
    RAISE EXCEPTION 'bpg_backend must be a restricted role';
  END IF;
END $$;
GRANT USAGE ON SCHEMA public TO bpg_backend;
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['bpg_verified_payments','bpg_invoice_drafts','bpg_invoice_index',
    'bpg_transaction_attempts','bpg_receipt_handoffs','bpg_invoice_documents','bpg_receipts',
    'bpg_merchant_profiles','bpg_auth_nonces','bpg_auth_sessions']
  LOOP
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM bpg_backend', t);
    -- The role may read and insert only in immutable drafts and invoice docs.
    -- For the other tables update supports current backend store and new workflows.
    EXECUTE format('GRANT SELECT, INSERT ON TABLE public.%I TO bpg_backend', t);
    IF t NOT IN ('bpg_invoice_drafts','bpg_invoice_documents') THEN
      EXECUTE format('GRANT UPDATE ON TABLE public.%I TO bpg_backend', t);
    END IF;
    EXECUTE format('DROP POLICY IF EXISTS bpg_backend_access ON public.%I', t);
    EXECUTE format('CREATE POLICY bpg_backend_access ON public.%I FOR ALL TO bpg_backend USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;
-- UPDATE permissions on mutable records do not constitute wallet authorization.
-- No DELETE grants: retention/cleanup via a separately authorized job later.
COMMIT;
