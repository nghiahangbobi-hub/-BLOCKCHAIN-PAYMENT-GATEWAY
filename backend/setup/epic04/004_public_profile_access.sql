-- Apply after migration 004, as the owner. This remains a server-only table.
GRANT UPDATE (public_store_name) ON bpg_merchant_profiles TO bpg_backend;
