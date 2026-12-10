-- Existing merchant names stay private. A new upload can explicitly publish only the store name.
ALTER TABLE bpg_merchant_profiles
    ADD COLUMN IF NOT EXISTS public_store_name text CHECK (btrim(public_store_name) <> '');

CREATE INDEX IF NOT EXISTS bpg_verified_payments_customer_history_idx
    ON bpg_verified_payments (chain_id, lower(historical_payment ->> 'customer'), recorded_at DESC);
