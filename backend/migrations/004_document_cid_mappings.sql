-- EPIC-04 owns durable document-to-CID mappings. Document bytes remain on IPFS;
-- sensitive content must be encrypted by the backend before upload.
CREATE UNIQUE INDEX IF NOT EXISTS bpg_verified_payments_receipt_source_uq
    ON bpg_verified_payments (chain_id, gateway_address, invoice_id, tx_hash);

CREATE TABLE IF NOT EXISTS bpg_document_cid_mappings (
    mapping_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    document_type text NOT NULL CHECK (
        document_type IN ('invoice', 'receipt', 'merchant_profile')
    ),
    chain_id bigint NOT NULL CHECK (chain_id > 0),
    gateway_address text NOT NULL CHECK (
        gateway_address ~ '^0x[0-9a-f]{40}$'
    ),
    invoice_id text,
    merchant_address text NOT NULL CHECK (
        merchant_address ~ '^0x[0-9a-f]{40}$'
    ),
    customer_address text CHECK (
        customer_address IS NULL OR customer_address ~ '^0x[0-9a-f]{40}$'
    ),
    source_tx_hash text CHECK (
        source_tx_hash IS NULL OR source_tx_hash ~ '^0x[0-9a-f]{64}$'
    ),
    cid text NOT NULL CHECK (length(btrim(cid)) > 0),
    metadata jsonb NOT NULL CONSTRAINT bpg_document_cid_metadata_contract_ck CHECK (
        jsonb_typeof(metadata) = 'object'
        AND metadata ?& ARRAY['schema_version', 'media_type', 'encryption']
        AND metadata - ARRAY['schema_version', 'media_type', 'encryption'] = '{}'::jsonb
        AND metadata->'schema_version' = '1'::jsonb
        AND metadata->>'media_type' IN ('application/json', 'application/pdf')
        AND metadata->>'encryption' IN ('A256GCM-v1', 'mixed-public-private-v1')
        AND (
            (document_type = 'invoice'
                AND metadata->>'media_type' = 'application/json'
                AND metadata->>'encryption' = 'A256GCM-v1')
            OR
            (document_type = 'receipt'
                AND metadata->>'media_type' = 'application/pdf'
                AND metadata->>'encryption' = 'A256GCM-v1')
            OR
            (document_type = 'merchant_profile'
                AND metadata->>'media_type' = 'application/json'
                AND metadata->>'encryption' = 'mixed-public-private-v1')
        )
    ),
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (
        (document_type = 'merchant_profile' AND invoice_id IS NULL
            AND customer_address IS NULL AND source_tx_hash IS NULL)
        OR
        (document_type = 'invoice' AND invoice_id IS NOT NULL AND length(btrim(invoice_id)) > 0
            AND customer_address IS NULL AND source_tx_hash IS NULL)
        OR
        (document_type = 'receipt' AND invoice_id IS NOT NULL AND length(btrim(invoice_id)) > 0
            AND customer_address IS NOT NULL AND source_tx_hash IS NOT NULL)
    ),
    FOREIGN KEY (chain_id, gateway_address, invoice_id, source_tx_hash)
        REFERENCES bpg_verified_payments (chain_id, gateway_address, invoice_id, tx_hash)
);

-- One canonical CID per document identity. The type is part of the Invoice
-- identity so its Invoice and Receipt can each have a mapping.
CREATE UNIQUE INDEX IF NOT EXISTS bpg_document_cid_invoice_identity_uq
    ON bpg_document_cid_mappings (document_type, chain_id, gateway_address, invoice_id)
    WHERE document_type IN ('invoice', 'receipt');

CREATE UNIQUE INDEX IF NOT EXISTS bpg_document_cid_merchant_profile_uq
    ON bpg_document_cid_mappings (chain_id, gateway_address, merchant_address)
    WHERE document_type = 'merchant_profile';

CREATE INDEX IF NOT EXISTS bpg_document_cid_merchant_lookup_idx
    ON bpg_document_cid_mappings (merchant_address, document_type, created_at DESC);

CREATE INDEX IF NOT EXISTS bpg_document_cid_customer_receipts_idx
    ON bpg_document_cid_mappings (customer_address, created_at DESC)
    WHERE document_type = 'receipt';
