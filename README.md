# Blockchain Payment Gateway

Repo gồm backend đọc/xác minh thanh toán, listener/PostgreSQL và Gateway tích hợp MyUSD/NFT đã kiểm chứng local. Sepolia còn cần cấu hình và triển khai.

- [Cập nhật 07/12: review Gateway, demo và hướng dẫn Sepolia](contracts/SEPOLIA.md)

- [Hướng dẫn teamwork, cài đặt, API và nâng cấp DB](TEAMWORK.md)
- [Yêu cầu hiện hành theo quyết định Jira ngày 04/12](requirement.md)
- [Kế hoạch và tiến độ](docs/local/implementation-plan.md)
- [Quyết định nghiệp vụ của nhóm](docs/local/business-rules.md)
- [Lõi hóa đơn EPIC-01: cài đặt, kiểm thử, demo và ABI registry](contracts/EPIC01.md)

## Demo GameVault trên Hardhat Local

Dùng một checkout riêng cho demo. Các bước này chạy chain `31337`, API `8001`, frontend `5175`, PostgreSQL `55433` và Kubo `55002` trên `127.0.0.1`. Sepolia tiếp tục dùng cấu hình mặc định. Các ví, khóa mã hóa, cấu hình sinh ra và PDF mẫu lưu ngoài Git.

Cài dependency từ thư mục gốc bằng PowerShell.

```powershell
npm.cmd ci --prefix contracts
npm.cmd run build --prefix contracts
npm.cmd ci --prefix frontend
python -m venv backend/.venv
.\backend\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
```

Khởi tạo PostgreSQL và Kubo một lần trong Docker Desktop. Dùng volume có tên riêng cho hai dịch vụ local.

```powershell
$demoDir = 'docs/local/gamevault-hardhat'
New-Item -ItemType Directory -Path $demoDir -Force | Out-Null
if (Test-Path "$demoDir/.env.postgres") { throw 'Đã có cấu hình DB local. Khởi động lại container hiện có.' }
$demoPassword = [Guid]::NewGuid().ToString('N')
@('POSTGRES_DB=gamevault_hardhat', "POSTGRES_PASSWORD=$demoPassword") | Set-Content "$demoDir/.env.postgres" -Encoding ascii
docker run -d --name gamevault-hardhat-db --env-file "$demoDir/.env.postgres" -p 127.0.0.1:55433:5432 --mount type=volume,source=gamevault-hardhat-db,target=/var/lib/postgresql/data postgres:16-alpine
docker run -d --name gamevault-hardhat-ipfs -p 127.0.0.1:55002:5001 --mount type=volume,source=gamevault-hardhat-ipfs,target=/data/ipfs ipfs/kubo:v0.43.1 daemon --offline
```

Trong terminal riêng ở `contracts/`, chạy `npx hardhat node --network hardhatMainnet --hostname 127.0.0.1 --port 8545`. Giữ node chạy trong suốt demo vì chain local lưu trong bộ nhớ. Từ thư mục gốc, chạy `.\backend\.venv\Scripts\python.exe scripts/gamevault-hardhat/bootstrap.py` để áp schema local, deploy contract và cấp 10.000 MyUSD cho Customer. Mỗi ví Merchant và Customer nhận 1.000 ETH local để trả gas.

Nếu demo đã khởi tạo, giữ nguyên node và DB hiện có, không chạy lại bootstrap. Từ thư mục gốc, dùng lệnh sau để đọc đúng hai địa chỉ trong `docs/local/gamevault-hardhat/deployment.json` và bổ sung số dư lên ít nhất 1.000 ETH/ví (ví đã đủ sẽ giữ nguyên):

```powershell
python scripts/gamevault-hardhat/fund_wallets.py --check
python scripts/gamevault-hardhat/fund_wallets.py
```

Script chỉ kết nối RPC `http://127.0.0.1:8545`, xác minh client Hardhat, Chain ID `31337` và contract demo vẫn tồn tại trước khi gọi `hardhat_setBalance`, rồi đọc lại số dư bằng `eth_getBalance`. Lệnh `--check` chỉ kiểm tra và đọc số dư. Script không dùng private key, không thay đổi MyUSD, Sepolia hoặc DB. Nếu RPC không hoạt động hoặc thiếu contract cũ, dừng để kiểm tra node hiện có; không khởi động node mới để thay thế chain demo đang dùng.

Chạy mỗi lệnh trong một terminal riêng.

| Thư mục | Lệnh |
| --- | --- |
| `backend` | `.\.venv\Scripts\python.exe -m dotenv -f .env.hardhat run -- .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8001` |
| `backend` | `.\.venv\Scripts\python.exe -m dotenv -f .env.hardhat run -- .\.venv\Scripts\python.exe -m app.watch_payments --interval 2` |
| `backend` | `.\.venv\Scripts\python.exe -m dotenv -f .env.hardhat run -- .\.venv\Scripts\python.exe -m app.watch_receipts --interval 2` |
| `frontend` | `npm.cmd run dev -- --mode gamevault-local --host 127.0.0.1 --port 5175 --strictPort` |

Từ thư mục gốc, chạy `.\backend\.venv\Scripts\python.exe scripts/gamevault-hardhat/seed_and_verify.py` để tạo một hóa đơn đã trả với Receipt PDF và một hóa đơn còn mở để tự thanh toán. Kết quả và link Checkout nằm trong `docs/local/gamevault-hardhat/sample.json`.

Trong MetaMask, thêm Hardhat Local với RPC `http://127.0.0.1:8545`, Chain ID `31337` và ký hiệu `ETH`. Nhập khóa **Customer** từ `.env.wallets` trong thư mục demo rồi dùng Checkout ở cổng `5175`. Kiểm tra quote, xác nhận Approve nếu cần, sau đó xác nhận Pay. Mở **Hóa đơn đã thanh toán → Xem chứng từ → Xem biên lai PDF**. Chỉ sử dụng khóa test này trên Hardhat local.
