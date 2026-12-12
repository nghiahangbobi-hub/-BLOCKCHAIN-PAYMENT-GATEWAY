# Manual Sepolia E2E

Reuse the existing three-contract Sepolia manifest. These scripts never load wallet
keys, sign/send transactions, deploy contracts, or write a remote database.
They require the dependencies in backend/requirements.txt and the dedicated
PostgreSQL/Kubo containers described in the root README (ports 55433/55002).

From the repository root:

```powershell
.\backend\.venv\Scripts\python.exe scripts/sepolia-e2e/prepare.py
```

Prepare checks Sepolia chain 11155111, deployed dependencies, minter role and the
designated Merchant/Customer balances. It creates a fresh local database
`gamevault_sepolia_e2e`, applies existing schema files and writes an ignored
`backend/.env.sepolia-e2e`. It reuses the existing local runtime role without
changing its password/privileges on other databases. Refuses to overwrite an
existing environment; on partial failure inspect/recover it before rerunning.
Public wallet addresses are explicit in prepare.py; use the matching MetaMask
accounts, not the generated Hardhat demo wallets.

Start each command in a separate terminal from backend/:

```powershell
.\.venv\Scripts\python.exe -m dotenv -f .env.sepolia-e2e run -- .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
.\.venv\Scripts\python.exe -m dotenv -f .env.sepolia-e2e run -- .\.venv\Scripts\python.exe -m app.watch_payments --from-block START_BLOCK --interval 5
.\.venv\Scripts\python.exe -m dotenv -f .env.sepolia-e2e run -- .\.venv\Scripts\python.exe -m app.watch_receipts --interval 5
```

Replace START_BLOCK with `block` in docs/local/sepolia-e2e/baseline.json.
Existing listener checkpoints are retained on restart. From frontend/ run
`npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort` (default Sepolia
mode). Do not use gamevault-local mode. Check ports before starting duplicates.

## Acceptance sequence

1. Select BPG Merchant and Ethereum Sepolia in MetaMask, connect at
   `http://127.0.0.1:5173/#/merchant/account` and sign SIWE login. Save a demo
   merchant profile/refund policy using the existing profile page.
2. Create invoice A with the first order ID in baseline.json, one demo line,
   quantity 1 and price 200.00 MyUSD. User reviews and confirms the transaction.
   Verify create receipt/reconciliation and upload the digital invoice document.
3. Open its checkout link, select BPG Customer, connect and sign SIWE. Approve
   only the quoted amount and pay after review. Check paid state, minted NFT,
   document history and download PDF. Refresh to check persisted results.
4. Repeat with order B and price 200.00. With zero starting NFTs A pays 200.00,
   B pays 180.00 at 10%. Contract quote and InvoicePaid are the source of truth.
5. Before withdrawal run verify.py below to capture rejected non-owner eth_call
   (no transaction/gas). Authenticate Account 1 as an outsider and verify private
   invoice/PDF access is denied; verify Merchant and paying Customer can read.
6. Select BPG Merchant and sign in again; withdraw each Paid invoice. Record
   successful receipts, final states and exact token balance changes. Check that
   the UI blocks another payment/withdrawal. Never intentionally send failing
   transactions merely to test authorization.

Collect evidence from the root after each major stage:

```powershell
.\backend\.venv\Scripts\python.exe scripts/sepolia-e2e/verify.py
```

Output is in ignored docs/local/sepolia-e2e/evidence.json; copy stage snapshots
there before collecting later stages if needed. Public RPC failures must be
resolved/retried without marking checks passed. This collector uses read-only
database transactions and public RPC reads, not wallet sessions or private data.
Manual PDF, authenticated RBAC and MetaMask checks remain pending until observed.

Kubo currently runs offline: encrypted invoice/profile/PDF blocks are pinned and
retrievable locally, not certified available to external public IPFS peers. This
does not certify shared Supabase, production hosting, Marketplace or every NFT
tier. Use only free testnet ETH/demo tokens, never real money. Do not commit env,
baseline/evidence, screenshots or personal reports. No new API/ABI is introduced.
