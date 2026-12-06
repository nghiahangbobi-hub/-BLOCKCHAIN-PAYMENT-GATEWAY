CREATE TABLE IF NOT EXISTS bpg_verified_payments (
    chain_id bigint NOT NULL CHECK (chain_id > 0),
    gateway_address text NOT NULL CHECK (gateway_address ~ '^0x[0-9a-f]{40}$'),
    invoice_id text NOT NULL CHECK (invoice_id <> ''),
    tx_hash text NOT NULL CHECK (tx_hash ~ '^0x[0-9a-f]{64}$'),
    log_index bigint NOT NULL CHECK (log_index >= 0),
    block_number bigint NOT NULL CHECK (block_number >= 0),
    block_hash text NOT NULL CHECK (block_hash ~ '^0x[0-9a-f]{64}$'),
    historical_payment jsonb CHECK (jsonb_typeof(historical_payment) = 'object'),
    recorded_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (chain_id, gateway_address, invoice_id),
    UNIQUE (chain_id, tx_hash, log_index)
);
