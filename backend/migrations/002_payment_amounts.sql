-- Preserve earlier evidence. Populate amounts only from explicitly scoped history.
ALTER TABLE bpg_verified_payments
    ADD COLUMN IF NOT EXISTS payment_decimals smallint CHECK (payment_decimals = 2),
    ADD COLUMN IF NOT EXISTS original_amount numeric(78, 2) CHECK (original_amount > 0),
    ADD COLUMN IF NOT EXISTS discount_amount numeric(78, 2) CHECK (discount_amount >= 0),
    ADD COLUMN IF NOT EXISTS paid_amount numeric(78, 2) CHECK (paid_amount > 0);
