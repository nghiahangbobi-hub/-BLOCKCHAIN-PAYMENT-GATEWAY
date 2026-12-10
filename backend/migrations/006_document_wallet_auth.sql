-- One-time SIWE challenges and revocable sessions. Only token hashes are stored.
CREATE TABLE IF NOT EXISTS bpg_siwe_challenges (
    nonce text PRIMARY KEY CHECK (nonce ~ '^[A-Za-z0-9]{8,}$'),
    wallet_address text NOT NULL CHECK (wallet_address ~ '^0x[0-9a-f]{40}$'),
    message text NOT NULL,
    expires_at timestamptz NOT NULL,
    consumed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS bpg_siwe_challenges_expiry_idx
    ON bpg_siwe_challenges (expires_at);

CREATE TABLE IF NOT EXISTS bpg_wallet_sessions (
    token_hash text PRIMARY KEY CHECK (token_hash ~ '^[0-9a-f]{64}$'),
    wallet_address text NOT NULL CHECK (wallet_address ~ '^0x[0-9a-f]{40}$'),
    expires_at timestamptz NOT NULL,
    revoked_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS bpg_wallet_sessions_expiry_idx
    ON bpg_wallet_sessions (expires_at);
