-- Replace the initial shape-only metadata check with the v1 safe metadata set.
DO $migration$
BEGIN
    ALTER TABLE bpg_document_cid_mappings
        DROP CONSTRAINT IF EXISTS bpg_document_cid_mappings_metadata_check;
    ALTER TABLE bpg_document_cid_mappings
        DROP CONSTRAINT IF EXISTS bpg_document_cid_metadata_contract_ck;
    ALTER TABLE bpg_document_cid_mappings
        DROP CONSTRAINT IF EXISTS bpg_document_cid_metadata_v1_ck;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conrelid = 'bpg_document_cid_mappings'::regclass
          AND conname = 'bpg_document_cid_metadata_v2_ck'
    ) THEN
        ALTER TABLE bpg_document_cid_mappings
            ADD CONSTRAINT bpg_document_cid_metadata_v2_ck CHECK (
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
            );
    END IF;
END;
$migration$;
