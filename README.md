<p align="center">
  <a href="https://www.uit.edu.vn/">
    <img src="docs/assets/uit-logo.png" alt="Logo Trường Đại học Công nghệ Thông tin – ĐHQG TP.HCM" width="150">
  </a>
</p>

<p align="center">
  <strong>TRƯỜNG ĐẠI HỌC CÔNG NGHỆ THÔNG TIN</strong><br>
  Đại học Quốc gia Thành phố Hồ Chí Minh
</p>

<h1 align="center">Blockchain Payment Gateway</h1>

<p align="center">
  Nghiên cứu và xây dựng cổng thanh toán hóa đơn bằng ERC-20,<br>
  tích hợp NFT khách hàng thân thiết và xác minh bằng chứng on-chain.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Solidity-0.8.34-363636?style=flat&amp;logo=solidity&amp;logoColor=white" alt="Solidity 0.8.34">
  <img src="https://img.shields.io/badge/Hardhat-3-E8C547?style=flat" alt="Hardhat 3">
  <img src="https://img.shields.io/badge/OpenZeppelin-5.6.1-4E5EE4?style=flat&amp;logo=openzeppelin&amp;logoColor=white" alt="OpenZeppelin 5.6.1">
  <img src="https://img.shields.io/badge/ethers.js-6-2535A0?style=flat" alt="ethers.js 6">
  <br>
  <img src="https://img.shields.io/badge/React-19-087EA4?style=flat&amp;logo=react&amp;logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat&amp;logo=vite&amp;logoColor=white" alt="Vite 8">
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat&amp;logo=python&amp;logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/FastAPI-009688?style=flat&amp;logo=fastapi&amp;logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/Web3.py-F16822?style=flat&amp;logo=web3dotjs&amp;logoColor=white" alt="Web3.py">
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&amp;logo=postgresql&amp;logoColor=white" alt="PostgreSQL">
</p>

> [!IMPORTANT]
> Nhánh `main` đã có frontend kết nối ví/contract/API, SIWE, Marketplace, persistence và chứng từ PDF mã hóa qua IPFS. Mức triển khai trong mã nguồn được phân biệt với kết quả kiểm thử local và nghiệm thu Sepolia; các kiểm tra ví/DB/IPFS thực tế chưa được chạy lại trong lượt cập nhật README.

**Mốc rà soát:** 14/12/2026, đối chiếu mã nguồn `main` tại `132a3a2`. Token và dữ liệu sản phẩm phục vụ demo học thuật.

## Mục lục

1. [Giới thiệu dự án](#gioi-thieu)
2. [Bối cảnh và mục tiêu](#boi-canh)
3. [Phạm vi và chức năng](#pham-vi)
4. [Trạng thái triển khai](#trang-thai)
5. [Kiến trúc tổng quan](#kien-truc)
6. [Công nghệ sử dụng](#cong-nghe)
7. [Cấu trúc repository](#cau-truc)
8. [Yêu cầu môi trường](#moi-truong)
9. [Cài đặt và cấu hình](#cai-dat)
10. [Chạy hệ thống](#chay-he-thong)
11. [Kiểm thử](#kiem-thu)
12. [Demo và minh chứng](#demo)
13. [Hạn chế và hướng phát triển](#han-che)
14. [Thành viên và phân công](#thanh-vien)
15. [Tài liệu tham khảo](#tai-lieu)

---

<a id="gioi-thieu"></a>

## 1. Giới thiệu dự án

**Blockchain Payment Gateway / GameVault** là hệ thống thanh toán hóa đơn bằng MyUSD ERC-20, kết hợp Loyalty NFT trên Ethereum và lưu chứng từ mã hóa off-chain. Merchant tạo hóa đơn và rút khoản đã thu; Customer kết nối ví, đăng nhập bằng chữ ký, cấp allowance và thanh toán theo quote của contract.

Ứng dụng React/Vite có hai khu vực Merchant/Customer, danh mục sản phẩm demo và Marketplace từ yêu cầu mua đến hóa đơn. Backend FastAPI/Web3.py xác minh bằng chứng on-chain, lưu snapshot/attempt trên PostgreSQL và tạo Receipt PDF qua Kubo/IPFS. Hệ thống có cấu hình Sepolia và môi trường Hardhat local riêng.

<a id="boi-canh"></a>

## 2. Bối cảnh và mục tiêu

Đề tài khảo sát việc phối hợp smart contract, giao diện ví và dịch vụ off-chain để:

- Thực thi vòng đời hóa đơn, thu đúng tiền và kiểm soát quyền rút trên blockchain.
- Áp dụng ưu đãi theo số Loyalty NFT trước payment, giữ số tiền lịch sử để đối soát.
- Lưu snapshot trước ký, theo dõi attempt và khôi phục bằng đọc/xác minh thay vì tự gửi lại giao dịch.
- Cấp quyền theo ví/tài nguyên và mã hóa Invoice JSON, Merchant Profile, Receipt PDF trước khi lưu IPFS.

ETH trả gas; MyUSD là token thử nghiệm. Dữ liệu catalog/tài khoản game dùng minh họa, chưa có luồng bàn giao tài khoản game thật. VND chỉ là giá trị tham khảo từ R snapshot, không phải nguồn định giá on-chain.

<a id="pham-vi"></a>

## 3. Phạm vi và chức năng

| Nhóm | Chức năng có trong mã nguồn | Điểm truy vết |
|---|---|---|
| Hóa đơn | Tạo/đọc/tra cứu, Order ID duy nhất theo Merchant, vòng đời Unpaid → Paid → Withdrawn | [PaymentGatewayCore.sol](contracts/contracts/PaymentGatewayCore.sol) |
| Thanh toán | Quote, kiểm `expectedPaidRaw`, balance/allowance, chuyển MyUSD, thưởng NFT, owner withdraw | [PaymentGateway.sol](contracts/contracts/PaymentGateway.sol) |
| Loyalty | NFT Soulbound, role mint, hạng theo số NFT và metadata động | [MyUSDLoyaltyNFT.sol](contracts/contracts/MyUSDLoyaltyNFT.sol) |
| Giao diện/Web3 | Kết nối MetaMask, SIWE, tạo hóa đơn, approve/pay/withdraw, hạn mức MyUSD, xem NFT và recovery | [frontend/src/app/](frontend/src/app/), [integrations/](frontend/src/integrations/) |
| Marketplace | Yêu cầu mua, hủy Pending, Merchant duyệt/từ chối, giữ chỗ, draft cố định và đối soát payment/payer | [marketplace_api.py](backend/app/marketplace_api.py), [marketplace_store.py](backend/app/marketplace_store.py) |
| Catalog | Đọc game/sản phẩm/phân trang qua API, lọc active và sản phẩm đã tiêu thụ bởi payment xác minh | [catalog_api.py](backend/app/catalog_api.py) |
| Persistence | Draft/R snapshot bất biến, attempt/hash, index invoice, proof và checkpoint listener bền | [operational_store.py](backend/app/operational_store.py), [payment_store.py](backend/app/payment_store.py) |
| Chứng từ | SIWE/resource access, Invoice/Profile JSON, Receipt PDF, AES-256-GCM, CID mapping và handoff recovery | [wallet_auth.py](backend/app/wallet_auth.py), [documents.py](backend/app/documents.py), [receipts.py](backend/app/receipts.py) |

### Quy tắc tiền và Loyalty

| Nội dung | Quy tắc trong contract hiện tại |
|---|---|
| Đơn vị | MyUSD có **2 decimals**; `100 raw = 1 MyUSD`. API biểu diễn tiền bằng chuỗi thập phân và giữ trường raw |
| Ưu đãi | 0 NFT: 0%; 1–2 NFT: Silver 10%; 3–4 NFT: Gold 15%; từ 5 NFT: Diamond 20%; không cộng dồn |
| Làm tròn | Round Half Up trên số thực trả, tại độ chính xác raw của MyUSD |
| Thưởng | Một NFT cho mỗi hóa đơn đủ điều kiện khi **thực trả >100 MyUSD**, tức `>10000 raw` |
| Xét hạng | Đọc số NFT trước payment; NFT mới tác động các lần thanh toán sau |
| Nguyên tử | Thu token, ghi Paid và mint đủ điều kiện cùng transaction; mint lỗi làm revert payment |
| Lịch sử | Giá gốc, giảm giá và thực trả được giữ sau khi ví lên hạng hoặc Merchant rút tiền |

Vòng đời hóa đơn là `Unpaid → Paid → Withdrawn`. `Pending`, `Unknown`, `Failed` thuộc trạng thái thao tác/giao diện; trạng thái tài liệu được quản lý riêng. Contract hiện chưa có bước xác nhận giao hàng.

<a id="trang-thai"></a>

## 4. Trạng thái triển khai

| Thành phần | Trạng thái theo source | Bằng chứng và giới hạn |
|---|---|---|
| Contracts/MyUSD/NFT | Đã triển khai, có ABI, local demo và manifest Sepolia | 38 contract test đạt trong lượt kiểm tra trước trên cùng mã contract; chưa audit độc lập |
| Frontend chính | Đã tích hợp API/ethers, ví/SIWE, thanh toán, Marketplace, chứng từ và recovery | 167 Node test, lint/build đạt; chưa chạy lại browser/MetaMask E2E |
| API/persistence | Đã mount auth, operations, Marketplace, documents và catalog vào FastAPI | 205 backend test đạt; 66 test DB bị skip do thiếu cấu hình DB test riêng |
| Payment/Receipt workers | Checkpoint/proof commit nguyên tử, dừng khi block hash đổi; Receipt handoff/ACK và retry | Có source và test; chưa chạy lại worker với DB/Kubo thực trong lượt này |
| Database/catalog deployment | README backend ghi nhận PostgreSQL/Supabase, runtime grants/RLS và catalog demo đã triển khai | Minh chứng vận hành riêng nằm ngoài Git; không tái xác minh dữ liệu remote trong lượt này |
| Sepolia | Manifest `sepolia-v1`, script readiness và quy trình E2E thủ công | Chưa thu lại bằng chứng đầy đủ create/approve/pay/NFT/withdraw/Receipt và quyền tài liệu |
| Gallery mock | Còn entry phát triển riêng `dev.html` | Không là nguồn dữ liệu của ứng dụng chính hoặc entry production mặc định |

### Deployment được ghi nhận

Nguồn: [manifest Sepolia](contracts/ignition/deployments/payments-11155111-sepolia-v1.manifest.json), chain **11155111**, block triển khai Gateway **12296009**.

| Contract | Địa chỉ trong manifest |
|---|---|
| MyUSD | `0xCEAbdE0d1321737C39A7b27e8eCBD691F294f7E7` |
| MyUSDLoyaltyNFT | `0xB8081F94EAFA94bfE2bF17259Cf905186783c4aC` |
| PaymentGateway | `0x06E1fbaa15eD7737449eb73753c812Eb4f8F06C4` |

> [!NOTE]
> Tài liệu con giữ nhiều mốc lịch sử về scaffold, mock, router chưa mount hoặc chưa deploy. Hiện trạng ở README này được đối chiếu source trên `main`; ghi chú lịch sử và kế hoạch không tự chứng minh nghiệm thu. `docs/local/` hiện được ignore, không phải bộ tài liệu có thể tái lập từ clone mới.

<a id="kien-truc"></a>

## 5. Kiến trúc tổng quan

```mermaid
flowchart TB
    Users["Merchant / Customer"] --> UI["React / Vite - GameVault"]
    UI -->|Request signature / transaction| Wallet["MetaMask / EIP-1193"]
    Wallet -->|User-signed transactions| RPC["Sepolia or Hardhat RPC"]
    UI -->|Same-origin /api| API["FastAPI - Auth / Operations / Marketplace / Documents"]
    API -->|Read / verify| RPC
    API --> DB[("PostgreSQL - snapshots / attempts / proofs / CID")]
    API --> Catalog[("Catalog DB - read-only connection")]
    RPC --> Gateway["PaymentGateway"]
    Gateway --> Token["MyUSD ERC-20"]
    Gateway --> NFT["Loyalty NFT ERC-721"]
    Listener["Payment listener"] -->|Verify logs / receipts| RPC
    Listener -->|Proof + checkpoint| DB
    Worker["Receipt worker"] --> DB
    Worker --> Storage["AES-256-GCM / Kubo IPFS"]
    API --> Storage
```

Blockchain quyết định invoice/quote/payment. PostgreSQL lưu snapshot, index, attempt và bằng chứng; dữ liệu client hoặc approve thành công không tự xác nhận Paid. `GET /payments/verify` chỉ đọc; listener ghi bằng chứng và checkpoint. Receipt readiness tách khỏi Paid/Withdrawn; lỗi tài liệu không đảo payment hoặc chặn owner withdraw hợp lệ.

```text
Invoice identity = chain_id + gateway_address + invoice_id
Event identity   = chain_id + tx_hash + log_index
```

Session SIWE gắn ví/chain và kiểm quyền từng tài nguyên. Frontend gọi API cùng origin; Vite bỏ prefix `/api` khi proxy tới FastAPI. Catalog dùng DSN riêng, không tự fallback sang DSN migration owner. Production cần reverse proxy tương đương.

<a id="cong-nghe"></a>

## 6. Công nghệ sử dụng

| Lớp | Công nghệ / phiên bản khai báo | Vai trò |
|---|---|---|
| Contract | Solidity compiler `0.8.34`, EVM target `cancun` | Hóa đơn, thanh toán, token và NFT |
| Toolchain | Hardhat `^3.22.0`, ethers `^6.17.0`, TypeScript `~6.0.3`, Ignition, forge-std `v1.17.0` | Build/test/deploy |
| Thư viện contract | OpenZeppelin Contracts `5.6.1` | ERC-20/ERC-721, AccessControl, SafeERC20, ReentrancyGuard |
| Frontend | React `^19.3.1`, Vite `^8.4.0`, ethers `6.17.0`, ESLint `^10.15.0` | JavaScript/JSX, routing, Web3 và kiểm tra |
| Backend | Python, FastAPI, Web3.py, HTTPX, python-dotenv | API, RPC, auth và dịch vụ off-chain |
| Persistence | PostgreSQL, Psycopg `>=3.2,<4` | Operational data, payment, session, chứng từ, catalog |
| Documents | ReportLab, cryptography/AES-GCM, Kubo/IPFS | PDF, mã hóa, pin và tải chứng từ |
| Kiểm thử | pytest, Solidity/Mocha, Node test runner; Playwright/Edge tùy chọn | Unit, API, SQL và browser checks |

Phiên bản lấy từ [contracts/package.json](contracts/package.json), [hardhat.config.ts](contracts/hardhat.config.ts), [frontend/package.json](frontend/package.json) và [requirements.txt](backend/requirements.txt). Hai thư mục Node có lockfile; phần lớn dependency Python chưa pin. Docker demo dùng `postgres:16-alpine` và `ipfs/kubo:v0.43.1`, không đại diện phiên bản mọi môi trường.

<a id="cau-truc"></a>

## 7. Cấu trúc repository

```text
.
├── contracts/
│   ├── contracts/            # Gateway, MyUSD, NFT, core/registry và Solidity tests
│   ├── abi/                  # Public ABIs
│   ├── ignition/             # Modules và manifest Sepolia
│   ├── scripts/              # Deploy, preflight, demo, export ABI
│   └── test/                 # Mocha/TypeScript tests
├── backend/
│   ├── app/                  # API, auth, persistence, workers, PDF/AES/IPFS
│   ├── migrations/           # Evidence, operational schema, checkpoint, Marketplace
│   ├── setup/                # EPIC-03/04, runtime grants và catalog SQL
│   ├── tests/                # Unit/API/SQL tests và ABI/config fixtures
│   ├── certs/                # Public database CA và hướng dẫn TLS
│   └── demo/                 # Demo EVM fixture độc lập
├── frontend/
│   ├── src/app/              # Routing, layouts, provider và payment store
│   ├── src/features/         # Catalog, Marketplace, invoices, checkout, documents...
│   ├── src/integrations/     # API/Web3 adapters và transaction client
│   ├── src/shared/           # UI và money utilities
│   ├── src/dev/              # Gallery mock lịch sử, entry riêng
│   ├── tests/                # Node tests
│   ├── scripts/              # Browser/local integration checks
│   └── visual-checks/        # Minh chứng UI đã lưu
├── scripts/
│   ├── gamevault-hardhat/    # Bootstrap, cấp ETH local, seed và verify
│   └── sepolia-e2e/          # Chuẩn bị và thu bằng chứng E2E thủ công
├── docs/assets/              # Logo UIT dùng trong README
├── TEAMWORK.md               # Bàn giao và phân công, có phần lịch sử
└── requirement.md            # Quyết định nghiệp vụ, có phần lịch sử
```

`Counter` là ví dụ toolchain; `InvoiceRegistry` thuộc giai đoạn tạo/đọc độc lập. Thanh toán dùng `PaymentGateway` cùng manifest/ABI đúng phiên bản.

<a id="moi-truong"></a>

## 8. Yêu cầu môi trường

| Thành phần | Điều kiện |
|---|---|
| Node.js/npm | Tương thích Hardhat 3/Vite 8; lượt kiểm tra dùng Node.js **26.14.0** |
| Python | Lượt kiểm tra dùng **3.12.10** và `.venv`; chưa công bố phiên bản tối thiểu |
| PostgreSQL | Schema/quyền runtime đúng module; DB kiểm thử phải dùng riêng |
| Docker Desktop | Dùng cho PostgreSQL/Kubo trong quy trình demo Hardhat bên dưới |
| MetaMask | Ví theo đúng mạng, tài khoản và origin SIWE; Sepolia cần ETH testnet |
| RPC | Sepolia chain `11155111` hoặc Hardhat loopback chain `31337` |
| Kubo/key mã hóa | RPC riêng và khóa AES ổn định để đọc lại các chứng từ đã mã hóa |
| Playwright + Edge | Chỉ cần cho browser checks; chưa nằm trong frontend dependencies |

Lệnh dùng **PowerShell**, từ gốc repository nếu không ghi khác. `npm.cmd` tránh Windows chặn `npm.ps1`; shell khác có thể dùng `npm`. Cài/build mới cần Internet, cache ghi được và Git để lấy `forge-std`. Chưa có khóa runtime cấp repository hoặc lockfile Python.

<a id="cai-dat"></a>

## 9. Cài đặt và cấu hình

### 9.1. Dependencies

```powershell
npm.cmd ci --prefix contracts
npm.cmd run build --prefix contracts
npm.cmd ci --prefix frontend
python -m venv backend/.venv
.\backend\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
if (-not (Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
```

### 9.2. Cấu hình runtime

[backend/.env.example](backend/.env.example) hiện là template tên biến để trống. Khi chạy lệnh backend từ `backend/`, cấu hình theo deployment đang dùng:

| Nhóm biến | Mục đích |
|---|---|
| `PAYMENT_DEPLOYMENT_MANIFEST` | Sepolia: `../contracts/ignition/deployments/payments-11155111-sepolia-v1.manifest.json` |
| `SEPOLIA_RPC_URL` | RPC Sepolia riêng của môi trường |
| `PAYMENT_GATEWAY_ABI_PATH`, `INVOICE_GETTER_*`, `INVOICE_STATUS_MAP`, `MYUSD_DECIMALS`, `PAYMENT_EVENT_*` | Mapping getter/event thực; tham khảo [gateway-config.json](backend/tests/fixtures/gateway-config.json), decimals bắt buộc `2` |
| `PAYMENT_DATABASE_URL` | DSN runtime đã hạn chế quyền cho payment/operations/auth/documents/Marketplace |
| `CATALOG_DATABASE_URL` | DSN đọc catalog riêng; remote yêu cầu TLS `verify-full` và CA phù hợp |
| `SIWE_ORIGIN` | Chính xác origin UI: Sepolia local mặc định `http://127.0.0.1:5173` |
| `IPFS_RPC_ORIGIN`, `DOCUMENT_ENCRYPTION_KEY_HEX` | Kubo RPC riêng; khóa AES 32 byte ở dạng hex, giữ ổn định và sao lưu riêng |
| `INVOICE_VND_RATE` | R tham khảo khi chốt create, lưu vào snapshot; không là tỷ giá trực tiếp |
| `GAMEVAULT_NETWORK`, `HARDHAT_RPC_URL` | Hardhat: `hardhat` và RPC loopback; bootstrap sinh profile `.env.hardhat` |

Frontend mặc định bundle manifest Sepolia và proxy API cổng 8000 theo [vite.config.js](frontend/vite.config.js). Mode `gamevault-local` cần `GAMEVAULT_MANIFEST`/`GAMEVAULT_API_ORIGIN` trong profile do bootstrap sinh; không suy cấu hình từ các tên `VITE_*` cũ trong template.

> [!WARNING]
> Không commit RPC credential, DSN, private key, session, khóa AES hoặc tài liệu cá nhân. Không đưa secret vào `VITE_*`/bundle. Mất khóa AES ban đầu sẽ không giải mã được chứng từ cũ. Khóa ví demo chỉ dùng trên Hardhat local.

### 9.3. Database và deployment

Đối với DB hiện có, kiểm tra schema/quyền trước khi áp SQL. Không chạy hàng loạt `python -m app.payment_store` để thử kết nối DB ứng dụng: initializer quét tất cả migrations, bao gồm schema kết hợp nhiều module.

- EPIC-03/runtime grants: [setup/epic03/README.md](backend/setup/epic03/README.md).
- SIWE, documents và receipts: [setup/epic04/](backend/setup/epic04/), theo thứ tự được nêu trong [backend README](backend/README.md).
- Checkpoint/Marketplace: migrations [005](backend/migrations/005_payment_listener_checkpoints.sql), [006](backend/migrations/006_marketplace.sql) và grants tương ứng.
- Catalog: [setup/catalog/](backend/setup/catalog/) là bundle riêng; không seed tự động. Marketplace cần sản phẩm active có Merchant hợp lệ.

Không cần redeploy Sepolia chỉ để chạy frontend/backend. Khi chủ đích deploy bộ contract mới, dùng [contracts/SEPOLIA.md](contracts/SEPOLIA.md), `.env.example` và `deploy/sepolia.example.json`; thay placeholder trước preflight/deploy.

<a id="chay-he-thong"></a>

## 10. Chạy hệ thống

### 10.1. Sepolia với cấu hình backend hiện có

Sau khi DB, RPC, SIWE và Kubo đã sẵn sàng, chạy từng lệnh trong terminal riêng:

| Thư mục | Lệnh |
|---|---|
| `backend` | `.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000` |
| `backend` | `.\.venv\Scripts\python.exe -m app.watch_payments --interval 5` |
| `backend` | `.\.venv\Scripts\python.exe -m app.watch_receipts --interval 5` |
| `frontend` | `npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort` |

Mở <http://127.0.0.1:5173/#/customer/home>, <http://127.0.0.1:5173/#/merchant/invoices> và Swagger <http://127.0.0.1:8000/docs>. Dùng cùng origin với `SIWE_ORIGIN`; kết nối ví chưa đồng nghĩa đăng nhập SIWE.

| API backend | Phạm vi |
|---|---|
| `/health`, `/invoices`, `/payments/verify` | Health, đọc invoice, xác minh `InvoicePaid` |
| `/auth/*`, `/operations/*` | SIWE/session, prepare, attempts, hash, reconcile và recovery |
| `/purchase-requests*`, `/orders*`, `/merchant/*` | Marketplace có kiểm quyền ví |
| `/catalog/*` | Đọc danh mục công khai, phân trang và lọc sản phẩm |
| `/documents/*` | History, Invoice/Profile JSON, Receipt/CID/PDF và quyền tài nguyên |

Browser thêm prefix `/api`; Vite proxy bỏ prefix đó. `GET /health` không chứng minh RPC/DB/IPFS sẵn sàng. Payment listener khởi tạo từ block manifest và lưu cursor bền; `--observe-only` chỉ đọc, `--once` quét tới tip rồi thoát. Sepolia mặc định quét 10 block/request; block hash checkpoint đổi thì dừng để đối soát.

Readiness chỉ đọc, từ `backend/`:

```powershell
.\.venv\Scripts\python.exe -m app.check_deployment
.\.venv\Scripts\python.exe -m app.check_persistence
```

### Demo GameVault trên Hardhat Local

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

Catalog cần cấu hình `CATALOG_DATABASE_URL` riêng trong profile API; bootstrap trên tạo phần payment/auth/documents/Marketplace, không tự tạo/seed catalog. Hướng dẫn E2E Sepolia thủ công và thu bằng chứng: [scripts/sepolia-e2e/README.md](scripts/sepolia-e2e/README.md).

<a id="kiem-thu"></a>

## 11. Kiểm thử

Chạy mỗi nhóm từ gốc repository:

```powershell
# Contracts
npm.cmd run typecheck --prefix contracts
npm.cmd test --prefix contracts
```

```powershell
# Frontend
npm.cmd test --prefix frontend
npm.cmd run lint --prefix frontend
npm.cmd run build --prefix frontend
```

```powershell
# Backend
cd backend
.\.venv\Scripts\python.exe -m pytest -q -rs
```

**SQL integration:** đặt `BPG_TEST_DATABASE_URL` cho DB test riêng. Test triển khai role cần thêm `BPG_TEST_ROLE_SETUP=1` và có thể tạo/xóa DB/role. Catalog tests cần `BPG_CATALOG_TEST_DATABASE_URL`, opt-in role setup và server riêng tại `127.0.0.1:55435`. Không dùng DSN Supabase/DB demo đang sử dụng làm test DSN.

**Browser/integration opt-in:** xem [frontend README](frontend/README.md) để chọn script, fixture và biến môi trường. Playwright/Edge phải được cài sẵn. `check-hardhat-integration.mjs` gửi giao dịch local thật; các script Marketplace cần stack test riêng và opt-in, không chạy trên DB demo đang dùng. Browser fixture checks không thay nghiệm thu extension MetaMask/Sepolia.

### Kết quả kiểm tra ngày 14/12/2026

| Kiểm tra | Kết quả | Giới hạn |
|---|---|---|
| Frontend `npm ci` | Đạt theo lockfile mới | npm báo 2 dependency advisories; chưa xử lý trong thay đổi tài liệu |
| Frontend Node tests | **167 passed** | Logic/model/adapters với doubles; không tự chứng minh E2E |
| Frontend lint/build | Đạt | Build cảnh báo chunk JavaScript >500 kB sau minify |
| Backend pytest | **205 passed, 66 skipped** | Các test cần DB/role/catalog test server riêng chưa chạy |
| Contracts | **38 passed**: 32 Solidity, 6 Mocha | Kết quả local trước đó trên cùng source contract; có Counter mẫu và fuzz 256 lượt/ca |
| Demo contract local | Hai invoice, hai NFT, rút 228.00 MyUSD | Kết quả local trước đó trên cùng script; không là demo full stack mới |

Chưa chạy lại Docker bootstrap, workers với DB/IPFS thực, browser E2E hoặc giao dịch Sepolia trong lượt cập nhật README. Demo Python/Py-EVM độc lập trong `backend/demo/` từng gặp lỗi dependency `safe-pysha3` do thiếu C++ Build Tools trên Windows; đây là luồng khác với demo Hardhat full stack.

<a id="demo"></a>

## 12. Demo và minh chứng

Kịch bản demo theo source: Merchant tạo hóa đơn → Customer đăng nhập SIWE → approve nếu cần → pay theo quote → listener xác minh → Receipt worker tạo PDF mã hóa/pin IPFS → ví có quyền xem chứng từ → Merchant withdraw. Marketplace bổ sung yêu cầu mua/duyệt và order trước create; các trạng thái payment/order/document được đối soát riêng.

[Script contract local](contracts/scripts/deploy-payments.ts) đã kiểm hai invoice giá gốc 120.00 MyUSD: lần đầu trả **120.00**, lần sau Silver trả **108.00**, nhận tổng hai NFT; sau withdraw Merchant nhận **228.00**, Gateway còn **0.00**. Fixture [local-invoice-paid.json](backend/tests/fixtures/local-invoice-paid.json) và [test_gateway_abi.py](backend/tests/test_gateway_abi.py) đối chiếu log/getter/ABI.

Minh chứng full stack do các script sinh nằm trong `docs/local/` ngoài Git. Manifest Sepolia ghi deployment/role/funding, không thay bằng chứng thanh toán hoặc quyền tài liệu mới được quan sát.

<details>
<summary>Ảnh gallery mock lịch sử có sẵn trong repository</summary>

Các ảnh dưới đây minh họa thiết kế cũ; không phải ảnh nghiệm thu ứng dụng tích hợp trên main hiện tại.

![Merchant gallery mock](frontend/visual-checks/desktop.png)

![Customer Checkout gallery mock](frontend/visual-checks/customer/checkout-1440.png)

Xem [report Merchant](frontend/visual-checks/report.json), [report Customer](frontend/visual-checks/customer/report.json) và [ảnh mobile](frontend/visual-checks/customer/checkout-390.png). Gallery hiện mở qua `/dev.html`; không xác minh thanh toán thật.

</details>

<a id="han-che"></a>

## 13. Hạn chế và hướng phát triển

| Hạn chế / phần chưa xác minh | Hướng tiếp theo |
|---|---|
| Chưa tái kiểm toàn luồng Sepolia/MetaMask/DB/IPFS trong lượt này | Thu hash, invoice identity, NFT, quyền đọc và kết quả PDF theo kịch bản E2E |
| Sản phẩm/game dùng dữ liệu demo, catalog chỉ đọc | Chốt CRUD, nguồn dữ liệu và quy trình bàn giao tài khoản thật |
| Recovery có guard và cancellation/reconciliation theo bằng chứng, còn các tình huống pre-hash cần đối soát | Mở rộng test mất response, restart và giao dịch chưa rõ kết quả; không tự resend |
| Listener dừng khi checkpoint hash thay đổi | Hoàn thiện chính sách confirmation và quy trình xử lý reorg |
| Kubo demo chạy offline, pin không chứng minh khả dụng trên public IPFS | Chốt topology, retention, backup và kiểm chứng truy xuất ngoài máy |
| Khóa AES/dependency/runtime cần vận hành tái lập | Chuẩn hóa backup/key lifecycle, pin dependency, xử lý advisories và tối ưu bundle |

Chưa có số đo throughput/latency, SLA production hoặc audit độc lập để công bố. VIP 15%/20%, Soulbound và metadata động là các mở rộng được ghi trong [requirement.md](requirement.md); chưa có bằng chứng nghiệm thu riêng cho phần mở rộng trong repository.

<a id="thanh-vien"></a>

## 14. Thành viên và phân công

Theo [TEAMWORK.md](TEAMWORK.md), nguồn phân công ngày 05/12/2026; chưa xác minh lại assignee Jira hoặc phân công cuối kỳ.

| Thành viên / thông tin hiện có | Phạm vi được ghi nhận |
|---|---|
| Nguyễn Hữu Nhiệm | EPIC-01 — Smart Contract & Payment Core |
| Điền Quốc Huy | EPIC-02 — MyUSD ERC-20 và Loyalty NFT |
| Trần Hồng Phúc | EPIC-03 — Frontend DApp & Web3 Integration |
| Tài khoản `23520523` | EPIC-04 — IPFS Storage & Access Control; chưa có họ tên xác nhận trong bàn giao |
| Chưa có phân công cá nhân xác nhận | EPIC-05 — Integration, Security & Testing; EPIC-06 — Documentation, Presentation & Demo |

<a id="tai-lieu"></a>

## 15. Tài liệu tham khảo

### Tài liệu dự án

| Tài liệu | Nội dung |
|---|---|
| [Backend](backend/README.md) | Catalog, SIWE, documents, receipts, persistence và lịch sử triển khai |
| [Frontend](frontend/README.md) | Routes, Marketplace/Web3, workflow/recovery, cấu hình và browser checks |
| [Gateway/Sepolia](contracts/SEPOLIA.md) | ABI/interface, preflight và deploy/resume; có ghi chú trạng thái lịch sử |
| [Manifest Sepolia](contracts/ignition/deployments/payments-11155111-sepolia-v1.manifest.json) | Version, chain, địa chỉ/ABI và evidence deployment |
| [EPIC-01](contracts/EPIC01.md) | Lõi hóa đơn và lịch sử registry-only |
| [DB/runtime setup](backend/setup/epic03/README.md) | Schema/quyền hạn, TLS và deployment record |
| [Manual Sepolia E2E](scripts/sepolia-e2e/README.md) | Chuẩn bị stack và thu minh chứng theo vai trò |
| [Quyết định nghiệp vụ](requirement.md) / [Bàn giao nhóm](TEAMWORK.md) | Quy tắc, phân công; cần đối chiếu các mục tiến độ cũ với source |

### Nguồn kỹ thuật và nhận diện

- [Nhận diện thương hiệu UIT](https://www.uit.edu.vn/bai-viet/nhan-dien-thuong-hieu): [logo bản web](https://www.uit.edu.vn/media/Logo_UIT_Web_62171ff6af.png) lưu nguyên bản tại `docs/assets/uit-logo.png`.
- [Solidity](https://docs.soliditylang.org/) · [Hardhat](https://hardhat.org/docs) · [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/5.x/) · [ERC-20](https://eips.ethereum.org/EIPS/eip-20) · [ERC-721](https://eips.ethereum.org/EIPS/eip-721).
- [React](https://react.dev/) · [Vite](https://vite.dev/guide/) · [FastAPI](https://fastapi.tiangolo.com/) · [Web3.py](https://web3py.readthedocs.io/) · [PostgreSQL](https://www.postgresql.org/docs/) · [IPFS](https://docs.ipfs.tech/).
- [Bảng công việc BPG](https://10a1tranhongphuc2021.atlassian.net/jira/software/projects/BPG/boards/1/backlog) và [Figma](https://www.figma.com/design/l0oK8ipMc3gSyzwf2dzcjI/Blockchain-Payment-Gateway?node-id=12-23), có thể yêu cầu quyền truy cập.
