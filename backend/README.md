# Backend EPIC-03 — BPG-17 reader và BPG-15 draft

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
