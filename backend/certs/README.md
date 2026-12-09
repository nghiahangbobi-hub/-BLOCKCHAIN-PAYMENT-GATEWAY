# Supabase database CA

`prod-ca-2021.crt` is a public CA certificate, not a private key or credential.

Downloaded on 09/12/2026 from the certificate link in [Supabase's official documentation](https://supabase.com/docs/guides/integrations/build-a-supabase-oauth-integration/database-token-access-for-trusted-partners#step-4-connect):

https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt

SHA-256 certificate fingerprint: `807025ad50d4ed219d2c9c7d299c004f824eb00cf7f65afef607d07b72e6cafa`.

Both configured DB connections were verified with this CA, `sslmode=verify-full` and hostname validation. The absolute `sslrootcert` path is private local configuration in `backend/.env`; update that path if the checkout moves. No system-wide trust store was modified. Certificate replacement must come from the official provider; do not disable verification to work around certificate errors.
