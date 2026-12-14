# Backend EPIC-03 — BPG-17 reader và BPG-15 draft

## Catalog SQL — 3 presentation tables

Apply [001_games.sql](setup/catalog/001_games.sql),
[002_products.sql](setup/catalog/002_products.sql) and
[003_product_images.sql](setup/catalog/003_product_images.sql), in that order,
as the migration owner in **one explicit transaction**. These files have no
BEGIN/COMMIT wrappers so the caller can commit/roll back the complete bundle.
They are under `setup/catalog/`, outside the payment migration auto-loader.
Existing catalog objects cause an error; inspect them instead of rerunning blindly.

The tables store games, listings and image references. Game codes are unique;
product codes are unique within a game, matching current UI deep links. Foreign
keys use RESTRICT to avoid accidental deletion; no deletion workflow is defined.
New games/products default to inactive and products default to demo data. Each
product may have at most one primary image. Updates maintain `updated_at` through
catalog-only triggers. No catalog data is seeded by this setup.

`bpg_backend` receives SELECT only, with RLS enabled. Browser roles receive no
direct access. The backend can read inactive rows for future server-side handling;
this is not per-wallet authorization or a public listing endpoint. Merchant CRUD,
publication/deletion flows, per-game attribute schemas and image storage remain
TBD. No credential, inventory or payment/sold automation is introduced.

Prices use the existing NUMERIC(78,2)/MyUSD range, and are presentation prices,
not invoice/quote evidence. PostgreSQL rounds input when casting to NUMERIC scale 2;
future write validation must reject overprecision before that cast. Existing
invoice snapshots remain independent. This setup does not connect the catalog UI/API.

## Catalog on Supabase - deployed 11/12/2026

The three catalog tables above are now deployed in the configured Supabase
application database, schema `public`. The reviewed SQL files were applied in
order and the existing local demo dataset copied in the **same owner transaction**:
2 games (`tft`, `gta6`), 18 products (12 TFT, 6 GTA6), and 18 primary image rows.
The copy preserves local IDs, timestamps, descriptions and exact Decimal prices.
No existing table or catalog object was overwritten.

Products `TFT-DEMO-001` through `TFT-DEMO-012` and `GTA6-DEMO-001` through
`GTA6-DEMO-006` remain active demo data with `merchant_address=NULL`,
`attributes={}` and illustrative two-decimal prices. Images use the existing
`frontend/public/catalog/tft-royal-pengu.png` and `gta-cover.png` files via
`/catalog/...` URLs, relative to the frontend origin. Deploy these public assets
with the frontend. They are illustrations, not proof of account contents;
`source_url=NULL`, and their source/usage rights have not been verified.

Postcommit verification used both the owner and a fresh `bpg_backend` connection
over TLS with `verify-full`: all 38 rows matched the local snapshot, including
IDs and timestamps; FK links, prices, flags, primary images, RLS and grants passed.
`bpg_backend` has SELECT only on these three tables. `anon` and `authenticated`
have no direct catalog access. Noncatalog table ownership, ACLs and RLS metadata
were preserved; no invoice or payment data was copied.

The temporary local seed script, its tests, its owner env file and old seed
commands were removed. No recurring sync or seed process was configured.
A data-only source snapshot and sanitized deployment result are retained outside
Git under `docs/local/catalog-supabase-20261211/`. Do not rerun the schema scripts
against existing tables or add these private deployment artifacts to Git.

## Catalog API and frontend - integrated 11/12/2026

The storefront now reads Supabase through public read-only backend routes. Set
`CATALOG_DATABASE_URL` privately to the restricted Supabase `bpg_backend` DSN,
with TLS `sslmode=verify-full` and the configured CA. This variable is explicit:
the application never falls back to `PAYMENT_DATABASE_URL`, migration-owner
credentials or mock catalog data. Remote connections without verified TLS and
owner roles are rejected. Each catalog request uses a read-only, repeatable-read
transaction with connection/query timeouts.

Configure `CATALOG_DATABASE_URL` in the profile used to launch the API, then restart
that API process. The running demo uses `backend/.env.hardhat`: its catalog reads
Supabase, while `PAYMENT_DATABASE_URL` still points at local PostgreSQL port 55434.
Chain, wallet, invoice, SIWE and document configuration remain independent.
The default private `backend/.env` also has the explicit catalog setting.
Never print these values or add them to Git/frontend environment variables.

| Backend route | Response |
| --- | --- |
| `GET /catalog/games` | `{items: [...]}`; active games, ordered by sort order/code |
| `GET /catalog/products?game=tft&limit=24&offset=0` | `{items, total, limit, offset}`; omit game for all active products |
| `GET /catalog/games/tft/products/TFT-DEMO-001` | One product with primary image and ordered image references |

Products are visible only when both the product and parent game are active and
the Marketplace reservation has not been consumed by a verified payment. Product
routes use `PAYMENT_DATABASE_URL` to read sold product IDs and return 503 if that
check is unavailable. Catalog data still comes from `CATALOG_DATABASE_URL`.
Limit defaults to 24 (range 1-100); offset is nonnegative. List ordering is stable
and includes the unique product ID. The game+product code pair identifies details.
Prices are exact strings such as `"29.00"`, not JSON floats. Responses include only
public presentation fields: code/name/description, game code/name, product ID,
price, attributes, demo flag and image URL/alt/caption. No seller credentials,
payment state or internal row timestamps are returned.

Empty active lists return 200; unknown/inactive games or details return 404;
invalid list parameters return 422. Missing/unavailable catalog configuration
returns a sanitized 503. Browsing needs no wallet, SIWE signature or direct
browser DB grants. No write endpoints are provided.

The frontend calls `/api/catalog/...` through the existing same-origin proxy and
has loading, retry, empty and not-found states, list pagination and direct detail
refresh. It no longer imports static `products.js`. Catalog prices never become
an invoice/quote or automatically start checkout transactions.

Run relevant backend checks from `backend/`:

```powershell
python -m pytest tests/test_catalog_api.py tests/test_catalog_store.py -q
```

SQL integration tests require `BPG_CATALOG_TEST_DATABASE_URL` and
`BPG_TEST_ROLE_SETUP=1` on an explicitly disposable server at `127.0.0.1:55435`.
They create/drop their own test databases. Never point test settings at Supabase
or the demo payment DB. Live validation reads only; it performs no reseeding.

## BPG-35 — Sign-In with Ethereum

Apply [the auth-only schema](setup/epic04/001_siwe.sql) with the migration owner
after EPIC-03. Keep the restricted runtime DSN in `PAYMENT_DATABASE_URL`.
For local development set `SIWE_ORIGIN=http://127.0.0.1:5173`, restart FastAPI,
and open that exact origin. Serve UI/API on the same HTTPS origin outside local development.

The UI connects MetaMask, then explicitly asks the user to sign in. The API uses
`POST /auth/challenge` (wallet and chain_id), `POST /auth/verify` (nonce and
signature), `GET /operations/session` and `POST /auth/logout`. The browser sends
cookies on the same origin. Challenges expire in five minutes. Sessions expire in
60 minutes. The server stores only the hash of the opaque session token.
The current signer flow supports Sepolia externally owned accounts.

`DocumentAccess` checks private document actions against the verified invoice index,
payment history or profile owner. The BPG-19 routes below apply this check before fetching
private metadata or content, and return HTTP 403 if access is denied.

## BPG-19 — Invoice and Merchant Profile documents

Apply [the document schema](setup/epic04/002_documents.sql) after SIWE. Set
`IPFS_RPC_ORIGIN` to a private Kubo RPC origin and
`DOCUMENT_ENCRYPTION_KEY_HEX` to a stable, random 32-byte key encoded as 64 hex
characters in the backend environment. Back up the key privately. Existing
blocks require the original key. To create a fresh offline Kubo node for local
development, run:

```powershell
docker run -d --name bpg-ipfs-local --restart unless-stopped -p 127.0.0.1:55001:5001 --mount type=volume,source=bpg-ipfs-local-data,target=/data/ipfs ipfs/kubo:v0.43.1 daemon --offline
```

- `PUT /documents/invoices/{gateway_address}/{invoice_id}` takes no invoice
  fields. It uses the verified EPIC-03 invoice index and immutable draft snapshot.
  The owning Merchant receives the canonical CID, including on retries.
- `PUT /documents/merchant-profiles/{merchant_address}` takes `store_name`,
  `identification` and `refund_policy`. The wallet comes from the SIWE session
  and must match the resource. Submitting the same content returns the current CID.
- `GET` on either resource returns the saved CID and decrypted JSON to authorized
  wallets. Invoice access is limited to its Merchant and its verified payer.
  Merchant Profile access is limited to its owner.

All four calls use the same-origin SIWE cookie. Vite exposes them under
`/api/documents/`. The public checkout uses its existing on-chain fields.
The Merchant UI uploads Invoice JSON after successful create reconciliation,
including when a pending create is recovered. The invoice details offer a
document-only retry for failed or missing uploads. The Merchant Profile form
creates and updates the private profile and lets the owner opt in or out of
publishing the store name.
Both complete documents are private in the current wire contract. Kubo receives
only an AES-256-GCM block with a fresh nonce and context-bound authentication.
PostgreSQL holds the mapping and metadata. Upload failure leaves the previous
mapping intact. A block pinned before a subsequent PostgreSQL failure can remain
in Kubo. Profile replacements retain old encrypted blocks until a retention
policy is configured. Each encrypted document must fit Kubo's 2 MiB block limit.

## BPG-20 / BPG-34 — Receipt PDF and handoff recovery

Apply [the receipt schema](setup/epic04/003_receipts.sql), [the listener checkpoint schema](migrations/005_payment_listener_checkpoints.sql)
and [the checkpoint runtime grants](setup/epic03/003_listener_checkpoint_access.sql) as migration owner.
Use the BPG-19 Kubo and encryption settings and run these services from
`backend/`:

```powershell
.\.venv\Scripts\python.exe -m app.watch_payments
.\.venv\Scripts\python.exe -m app.watch_receipts
```

Run each command in its own process. The listener defaults to 10 blocks per
`eth_getLogs` request on Sepolia to fit the demo provider's limit. The Hardhat
default is 100. Use `--block-range` to set a range from 1 to 100 for your provider.
Changing the range preserves the stored checkpoint and verification checks.

The payment listener writes verified
evidence. The receipt worker discovers that evidence and the stored invoice
snapshot in PostgreSQL, and then persists its handoff. `watch_receipts --once`
processes one batch. Failed handoffs become eligible again after 30 seconds.
Payments without historical amounts, payment time or the original R snapshot
remain ineligible until that evidence is available.

The listener records the next block per chain and Gateway in PostgreSQL.
It commits the cursor and the verified payment proofs together, including when
a range has zero payments. On first use it starts at the manifest's deployment
block or at an explicit `--from-block`. Later launches resume the stored cursor.
`watch_payments --once` scans through the current tip and exits.
`--observe-only` uses an in-memory cursor and performs no database writes.
For receipt processing, configure `PAYMENT_EVENT_HISTORY_FIELDS` before scanning.
If the RPC temporarily cannot verify an observed event, the listener retries
the same range. A changed checkpoint block hash stops the listener for evidence
reconciliation. Existing payment and receipt records stay intact.

- `GET /api/documents/receipts/{gateway_address}/{invoice_id}` looks up the
  official Receipt ID, invoice identity and CID.
- `PUT` on the same path requests or retries issuance. It takes no payment
  fields. A repeated request returns the same official record.
- `GET /api/documents/receipts/{gateway_address}/{invoice_id}/pdf` downloads
  the decrypted PDF. Each route requires the owning Merchant or verified payer.

The handoff acknowledgement and the official receipt commit in one PostgreSQL
transaction following successful encrypted upload and pinning. Issuance
serializes by invoice identity. A crash after IPFS upload can leave an encrypted
block pinned without a canonical receipt. A missing upload or acknowledgement
never changes blockchain payment status.

## BPG-21 — Paid history and document views

Apply [the catalog migration](migrations/004_bpg21_document_catalog.sql) and
[the runtime grant](setup/epic04/004_public_profile_access.sql) after the BPG-19
and receipt schemas. `GET /api/documents/history` lists verified payments where
the SIWE wallet is the actual payer on its session chain. It reads PostgreSQL
without calling IPFS. Each row identifies the invoice and indicates which
documents have a saved CID.

On Customer, open **Hóa đơn đã thanh toán** and expand a row to read its
Invoice JSON or download the decrypted PDF. Merchant can open these documents
from invoice details and view its own private Profile. The document views only
send GET requests. A missing database mapping returns 404, a known CID missing
from Kubo returns 503 with `document_block_missing`, and a Kubo timeout returns 504.

`GET /api/documents/merchant-profiles/{merchant_address}/public` exposes the
wallet address and store name only when the owner has opted in with
`publish_store_name: true` on the Profile PUT. Existing profiles stay private
until explicitly published. The profile identification and refund policy
remain encrypted and restricted to the owner.

## I03 — operational persistence, 08/12/2026

Phần mới dùng ba bảng trong migration 003 do người dùng cung cấp:
`bpg_invoice_drafts`, `bpg_invoice_index`, `bpg_transaction_attempts`.
Không sửa schema 003/role setup 004, không tự chạy migration lúc khởi tạo service.
Các mục reader/draft cũ bên dưới giữ làm lịch sử; API đọc/xác minh hiện có xem
`TEAMWORK.md` tại repository root.

### Code và đảm bảo trong phạm vi EPIC-03

- `app/operations_models.py`: identity/principal/observation/resolution nội bộ;
  kiểm items, exact total/precision/uint256 và giới hạn lưu R trước khi ghi NUMERIC.
  Không chọn R hoặc tự đặt quantity policy.
- `app/operational_store.py`: immutable snapshot; draft UUID làm khóa replay,
  cùng ID + payload khác bị từ chối. Attempt UUID cũng không được đổi context.
  Snapshot cũ không update/delete; chỉnh sửa tạo draft ID mới.
- Advisory transaction lock theo chain/Gateway/wallet/resource: create khóa theo
  Order ID qua các draft, approve/pay cùng nhóm checkout. Pending/Unknown chặn
  reservation mới; Success chưa reconcile chặn lặp create/pay/withdraw. Approve
  success không Paid, không thay lần preflight quote/allowance tiếp theo.
- Attach hash chỉ một lần, hash lặp cùng attempt idempotent, hash dùng lại cho attempt
  khác cùng chain bị từ chối. Lock/hash checks bảo vệ các writer tuân theo repository;
  schema 003 chưa có unique unresolved constraint bảo vệ arbitrary SQL writer.
- Trusted create resolution phải khớp identity/wallet/op/hash và draft Merchant/
  order/amount. Ghi index và kết thúc attempt trong cùng transaction; replay sau
  restart không tạo index thứ hai. Create Unknown không được gán invoice ID.
- Attempt success không ghi `bpg_verified_payments`, Receipt hoặc CID. Payment
  verification/listener cũ vẫn sở hữu đường evidence. `created_at` của index là
  thời điểm ghi record trong app, không giả làm block timestamp của create.
- `app/operational_service.py`: Gateway allowlist, quyền owner/chain từng resource,
  list invoice chỉ qua app và đọc lại chain; recovery đọc refs/hash + `plan_refresh`,
  không ký/gửi/retry giao dịch. Chain observation trả raw dạng string, không float.
  Callback chain/receipt chạy ngoài DB transaction, sau đó repository kiểm lại context.

### API opt-in và đầu vào còn thiếu

`app/operations_api.py` cung cấp **router Proposed**, chưa được đăng ký vào
`app.main`. Không có mock auth production, không tự mở API với DSN admin. Factory:

```python
router = build_operations_router(
    auth_dependency=verified_epic04_auth,
    service_dependency=configured_operational_service,
)
# Chỉ include_router sau khi nhóm review wire và có dependency thật.
```

Routes đề xuất dưới `/operations`: POST/GET draft, GET Merchant invoices,
POST attempts, PUT attempt hash và GET recovery. Request không được khai
Merchant/wallet/chain/status/R; identity lấy từ `Principal` đã được auth dependency
xác thực. Tiền trong response là string. Không có endpoint cho client tự gán
Success/Paid hoặc gửi receipt evidence. Lỗi dữ liệu 422, sai quyền 403, không tìm
resource 404, conflict 409, persistence/integration chưa sẵn sàng 503, không lộ
SQL/DSN/raw exceptions. Auth dependency thực quyết định 401/chống replay/session.

`OperationalService` yêu cầu allowlist từ deployment được nhóm bàn giao;
read adapter phải trả `InvoiceObservation` đúng identity, receipt adapter trả
`Resolution` đã kiểm chain receipt. Các dataclass không tự chứng minh bằng chứng:
chỉ dependency do server kiểm soát được tạo chúng, không chuyển từ JSON client.
Lưu draft qua service yêu cầu quantity validator và R snapshot provider đã chốt;
lookup create cũng phải có adapter thật. Không có callback thì đóng phần phụ thuộc,
không tự chọn R/tier/TTL hoặc gửi giao dịch. Retry draft cũ dùng R đã lưu.

Vẫn cần bàn giao/chốt: wire chính thức, SIWE/quyền từ EPIC-04, quantity và thời điểm
capture R, read/receipt/create adapters trên deployment thật và cách nhận wallet
rejection trước hash. I04/FE chưa nối các route này. Runtime nên dùng role hạn chế
trong setup 004 với LOGIN/credential do quản trị cấu hình riêng; service không
chạy setup hoặc migration bằng runtime role. `PaymentStore.initialize()` cũ sẽ
quét 003 khi quản trị chủ động chạy; không dùng lệnh đó để thử kết nối Supabase.

Schema 003 còn chứa Receipt/Profile/SIWE của EPIC-04 và TTL 5/60 phút. Code I03
không dùng các bảng này, không coi các TTL đó đã được nhóm duyệt. Cần owner review
trước áp dụng migration/setup vào database chung. RLS shared role `USING(true)`
không thay kiểm quyền ví/resource trong service.

### Kiểm chứng local

Ngày 08/12/2026: **158 tests backend passed**, gồm replay/race, snapshot/hash
bất biến, index+attempt rollback khi lỗi sau INSERT, recovery restart, API/auth
boundary, Decimal String và role SELECT/INSERT/UPDATE/RLS/no DELETE/no DDL.
PostgreSQL 17 chạy trong Docker riêng, mỗi test schema độc lập; không dùng
`PAYMENT_DATABASE_URL` Supabase hoặc chạy migration/ghi dữ liệu lên Supabase.
Dependency kiểm thử cài ở thư mục tạm; không đổi backend requirements.

`rollback_smoke_test.sql` đã được tái sử dụng và sửa một cast: random floor phải
thành bigint trước cộng numeric lớn, tránh invoice ID `1e+42`. Smoke chạy trên
database test và rollback; không phải concurrency/E2E/SIWE nghiệm thu.
Kiểm role setup dùng bản SQL 004 đổi schema sang schema test, không sửa source 004.

Chạy trên **database test riêng**, bằng pytest runtime của môi trường đã cài dependencies:

```powershell
$env:BPG_TEST_DATABASE_URL = '<DSN database test riêng>'
python -m pytest -q
```

`BPG_TEST_ROLE_SETUP=1` chỉ bật trên PostgreSQL dùng một lần có quyền quản trị role;
không bật trên Supabase/shared server. Test tạo và dọn schema, role test nằm trong
server tạm. Không cấu hình BPG_TEST_DATABASE_URL thì test DB skip, không tự fallback
sang DSN app. Chưa chứng minh backend chạy bằng role riêng trên Supabase, chưa có
E2E ví/chain/Receipt hoặc nghiệm thu toàn bộ BPG-33/36.

## Hiện trạng

`app/services/invoice_reader.py` là reader core read-only, không phải Payment API đã
nghiệm thu. Nó chỉ nhận Gateway tin cậy từ cấu hình, kiểm chain và contract code,
đọc qua adapter tại một block, trả snapshot có context chain/gateway/block.
Không gửi giao dịch, tính discount/decimals, xác nhận payment hoặc tạo Receipt.
`/health` giữ nguyên; chưa thêm endpoint khi request/response/path chưa được chốt.

## Điểm bàn giao bắt buộc

- EPIC-01: ABI/version, Gateway address/network/RPC, cách đọc invoice/status và
  bằng chứng invoice không tồn tại; không đoán getter hoặc enum từ Counter.
- EPIC-01/02: encoding ID, status mapping, token units/decimals và nguồn field.
- EPIC-03/nhóm BPG-31: public fields/types/nullability, endpoint/error envelope.
- BPG-33 và EPIC-04: schema PostgreSQL/locking, handoff/CID/auth để tiếp tục
  listener/idempotency; reader hiện không giả lập persistence bằng RAM.

`GatewayConfig`/`HttpRpcConfig` nhận giá trị tường minh; không chọn tên biến mới,
RPC/deployment/version hoặc timeout mặc định thay nhóm. URL RPC không nằm trong
repr/error. Factory HTTP không tự retry; policy vận hành vẫn TBD.

Ghép `GatewayBinding(config, client, adapter)` vào `GatewayRegistry`, rồi gọi
`InvoiceReader(registry).read_invoice(gateway_id, invoice_id)` từ phía dịch vụ.
Adapter phải dùng ABI thật, pin mọi getter vào `block_number`, chuyển dữ liệu
contract thành `InvoiceData`, và chỉ ném `InvoiceNotFound` khi có bằng chứng
theo interface chính thức. InvoiceData/Snapshot là kiểu nội bộ, không chốt schema
JSON hoặc ABI. `amount_raw` không chuyển đổi đơn vị; observed block time không
phải ngày tạo/pay/withdraw của invoice. Đọc thấy Paid không thay payment verifier.

## Kiểm thử local

Từ `backend/`, với Python/dependencies hoạt động: `python -m pytest -q`.
Chạy API scaffold: `python -m uvicorn app.main:app --reload`.

Test dùng Web3.py thật với provider/ABI **fixture tổng hợp** không gọi mạng;
không phải ABI PaymentGateway, ví/deployment hoặc bằng chứng Sepolia. Kiểm tra
identity, pin block, status mapping fixture, RPC/timeout/revert, adapter thiếu,
dữ liệu sai và `/health`. Không dùng kết quả này đóng BPG-17 AC01–04.

Các lỗi nội bộ phân biệt timeout/unavailable, sai mạng, thiếu cấu hình/contract,
dữ liệu sai và invoice không tồn tại có bằng chứng. Chưa gán HTTP status cho lỗi
cấu hình/schema chưa được thống nhất. Khi mở Payment API, giữ 404/503/504 theo
[Integration Contracts](../docs/local/architecture/integration-contracts.md),
không đưa lỗi provider/credential vào response hoặc coi lỗi RPC là 404.

## BPG-15 — logic draft không giao diện

`app/services/invoice_draft.py` quản lý Order ID/items bằng các giá trị bất biến:
`with_order_id`, `add_item`, `replace_item`, `remove_item` trả draft mới. Sửa draft
không sửa snapshot đã chụp; không có chức năng sửa/xóa invoice on-chain.

```python
from decimal import Decimal

from app.services.invoice_draft import DraftLineItem, InvoiceDraft

draft = InvoiceDraft("ORDER-EXAMPLE").add_item(
    DraftLineItem("Mặt hàng giả lập", "2", "10.25")
)
assert draft.total == Decimal("20.50")
snapshot = draft.capture_snapshot("20.50")
edited = draft.with_order_id("ORDER-OTHER")
assert snapshot.order_id == "ORDER-EXAMPLE"
```

Input nội bộ dùng chuỗi/số nguyên/Decimal, không nhận float/bool hoặc NaN/Infinity.
Đây là lựa chọn biểu diễn nội bộ để tránh lỗi số học, không chốt JSON schema.
Tiền đầu vào tối đa hai chữ số, không âm thầm làm tròn; tổng chính xác bằng
sum(quantity × unit_price), độc lập precision toàn cục của Decimal. Khi chụp
snapshot, Order ID phải được cung cấp, tổng >0 và khớp số tiền invoice đã nhập.
Không đặt min/max tiền hoặc giới hạn độ dài/ký tự/chuẩn hóa Order ID đang hoãn.
Không tính discount, R/VND hoặc raw token units trong module này.

**Giới hạn quan trọng:** số lượng mới được parse thành số thập phân hữu hạn để
tính toán; chưa quyết định chấp nhận số nguyên/phân số, dấu, giới hạn hoặc độ chính
xác số lượng, hay ràng buộc riêng từng dòng chưa có nguồn. Ví dụ trên là dữ liệu
minh họa số học, không đặc tả quantity policy. Snapshot chỉ chụp và kiểm các quy tắc
đã biết, **không chứng nhận sẵn sàng gửi giao dịch**. Flow gửi tương lai phải áp
quantity policy được chốt, xác thực Merchant, kiểm tra Order ID theo interface
EPIC-01 và lưu snapshot bền trước ký. Không suy kết quả không-trùng từ bộ nhớ local.

Chưa lưu PostgreSQL, phục hồi qua restart, ghi R snapshot, gán invoiceId/status/hash,
ký/gửi create hoặc mở endpoint mới. Các cơ chế/schema đó vẫn theo Q-03/04/07.
Test riêng từ backend: `python -m pytest tests/test_invoice_draft.py -q`.
Tham chiếu BPG-15 AC01 và quyết định draft P1/P2-P5; chưa đủ nghiệm thu toàn AC01.

## BPG-18/36 — logic refresh không phụ thuộc database

`app/services/refresh_policy.py` có hàm thuần `plan_refresh`: nhận operation,
attempt status, invoice status đã đọc chain và khả năng tra cứu reference/hash;
trả kế hoạch đọc cùng lý do khóa resend. Không I/O, không tự gửi giao dịch,
không dùng RAM thay persistence, không suy Paid từ tx success hoặc approve.

Pending/Unknown khóa gửi lại; Paid/Withdrawn khóa approve/pay đã hoàn tất;
Withdrawn khóa withdraw. Success yêu cầu đối soát; thiếu hash không thành Failed.
Chỉ có hash thì đọc transaction, chỉ có invoice reference thì đọc invoice;
create thiếu ID phải chờ lookup chính thức, không đoán ID.

Caller phải đối chiếu cùng chain/gateway/invoice/attempt trước khi gọi; module
không xác minh reference hoặc dữ liệu chain thay adapter. `resend_blocked=False`
chỉ có nghĩa policy chưa xác lập lý do chặn, **không phải quyền gửi**: vẫn cần
người dùng chủ động, kiểm wallet/network/owner/contract/allowance/quote và snapshot
bền. Reason/enum là nội bộ, không chốt API hoặc schema PostgreSQL. Receipt/IPFS
không là đầu vào nên lỗi tài liệu không chặn withdraw hợp lệ.

Test riêng: `python -m pytest tests/test_refresh_policy.py -q`. Chưa nối UI/API,
polling, ABI adapter hoặc phục hồi qua restart; chưa nghiệm thu BPG-18 AC01–04.

## EPIC-03: integrated Gateway adapter and Quantity/R (08/12/2026)

`app.gateway_adapter.GatewayAdapter` consumes the public EPIC-01 Sepolia manifest. It checks chain, deployed code, linked token/collection, two token decimals and Gateway mint role. Its `read_invoice`, `check_create` and `verify_receipt` hooks bind observations to a block, wallet, calldata, receipt, event emitter and canonical block. Create IDs come from InvoiceCreated, never the latest counter. Attempt success does not create a verified-payment or Receipt record.

Existing read endpoints can use `PAYMENT_DEPLOYMENT_MANIFEST` instead of manually duplicating Gateway address/ABI. Start backend commands from `backend/`; retain the getter/event mappings in `.env.example`. Supply your private `SEPOLIA_RPC_URL` locally; never commit an RPC key. Read-only readiness command:

```powershell
python -m app.check_deployment
```

This checks deployment dependencies and reads public deployer/demo wallet ETH/MyUSD balances. It never signs, funds wallets or sends transactions. `not_configured` means RPC is missing; no on-chain success is implied by the checked-in manifest.

`app.invoice_policy` implements BPG-31 QUANTITY-A and DB-D05–D08: each item quantity must numerically equal one, no input repair, multiple rows allowed. The existing proposed local wire keeps strings; it is not a new shared API decision. Validation also runs at the repository snapshot boundary. R defaults to 25000.00; `INVOICE_VND_RATE` is a local implementation configuration key, not a Jira-defined wire field. R must fit NUMERIC(18,2). `reference_vnd` uses exact Decimal and integer Round Half Up, never floating point or a live FX API.

`build_operational_service(store, adapter, rate_snapshot=...)` binds chain hooks explicitly. The R provider remains explicit until capture/commit timing is agreed; `configured_rate` can be used when the caller owns the approved capture point. Same-draft retries retain persisted R. This does not approve capturing R at arbitrary draft save time, migrate the database, or mount private operations routes. EPIC-04 must supply real auth and resource ownership checks before those routes are enabled.

Checks this turn: 151 available non-database backend tests passed, including real-ABI create/approve/pay/withdraw evidence tests and Quantity/R/retry tests. Database/API suites were not rerun because this machine's venv points to a missing Python 3.12 install and lacks Psycopg; tests used the cached Python 3.12 runtime with existing site-packages. PostgreSQL Docker daemon was unavailable. No Supabase write, migration or Sepolia transaction was performed. Live readiness reported missing SEPOLIA_RPC_URL.

## Option 2: confirmed prepare before signing (08/12/2026)

The user has approved R capture when confirming create, before MetaMask signing. `OperationalService.prepare_create` and `OperationalStore.prepare_create` persist the immutable snapshot and create attempt in one PostgreSQL transaction. A failure rolls back both. Rate capture is serialized; retries reuse the original snapshot/R even when config changes. Editing a browser draft does not capture R. The former service save-draft write fails closed; existing snapshot reads remain available.

The opt-in router adds `POST /operations/prepare-create` with draft_id, attempt_id, gateway_address, order_id, items, total_amount. Response contains snapshot, attempt and reference_vnd; no client R, wallet claim or success status is accepted. Endpoint names/fields remain proposed local wire, not a Jira-approved shared API. Use the same IDs/body to recover a lost response. Receiving a prepared result is not permission to automatically resend an existing attempt. The caller may request a wallet signature only after commit succeeds, with explicit user interaction.

Create verification still binds the snapshot to the official invoice identity after receipt verification. Auth must supply Principal before mounting the router. No schema/migration changes were needed. This update does not wire the mock UI to a real signer or solve wallet rejection handoff before hash.

Checks for this update: 161 backend tests passed; 27 PostgreSQL tests skipped without an isolated test database. Added rollback/concurrent-prepare/in-flight-draft DB cases remain unverified on PostgreSQL. Psycopg was installed only in a temporary test dependency directory, not this project's environment or requirements. No production DB write or transaction was sent.

## Transaction runtime wiring (08/12/2026)

`app.main` now mounts the operations router. Every private route requires `transaction_runtime.wallet_principal`. EPIC-04 must register `app.state.wallet_auth` as a server callable `Request -> Principal` (sync or async) that verifies its real SIWE session and resource policy. Without it, routes return 401; a wallet address/header is never authentication. No mock auth or wallet-header bypass is supplied. The default deployment therefore remains blocked until the actual auth module is handed over.

`transaction_runtime.operational_service` wires the manifest-backed Gateway adapter, OperationalStore and configured R provider using SEPOLIA_RPC_URL, PAYMENT_DEPLOYMENT_MANIFEST and PAYMENT_DATABASE_URL. It never initializes/migrates DB tables or uses migration credentials as a fallback. Existing schema/least-privilege runtime credentials must already be configured by the owner.

Local proposed routes added: GET /operations/session returns the verified wallet/chain; POST /operations/attempts/{id}/reconcile verifies the persisted tx hash using server-side RPC and updates the owned attempt/index. The browser supplies no claimed success/evidence. Hash attachment remains PUT /operations/attempts/{id}/hash. Reconciliation reads blockchain; it does not send transactions or generate Receipt documents.

Latest checks: 162 backend tests passed, 27 DB tests skipped. Readiness still reports missing SEPOLIA_RPC_URL. Auth is absent from this repo; direct Sepolia payments and PostgreSQL durability have not been verified. A wallet rejection before hash keeps the unresolved attempt; the pre-hash rejection/release handoff remains unfinished rather than accepting a client-declared terminal status.

## RPC / persistence / recovery validation — 09/12/2026

RPC is now configured privately and verified read-only on Sepolia chain 11155111. Manifest Gateway dependencies, token decimals and minter role matched; public deployer/demo wallet balances had nonzero ETH and MyUSD. No transaction was sent. `python -m app.check_deployment` is the repeatable read-only check; run from backend/ with project dependencies installed.

`python -m app.check_persistence` checks table presence and basic access/role flags without migrations or writes. The configured application DB currently resolves only bpg_verified_payments; bpg_invoice_drafts, bpg_invoice_index and bpg_transaction_attempts are missing. Its connection role has BYPASSRLS. Runtime requires the owner to review/apply the supplied schema and provision appropriate least-privilege credentials. This update did not alter that DB or its role. Readiness is not full schema/constraint/column-level compatibility certification.

All 190 backend tests passed against a disposable PostgreSQL 17 server bound to localhost, including Option 2 atomic prepare, rollback, concurrent preparation, restart, wallet ownership and setup-004 role/RLS tests. No DB suite was skipped. This validates the test schema and repository, not the application's missing operational schema or Sepolia E2E.

Local proposed POST /operations/attempts/{id}/wallet-rejection records a wallet rejection report only if the owned attempt has no hash and is unresolved. It keeps the attempt Unknown with error_category=wallet_rejected_unverified. This is client metadata, not proof of rejection/revert or permission to resend. Hash/terminal evidence cannot be overwritten; a later real hash can still be attached and verified. Pre-hash release/cancellation remains an unresolved protocol decision, not implemented by trusting client status.

## EPIC-03 application DB preparation — 09/12/2026

A narrowly scoped, tested deployment candidate is documented in [setup/epic03/README.md](setup/epic03/README.md). It preserves original 003/004, contains only operational DDL/runtime grants, and was tested on an isolated server. Read-only application preflight confirms compatible 001/002 column names and money types, missing operational tables/helper and missing restricted runtime role; current connection bypasses RLS. No application migration, role/password or environment credential was changed. Do not invoke broad PaymentStore.initialize() for this narrow deployment; follow the explicit reviewed files and owner-run steps instead.

## Application DB applied — 09/12/2026

The narrow EPIC-03 deployment is now applied with user authorization; earlier missing-table/BYPASSRLS observations are historical. Three operational tables were created, verified payment data was preserved, and bpg_backend LOGIN was configured with narrow grants and RLS. PAYMENT_DATABASE_URL now contains the restricted runtime connection; the owner connection is retained privately as PAYMENT_MIGRATION_DATABASE_URL and is never an application fallback. Neither value belongs in Git, frontend configuration or logs.

Postflight runtime login, table ownership/RLS, permission matrix, helper/index/constraint checks and R scale passed. Both connections use verify-full with the official Supabase public CA; provenance/fingerprint is in certs/README.md. Local data/metadata backup and sanitized deployment evidence remain in ignored docs/local/db-deployment-backups. See setup/epic03/README.md for the full record; do not rerun the already-applied schema script or broad initializer.

Restart backend processes so they load the new DSN. No application DML smoke test or Sepolia transaction was run in this deployment. SIWE/Auth from EPIC-04 is still required; DB readiness does not authorize unauthenticated operations.

## Server-backed recovery list — 09/12/2026

The operations router now exposes GET /operations/attempts/unresolved?gateway_address=... as proposed local wire. Real Auth Principal is mandatory. It returns only this wallet/chain/configured Gateway's Pending/Unknown attempts; terminal attempts and other wallets are excluded. This is the recovery inbox required by BPG-18/36, not an expansion to full transaction history or pagination. It needs no new table or grant beyond the deployed EPIC-03 schema.

The live UI selects refs from this list and calls existing attach/reconcile operations; client claims cannot turn an invoice Paid or release a pending attempt. Unverified pre-hash wallet-rejection metadata remains Unknown; cancellation/release protocol is still TBD. The isolated PostgreSQL suite (194 passed) covers wallet/chain/gateway filtering and removal of terminal attempts. No application DML or schema/role change was made in this update.
