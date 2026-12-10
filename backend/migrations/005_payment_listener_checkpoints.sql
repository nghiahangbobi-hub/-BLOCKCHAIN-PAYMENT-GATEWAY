CREATE TABLE IF NOT EXISTS bpg_payment_checkpoints (
    chain_id bigint NOT NULL CHECK (chain_id > 0),
    gateway_address text NOT NULL CHECK (gateway_address ~ '^0x[0-9a-f]{40}$'),
    start_block bigint NOT NULL CHECK (start_block >= 0),
    next_block bigint NOT NULL CHECK (next_block >= start_block),
    last_block_hash text CHECK (last_block_hash ~ '^0x[0-9a-f]{64}$'),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (chain_id, gateway_address),
    CHECK ((next_block = start_block) = (last_block_hash IS NULL))
);

ALTER TABLE bpg_payment_checkpoints ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON bpg_payment_checkpoints FROM PUBLIC;
