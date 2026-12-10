# Bàn giao backend để nhóm tích hợp

Cập nhật 07/12: đã có Gateway MyUSD/NFT và ABI Gateway thực, kiểm chứng local. Đọc [Gateway/Sepolia](contracts/SEPOLIA.md) để lấy mapping backend, chạy demo và chuẩn bị deploy. Thông tin registry-only ngày 05/12 bên dưới là lịch sử. Chưa có deployment Sepolia chính thức.

Nhánh dùng chung cho backend là codex/bpg-backend. Thư mục backend chứa API FastAPI/Web3.py, listener, migration PostgreSQL và demo. Quyết định hiện hành xem [requirement.md](requirement.md). Đường dẫn API dưới đây là interface đã có trong code của nhánh, cần review cùng schema deployment chính thức.

## Mỗi thành viên cần bàn giao gì

Đã có thêm lõi hóa đơn EPIC-01 trong cùng nhánh codex/bpg-backend: xem [hướng dẫn chạy contract, demo và ABI registry](contracts/EPIC01.md). Registry hiện chỉ tạo/đọc; PaymentGateway có chuyển MyUSD và thưởng NFT còn cần tích hợp. ABI này chưa thay thế ABI Gateway dùng để xác minh thanh toán trong backend.

| Phần | Đầu ra bàn giao một lần cho các bên |
|---|---|
| EPIC-01, Nguyễn Hữu Nhiệm | Gateway trên Sepolia, ABI/event/getter/quote, block triển khai, cách lấy invoice ID, payment snapshot và lỗi expectedPaidRaw |
| EPIC-02, Điền Quốc Huy | MyUSD 2 decimals, NFT dùng chung, role mint, điều kiện VIP, 3 image CID và artifact cùng version |
| EPIC-03, Trần Hồng Phúc và phần backend đang hỗ trợ | Frontend gọi API phía dưới, contract qua MetaMask, schema request/response và cập nhật trạng thái theo chain |
| EPIC-04, tài khoản 23520523 | API chứng từ có SIWE/quyền theo tài nguyên, mã hóa trước IPFS, canonical Receipt và ACK đã lưu bền |
| EPIC-05/06 | Lượt demo Sepolia với hash create/approve/pay/withdraw, NFT, CID, case lỗi và ảnh dùng chung cho báo cáo |

Tên người phụ trách dựa vào List Jira đọc 05/12/2026. Story con có thể vẫn Unassigned. Bàn giao secret bằng kênh riêng, dùng .env.example để chia sẻ tên cấu hình.

## Lấy code và tạo môi trường riêng

Từ repo nhóm:

```powershell
git fetch origin
git switch --track origin/codex/bpg-backend
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Nếu đã có nhánh local thì dùng git switch codex/bpg-backend và git pull --ff-only. Điền .env bằng deployment thật. MYUSD_DECIMALS phải là 2. API báo 503 nếu cấu hình 6 decimals cũ. RPC, ABI, địa chỉ và block phải cùng version manifest. Getter mapping và event mapping lấy từ ABI thực, enum không đoán theo tên.

Chạy API và mở Swagger:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Swagger tại http://127.0.0.1:8000/docs. Đường dẫn ABI tương đối tính từ thư mục chạy backend. Frontend có thể dùng reverse proxy cùng origin với prefix /api được bỏ khi chuyển sang FastAPI, hoặc thống nhất cấu hình CORS khi chọn hosting.

## Interface API hiện tại

### Đọc hóa đơn

GET /invoices?invoice_id=7. Phần tiền trả về như sau khi giá gốc 120 MyUSD:

```json
{
  "amount": "120.00",
  "amount_base_units": "12000",
  "decimals": 2,
  "status": "unpaid"
}
```

Response đầy đủ còn chain_id, gateway_address, invoice_id, merchant và order_id nếu getter cung cấp. amount là giá gốc. Giá phải approve/pay phải lấy từ quote on-chain theo Customer. Đọc lại invoice khi refresh, không tự gửi giao dịch mới.

### Xác minh giao dịch

GET /payments/verify?invoice_id=7&tx_hash=HASH_THAT. Response status là verified hoặc unconfirmed. verified có chain/gateway/invoice, tx_hash, block_number, block_hash và log_index. Hash phải là chuỗi 0x cộng 64 ký tự hex.

| Trường hợp | Kết quả |
|---|---|
| Receipt/log hợp lệ | HTTP 200, verified |
| Chưa có receipt hiện hành | HTTP 200, unconfirmed |
| Getter trả merchant zero | HTTP 404 |
| Sai định dạng ID/hash, sai invoice/Gateway, transaction revert | HTTP 422 |
| RPC/cấu hình thiếu hoặc không tương thích | HTTP 503 |
| RPC hết thời gian chờ | HTTP 504 |

API verify là đọc công khai và hiện không ghi DB. Listener giữ đường ghi đã xác minh. Historical payment chỉ dùng nội bộ, cần ghép với quyền tài liệu khi chuyển sang module biên lai.

## Database và listener

Điền PAYMENT_DATABASE_URL tới PostgreSQL của môi trường. Áp [migration checkpoint](backend/migrations/005_payment_listener_checkpoints.sql) và [quyền runtime](backend/setup/epic03/003_listener_checkpoint_access.sql) bằng tài khoản migration trước khi chạy listener:

```powershell
.\.venv\Scripts\python.exe -m app.watch_payments
```

Lần đầu listener lấy block triển khai từ manifest. Nếu manifest chưa có trường này, truyền `--from-block BLOCK_TRIEN_KHAI` để khởi tạo checkpoint.

PAYMENT_EVENT_HISTORY_FIELDS ánh xạ merchant, customer, original_base_units, discount_base_units, paid_base_units sang tên field của InvoicePaid. Nếu Event chưa có đủ, để trống và chốt nguồn historical với EPIC-01/02. Không lấy tier hoặc quote hiện tại để tái tính payment cũ.

Snapshot mới có decimals=2 và original_amount/discount_amount/paid_amount dạng string. Bảng bpg_verified_payments có payment_decimals, original_amount, discount_amount, paid_amount kiểu NUMERIC(78,2). Raw cũ và JSON lịch sử vẫn giữ để đối chiếu. Dữ liệu thiếu đơn vị chưa được tự quy đổi. Khi có bằng chứng cùng payment và đơn vị rõ ràng, replay bổ sung trường mới. Nếu raw/block/hash mâu thuẫn, worker dừng batch để kiểm tra.

Listener lưu block kế tiếp theo chain và Gateway cùng bằng chứng thanh toán trong một giao dịch PostgreSQL. Khi khởi động lại, listener dùng checkpoint đã lưu. Unique key xử lý replay. Nếu hash block checkpoint đổi, listener dừng để đối soát bằng chứng đã lưu.

## Kiểm thử và demo

```powershell
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m pip install -r demo/requirements.txt
.\.venv\Scripts\python.exe -m demo.local_api --port 8012
```

Đặt BPG_TEST_DATABASE_URL cho DB test có quyền tạo schema để chạy cả integration tests. Các test tạo schema riêng và dọn schema sau test. BPG_DEMO_DATABASE_URL bật lưu DB trong demo. Xem [hướng dẫn demo](backend/demo/README.md).

Demo ngày 05/12 dùng 2 decimals: giá gốc 120.00, giảm 12.00, thực trả 108.00. Fixture thực thi giao dịch/log trên EVM local để kiểm tra API và persistence. Token/NFT thật, create/withdraw, tài liệu IPFS và Sepolia cần kiểm thử liên Epic.

## Khi gửi thay đổi

Theo yêu cầu hiện tại, chỉ làm việc và push lên codex/bpg-backend, không tự tạo nhánh phụ. Ghi Jira ID trong commit/PR, nêu endpoint hoặc schema thay đổi và kết quả test. Gửi kèm version manifest và ví dụ request khi sửa interface. Review migration trước khi áp vào DB chung. Giữ credentials, private key và file .env ở máy chạy.
