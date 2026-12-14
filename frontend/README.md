# GameVault frontend

React + Vite + JavaScript, dùng ethers cho Web3. Backend Python/Web3.py là thành phần riêng.

## Chạy local

Tại `frontend/`:

```powershell
npm ci
npm run dev
```

Nếu PowerShell/npm làm mất tham số của Vite, chạy trực tiếp:

```powershell
node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5173 --strictPort
```

Vite chuyển `/api/*` tới backend `http://127.0.0.1:8000`, bỏ prefix `/api`.
Mở `http://127.0.0.1:5173` với `SIWE_ORIGIN` backend cùng giá trị. Dev server
mặc định dùng cổng cố định; truy cập trang qua `localhost` được chuyển về `127.0.0.1`
để tránh lỗi `/auth/challenge` 403. Hardhat dùng `127.0.0.1:5175` và SIWE tương ứng.
Không đổi Origin header hoặc mở rộng allowlist để bỏ qua kiểm tra SIWE.
Production cần reverse proxy cùng origin tương đương để giữ cookie xác thực.
Ứng dụng đóng gói manifest public EPIC-01 trong `contracts/ignition/deployments/`;
RPC riêng, DB credentials và khóa bí mật không đưa vào frontend.

### Demo Hardhat Local và kiểm thử tích hợp

Thiết lập môi trường riêng theo [README gốc](../README.md#demo-gamevault-trên-hardhat-local).
Chế độ `gamevault-local` dùng manifest được bootstrap sinh ra, frontend `5175`, API
`8001`, chain `31337`; chế độ mặc định vẫn dùng manifest Sepolia và API `8000`.
Nhãn mạng và liên kết hóa đơn luôn theo manifest. Không dùng explorer Sepolia cho hash local.

```powershell
node node_modules/vite/bin/vite.js --mode gamevault-local --host 127.0.0.1 --port 5175 --strictPort
node scripts/check-hardhat-integration.mjs
```

Script thứ hai yêu cầu môi trường demo/seed và Playwright đã có; có thể chỉ định
`PLAYWRIGHT_MODULE` bằng file URL của package. Script dùng ví test được bootstrap
sinh riêng, ký SIWE và gửi giao dịch thật lên Hardhat; không giả lập API hoặc dữ
liệu contract. Khóa test chỉ đọc trong tiến trình Node kiểm thử, không đưa vào browser
hay bundle. Script từ chối chain khác `31337`/client khác Hardhat. Mỗi lần chạy tạo
thêm invoice test, approve/pay/withdraw trên local, không gửi lên Sepolia.

Kết quả/ảnh lưu trong `docs/local/gamevault-hardhat/` ngoài Git. Không thay thế
nghiệm thu extension MetaMask hoặc Sepolia. Recovery hủy create kiểm tra backend trước
khi khôi phục đúng Draft ID; lần ký mới luôn cần hành động chủ động.

## Khu vực và điều hướng

- Customer: `/#/customer/home`, `/#/customer/catalog?game=tft`,
  `/#/customer/product?game=tft&product=TFT-DEMO-001`, `/#/customer/checkout?invoice=ID`,
  `/#/customer/history`, `/#/customer/nft`, `/#/customer/account`.
- Marketplace Customer: `/#/customer/orders`, `/#/customer/orders/detail?id=UUID`,
  `/#/customer/purchase-requests`, `/#/customer/purchase-requests/detail?id=UUID`.
- Merchant: `/#/merchant/invoices`, `/#/merchant/create`,
  `/#/merchant/detail?invoice=ID`, `/#/merchant/profile`, `/#/merchant/account`.
- Marketplace Merchant: `/#/merchant/purchase-requests`,
  `/#/merchant/purchase-requests/detail?id=UUID`, `/#/merchant/orders/detail?id=UUID`,
  `/#/merchant/create?order=UUID` (bản nháp cố định từ đơn hàng).
- Merchant có thêm `/#/merchant/dashboard` và `/#/merchant/orders` để xem tổng quan,
  trạng thái Marketplace và các trường hợp cần đối soát.
- Menu ba gạch chỉ chứa chức năng của khu vực đang mở. Merchant có sidebar trên desktop.
  Trang tài khoản có liên kết chuyển khu vực; mở khu vực không cấp quyền Merchant.
- Liên kết cũ `/customer/live` và `/merchant/live` được chuyển sang route mới.
  Liên kết hóa đơn được tạo bởi ứng dụng chứa chain/Gateway/invoice identity.
- `demo` và `view` bị loại khỏi URL ứng dụng chính. Trang trạng thái không tự suy ra
  thành công từ URL hoặc kịch bản. Route không tồn tại hiển thị thông báo rõ ràng.

## Cấu trúc

```text
src/
  app/             # routes, layouts, WalletSessionProvider, payment store
  features/        # account, catalog, marketplace, invoices, checkout, transactions, loyalty, documents
  integrations/    # api clients và web3 adapters/transactions
  shared/          # UI primitives và xử lý tiền chính xác
  styles/          # style dùng chung và responsive
  dev/             # gallery mock cũ, entry riêng
```

`app` ghép các feature; feature dùng chung state qua provider và gọi boundary
`integrations`. UI không tự triển khai HTTP/RPC hoặc nhân bản trạng thái thanh toán.
Tests và scripts đã dùng các đường dẫn mới; không giữ lớp export tương thích ở thư mục cũ.

## Marketplace: đặt mua đến invoice đã xác minh

Customer mở chi tiết acc → xác nhận đặt mua → yêu cầu Pending. Merchant vào **Yêu cầu mua**
để từ chối hoặc duyệt giữ chỗ và tạo bản nháp. Merchant xem bản nháp cố định rồi chủ động
**Ký và tạo hóa đơn**. Đơn hàng Customer tự cập nhật để mở Checkout từ invoice đã xác minh.
Đặt mua/duyệt không chuyển MyUSD; Customer chỉ hủy yêu cầu Pending.

Lớp `marketplaceApi.js` dùng SIWE cookie và đọc lỗi E1, kể cả dạng FastAPI `detail.error`.
Không gửi giá, Merchant hoặc trạng thái thanh toán làm dữ liệu tin cậy. Số tiền API là
Decimal String; link thanh toán phải khớp chain/Gateway trong manifest. Draft ID,
Marketplace Order UUID và string orderId trên contract là các tham chiếu riêng.

Backend cần schema `006_marketplace.sql` của Phase 03 và quyền runtime hiện có.
Catalog chỉ đọc; sản phẩm phải active và có `merchant_address` hợp lệ. Không tự gán ví
Merchant, tạo dữ liệu mẫu, triển khai CRUD catalog hoặc thay đổi contract/ABI.

Browser regression opt-in: `node scripts/check-marketplace-ui.mjs`. Chỉ dùng stack
Hardhat/API/PostgreSQL **dùng riêng cho test**, chain 31337, các tài khoản RPC đã mở khóa
và fixture `tft/TFT-PHASE1` giá 29.00 MyUSD, Merchant là RPC account thứ tư. Script tạo
yêu cầu, duyệt và gửi một giao dịch create thật; không chạy trên DB/demo đang sử dụng.
Cấu hình `MARKETPLACE_TEST_ISOLATED=1`, `MARKETPLACE_UI_URL` (loopback, có `/` cuối),
`MARKETPLACE_RPC_URL` và `PLAYWRIGHT_MODULE` (file URL đến Playwright đã cài).
Ảnh/kết quả nằm trong `docs/local/phase1-verification/` ngoài Git. Chưa thay thế nghiệm thu
extension MetaMask/Sepolia hoặc luồng approve/pay/withdraw của phase kế tiếp.

## Marketplace: thanh toán, đối soát và chứng từ

Checkout từ Order giữ `order=UUID` cùng chain/Gateway/invoice trong URL. Ứng dụng đối
chiếu Order với chain, đọc quote/allowance/balance và yêu cầu xác nhận approve/pay riêng.
Quote thay đổi buộc đọc và xác nhận lại. Paid trên chain được tách khỏi Order PAID và
Receipt: Order chỉ đổi theo proof đã lưu; ví trả khác giữ PAYMENT_REVIEW/reservation.
Không tải tài liệu riêng tư cho Customer trước khi backend đã đối soát đúng payer.

Receipt tự kiểm tra khi đang chuẩn bị; lỗi có thể thử tạo lại qua API EPIC-04 hiện có, không gửi token.
Sau create được xác minh, phiên Merchant tự xuất bản JSON từ snapshot backend, kể cả
khi tạo từ Order và không mở trang chi tiết. Customer chỉ đọc JSON đã xuất bản;
404 được kiểm tra lại tự động. Nếu IPFS ngừng hoạt động, khởi động lại Kubo rồi dùng
thao tác thử lưu/tạo chứng từ với ví có quyền. Không tạo lại invoice hoặc thanh toán lại.
JSON/PDF cần cả CID mapping trong DB, dữ liệu IPFS và khóa mã hóa ban đầu.
Lỗi Receipt không chặn owner withdraw invoice Paid. Lịch sử lấy số tiền đã trả; ví và
NFT/VIP đọc từ chain. Dashboard tổng hợp danh sách invoice qua app đầy đủ, kiểm lại chain,
chỉ cộng thực thu còn Paid vào khoản có thể rút. Không dùng giá catalog hoặc quote mới
để tính lại lịch sử. Customer có thể đặt hạn mức MyUSD hữu hạn tại trang tài khoản;
hạn mức mới thay thế số còn lại. Chưa có chức năng thu hồi allowance riêng hoặc CRUD catalog.

### Tự cập nhật và popup thao tác

- Các thao tác đặt mua, duyệt/từ chối/hủy, tạo hóa đơn, approve/pay/withdraw và đặt
  hạn mức dùng chung workflow. Hoàn tất thao tác sẽ đọc lại dữ liệu liên quan;
  màn tạo kiểm tra Order mới nhất trước khi chuẩn bị create để tránh gửi trùng từ bản nháp cũ.
- Không còn card trạng thái giao dịch hoặc nút tải lại trong luồng bình thường.
  Popup hiển thị bước chuẩn bị, chờ ký MetaMask, xác minh và cập nhật dữ liệu.
  Merchant dùng mascot Tí Nị; Customer dùng hình TFT/GTA theo đơn đang thao tác.
  Trang tài khoản không có ngữ cảnh game dùng nhãn GameVault.
- Tham chiếu giao dịch đang chờ được kiểm tra nền mỗi 4 giây khi trang đang hiển thị.
  Đây là nhịp kiểm tra UI, không thay thế chính sách confirmation của backend/chain.
  Chỉ đọc/gắn lại hash và reconcile; không tự gửi lại create/approve/pay/withdraw.
  Thành công đóng popup. Chờ xác minh có thể ẩn popup và tiếp tục xem trang;
  trang tài khoản có nút mở lại yêu cầu chưa hoàn tất.
- Lỗi giữ nguyên tham chiếu cần phục hồi và cung cấp thao tác thử xác minh trong popup.
  Hủy create trước hash vẫn phải được backend kiểm tra. Không xóa tham chiếu đã có
  thể broadcast chỉ vì timeout hoặc HTTP conflict. Một prepare bị từ chối dứt khoát
  trước khi mở signer không được giữ thành giao dịch giả đang chờ.
- Đổi ví/hết SIWE loại dữ liệu đến muộn. Metadata NFT không giữ popup thanh toán mở;
  số dư/NFT count đọc lại từ chain, chi tiết NFT đọc riêng ở trang NFT.
- `node scripts/check-workflow-ui.mjs` kiểm các trang/store FE thật với API/ví kiểm thử;
  `node scripts/check-phase45-ui.mjs` kiểm trạng thái và responsive. Cần Playwright
  đã cài và biến `PLAYWRIGHT_MODULE` nếu package nằm ngoài frontend. Các script này
  không kiểm thử SIWE/MetaMask/Sepolia thật và không dùng DB thật.

`node scripts/check-marketplace-payment-ui.mjs` là browser test opt-in cho stack dùng
riêng: các biến opt-in ở trên, thêm `MARKETPLACE_TEST_MANIFEST` trỏ tới manifest local.
Catalog test cần `tft/TFT-PHASE1` (29.00), `TFT-NFT` (120.00), `TFT-REVIEW` và
`TFT-CHECKOUT` (29.00), thuộc RPC account thứ tư. Cần listener thật và EPIC-04 với IPFS
cục bộ/key test riêng. Script gửi giao dịch thật trên Hardhat, cố ý làm mất response và
lỗi request Receipt, kiểm PDF/AES-GCM/IPFS và payer mismatch. Không chạy trên DB/chain
demo đang dùng. Kết quả lưu trong `docs/local/phase2-verification/`, ngoài Git; không
thay nghiệm thu extension MetaMask/Sepolia.

## Nguồn trạng thái và bảo mật

Wallet/session tồn tại suốt phiên điều hướng trong ứng dụng. Khôi phục ví chỉ đọc
`eth_accounts`; yêu cầu kết nối và ký cần thao tác chủ động. Kết nối ví không là SIWE.
GET session phải khớp ví/chain trước khi mở chức năng riêng tư. Mục 4 đã ghép phần
EPIC-04 từ `main` (`5789e50`) vào cấu trúc mới: trang tài khoản dùng challenge → ký
thông điệp → verify theo API `/auth` hiện có. Đăng xuất gọi backend thu hồi phiên;
đổi ví/mạng xóa dữ liệu và yêu cầu logout. Thời hạn lấy từ `expires_at` của session,
không đặt TTL frontend. Không có phiên giả hoặc endpoint tự tạo.

Merchant lập nháp, kiểm tra rồi ký tạo hóa đơn trước khi chia sẻ Checkout. Mỗi dòng
cố định quantity=1; tiền dùng string/BigInt, tối đa hai chữ số thập phân. Nháp chưa gửi
được giữ trong bộ nhớ khi chuyển trang, xóa khi đổi ví/mạng hoặc ngắt kết nối giao diện.

Checkout đối chiếu direct read/API và deployment identity. Đổi invoice ID xóa quote;
approve và pay được xác nhận riêng. Transaction client đọc lại quote/allowance/balance
và từ chối giá thay đổi trước khi ký. Withdraw chỉ bật cho owner của invoice Paid.
Paid/Withdrawn giữ số tiền lịch sử và hoàn tất tiến trình thanh toán, độc lập với Receipt.
VND chỉ tính khi có R snapshot của invoice, không dùng tỷ giá hiện tại làm fallback.

Attempt Pending/Unknown khóa gửi mới. Cache theo chain/Gateway/wallet chỉ là gợi ý;
server cung cấp unresolved attempts có kiểm quyền. Recovery/refresh chỉ đọc hoặc gắn
lại hash đã có để xác minh, không tự gửi create/approve/pay/withdraw. Đổi ví/mạng xóa
state riêng tư và bỏ phản hồi đến muộn. Ngắt kết nối giao diện không thu hồi cookie server.
Cache create ở bước `preparing` chỉ được giải phóng sau recovery 404 nếu cùng draft đã
có một invoice được index và xác minh trên chain, khớp owner/mạng/Gateway/Order ID/số tiền.
404 đơn lẻ, lỗi RPC hoặc tham chiếu đã có hash vẫn giữ chặn; unresolved thật vẫn được giữ.
Pre-hash release/cancellation vẫn TBD; không tự mở khóa khi ví báo từ chối ký.

## Mục 4 — catalog và ghép EPIC-04

- Đã khôi phục frontend mục 1–3 từ stash, giải quyết xung đột với EPIC-04 theo cấu trúc
  mới. `stash@{0}` còn được giữ để dự phòng; working tree không còn unmerged paths.
- Chọn game → danh sách → chi tiết là ba route riêng, có liên kết trực tiếp, Back và
  refresh. TFT/GTA có danh mục riêng; game/sản phẩm sai hoặc không khớp nhau trả
  trang không tìm thấy, không tự chọn sản phẩm khác. Ảnh lỗi có fallback hiển thị.
- Catalog hiện đọc Supabase qua API backend `/api/catalog/...`; đã bỏ nguồn mock
  `products.js`. Dataset demo có 12 TFT và 6 GTA6. Backend lọc active, trả giá dạng
  chuỗi chính xác và ảnh primary; trang hiển thị nhãn demo, mô tả và ảnh minh họa.
  Danh sách hỗ trợ phân trang; chi tiết đọc trực tiếp theo game + mã sản phẩm.
  Loading/lỗi/thử lại/rỗng/không tìm thấy là các trạng thái riêng; lỗi API không
  quay về mock. Phản hồi đến muộn sau chuyển game bị loại.
- Từ chi tiết, “Tôi đã có hóa đơn” mở bước nhập invoice. Không tạo hóa đơn tự động,
  không gán giá catalog thành quote hoặc trạng thái thanh toán. Customer vẫn cần
  invoice Merchant gửi; danh mục không chứng minh quyền sở hữu hàng tồn kho.
- History, Invoice JSON, Receipt PDF và Merchant Profile sử dụng component/API đã
  merge từ EPIC-04. Header ví được gửi cùng cookie; mỗi thao tác kiểm lại session.
  Dữ liệu đến muộn sau đổi ví/logout bị loại. Profile chỉ mở khi xác thực và backend
  kiểm owner. Invoice upload tự động chỉ cho create đã xác minh của đúng owner;
  retry upload không gửi lại giao dịch chain. Receipt không làm thay đổi Paid/Withdrawn.

**TBD / giới hạn:** catalog hiện có API chỉ đọc và dữ liệu demo trên Supabase.
Chưa triển khai Merchant CRUD, tài khoản game thật, tồn kho, giữ chỗ, sold hoặc
mua tự động tạo invoice. Các thuộc tính chưa chốt giữ trống, không suy diễn GTA V.
Migration BPG-21 “document catalog” là danh mục **chứng từ**, không phải catalog acc game.

Auth/chứng từ đã có code từ teammate nhưng môi trường vẫn cần schema, quyền DB,
SIWE origin, IPFS và khóa mã hóa theo [hướng dẫn backend](../backend/README.md).
Phần tích hợp catalog chỉ thêm cấu hình đọc DB riêng ở backend; không chạy lại
migration, seed hoặc ghi dữ liệu catalog/DB thanh toán/IPFS.
NFT dùng count/discount/token IDs/tokenURI thực; gateway ảnh và hiển thị metadata
đầy đủ còn cần handoff. Pre-hash release vẫn TBD.

## Gallery và kiểm tra

### Kiểm tra catalog Supabase

Backend cần `CATALOG_DATABASE_URL` riêng theo [README backend](../backend/README.md).
Chỉ cấu hình biến này ở server, không thêm DSN hay khóa Supabase vào frontend.
Frontend gọi GET `/api/catalog/games`, `/api/catalog/products` và
`/api/catalog/games/{game}/products/{code}` qua proxy có sẵn. Production cần reverse
proxy `/api` tương đương; `vite preview` tự nó không cung cấp backend API.
Catalog có thể đọc Supabase trong khi thanh toán vẫn dùng Hardhat Local.

```powershell
node scripts/check-catalog-ui.mjs
```

Script này mặc định dùng phiên thật `http://127.0.0.1:5175/`; có thể đặt
`CATALOG_UI_URL` và `PLAYWRIGHT_MODULE`. Script đối chiếu số acc TFT và GTA 6 với API hiện tại,
desktop/mobile, ảnh và link chi tiết sau refresh. Kịch bản rỗng/503 chỉ được chặn
trong browser test để kiểm tra UI/thử lại; không sửa Supabase. Script không ký ví,
không tạo invoice/giao dịch. Kết quả/ảnh nằm ngoài Git tại
`docs/local/catalog-integration-20261211/`.

Không có Supabase Realtime trong lượt này; reload hoặc chuyển trang đọc dữ liệu mới.

### Gallery và kiểm tra UI bằng fixture

Gallery Figma/mock cũ chỉ có tại `/dev.html#/customer/home?demo=1` hoặc
`/dev.html#/merchant/invoices?view=M01`. Không có liên kết gallery trong ứng dụng chính;
`dev.html` không thuộc entry production mặc định của `vite build`.

```powershell
npm test
npm run lint
npm run build
node scripts/check-live-ui.mjs
```

Script trình duyệt cần Playwright và Microsoft Edge đã cài; `PLAYWRIGHT_MODULE` có thể
là file URL package, `LIVE_UI_URL` chỉ định Vite URL (mặc định port 5174).
Script dùng EIP-1193/API doubles trong browser kiểm thử, không phát sinh giao dịch thật.
Ảnh desktop/mobile được ghi vào `visual-checks/role-refactor/`.
Scripts `check-customer-ui.mjs` và `check-merchant-ui.mjs` dành riêng gallery cũ.

Kiểm tra ngày 10/12/2026: 70 Node tests, lint và production build đã pass. Browser check
1440/390px đã qua chọn game/danh sách/chi tiết, GTA rỗng, ảnh lỗi, deep link/Back/refresh,
menu/focus, nháp, Auth guard, đăng nhập/đăng xuất chủ động, đọc tài liệu/download filename,
shared session, quote invalidation, Paid/Withdrawn, quyền withdraw, NFT, recovery và đổi ví.
Auth/RPC/Document API và nội dung PDF trong browser test là fixtures; chỉ xác minh nối
client, không chứng minh chữ ký SIWE/PDF backend/IPFS/Sepolia thực. Không phát sinh
transaction thật. Bundle hiện trên 500 kB có cảnh báo. Chưa nghiệm thu manual E2E.
