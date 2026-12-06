# React + Vite

## Customer UI và liên kết Merchant — mock only

Mở `http://localhost:5173/#/customer/home`. Footer hai giao diện có liên kết
**Customer (mẫu)** / **Merchant (mẫu)**; chi tiết hóa đơn Merchant có nút mở Checkout.
Hai giao diện dùng chung invoice/items/status trong bộ nhớ tại `App.jsx`.
Merchant tạo hóa đơn mẫu → Customer đăng nhập mẫu → approve mẫu → pay Pending →
bấm **Xác minh thành công (mẫu)** → Merchant thấy Paid và thử withdraw → Customer xem biên nhận.
Refresh đặt lại dữ liệu mock ban đầu; không có lưu bền hoặc khôi phục giao dịch thật.

- `src/customer/mockData.js`: dữ liệu trình bày, tái sử dụng fixture Merchant TFT 29.00 MyUSD.
- `src/customer/views.js`: nhóm trang/trạng thái; footer cho phép xem riêng từng trạng thái.
- `src/customer/stateDesigns.js`, `StatePages.jsx`: nội dung và component dùng chung
  cho các trạng thái đã đối chiếu Figma, không phải enum hay contract API.
- `src/customer/CustomerApp.jsx`, `customer.css`: trang chủ, loading, catalog/detail,
  checkout, trạng thái, lịch sử, tài liệu, tài khoản/NFT và thông tin công khai.
  Tái sử dụng Button/Card/Modal/Product/KeyValue của Merchant; không tạo từng trang cho từng frame.
- Asset nhân vật loading và các phần chim cánh cụt lấy từ Figma, lưu local.
  Loading chuyển sau hai giây theo prototype, không đại diện thời gian RPC.

**Đối chiếu Figma bổ sung 2026-12-06:** đã tải ảnh bìa GTA 6 gốc cho card trang chủ
(`9:372`), dùng đúng ảnh xe/palm/sunset, không dùng ảnh Jason của Loading.
Đã đối chiếu bố cục/nội dung Paid (`18:1814`), Withdrawn (`18:1880`),
Insufficient (`18:1546`), Unknown (`18:1212`); Documents preparing/unavailable/missing
(`19:2834`, `19:2875`, `19:2915`), Forbidden (`19:2955`), Session expired (`19:2994`);
popup kết nối ví (`18:1109`), xác nhận đăng nhập (`19:1941`), approve/pay
(`21:4188`, `21:4203`). Popup dùng lại Modal, desktop rộng 560px/padding 32px,
responsive trên mobile. Các nút kiểm tra trạng thái ở popup chỉ chuyển bước mock.
Nút kiểm tra lại lỗi tài liệu/Unknown không tự đổi payment hoặc gửi giao dịch.
Trang lỗi tài liệu dùng nội dung kịch bản Figma, dòng trạng thái vẫn phản ánh invoice
mock dùng chung; muốn xem ngữ cảnh Paid, hoàn tất payment mẫu trước khi chọn kịch bản.

**Còn thiếu đối chiếu:** Figma lại báo hết quota Starter giữa đợt đọc.
Chưa lấy lại được Not found (`18:1612`), Rejected (`18:1348`), RPC (`18:1678`),
Wrong network (`18:1480`), ký đăng nhập (`18:1093`) và Wallet changed (`19:3033`).
Các frame này giữ bản mock trước; Pending/Success/Failed/Recovering cũng chưa được
rà lại độ khớp trong đợt này. Chưa khẳng định toàn bộ Customer khớp từng pixel.
GTA không có sản phẩm thứ hai.
Chưa kết nối MetaMask/SIWE, blockchain, API, NFT, Receipt/IPFS; không tạo hash/CID giả.
Biên nhận chỉ là HTML mẫu, PDF bị vô hiệu hóa; trang JSON ghi rõ chưa có tài liệu thực.
Lịch sử/chứng từ riêng cần đăng nhập mẫu, không phải cơ chế bảo mật production.

Kiểm tra trình duyệt bằng `node scripts/check-customer-ui.mjs` với Playwright/Edge
đã có sẵn (`PLAYWRIGHT_MODULE` trỏ tới module nếu chưa cài trong dự án).
Script kiểm tra bốn kích thước, popup ở ba kích thước, Escape/quay lại,
retry tài liệu giữ Paid, khóa gửi lại Unknown, luồng chia sẻ Paid/Withdrawn và biên nhận;
ảnh/report nằm trong `visual-checks/customer/`. Đây là kiểm tra mock, không xác minh Sepolia.

## Merchant UI — BPG-15/BPG-18, mock only

Theo [page Merchant Figma](https://www.figma.com/design/l0oK8ipMc3gSyzwf2dzcjI/Blockchain-Payment-Gateway?node-id=12-23).
Chạy `npm run dev`, mở URL Vite (mặc định `http://localhost:5173/`). Trang đầu là
danh sách hóa đơn. Mở **Kịch bản mẫu** trong footer để xem đủ 33 frame: truy cập ví,
danh sách, tạo/chi tiết hóa đơn, withdraw, hồ sơ, lỗi quyền và xem tài liệu.
33 frame được gom thành 8 page component có trạng thái, dùng chung layout/card/
button/form/notice/identity/amount/product/modal. Hash routing hỗ trợ back/forward,
deep link và refresh, không cần package router mới.

- `src/merchant/mockData.js`: một fixture TFT **Cánh cụt hoàng gia, 29.00 MyUSD**,
  invoice/profile/context và asset local; không phải manifest/API schema.
- `src/merchant/scenarios.js`: mapping frame ID → page/state, draft arithmetic
  chính xác bằng BigInt; không thay quantity policy hoặc validation backend.
- `components.jsx`, `pages.jsx`, `MerchantApp.jsx`: hiển thị, điều hướng, state UI;
  giữ nguyên `src/services/checkoutPolicy.js` và logic backend hiện có.
- Inter được bundle local kèm OFL license trong `public/fonts/`. Ảnh TFT và QR
  lấy từ Figma, nằm `src/assets/merchant/`; không dùng URL Figma tạm khi chạy app.

**Giới hạn:** toàn bộ wallet/auth/create/withdraw/upload là chuyển fixture khi
người dùng bấm, không mở MetaMask hoặc gọi network/API. Pending/Unknown không tự
chuyển thành Success sau refresh, không tự resend. Draft/snapshot/profile sửa
trong RAM mất khi reload; đây không phải durable recovery. Khi hoàn tất create
mock trong cùng phiên, snapshot được dùng nhất quán ở list/detail/download.
Đổi kịch bản Paid/Withdrawn không phải payment verification. Không nhập secret.

Xem Receipt là **HTML preview**, chưa có PDF thật nên download PDF bị khóa. Tải
Invoice/Profile tạo JSON local có `mock: true`; không mã hóa/upload/CID/auth/RBAC
thật. QR và liên kết `gamevault-demo://` chỉ minh họa, không dùng thanh toán.
Không giả R, contract address, tx hash hoặc explorer. UI xem tài liệu không thay
module EPIC-04; còn chờ ABI/manifest/API/PostgreSQL và kiểm thử Sepolia.

Kiểm tra frontend: `npm run lint`, `npm run build`, `node --test tests/*.test.mjs`.
Browser check tùy chọn: có Microsoft Edge và Playwright sẵn có, chạy
`node scripts/check-merchant-ui.mjs`; có thể đặt `PLAYWRIGHT_MODULE` thành file URL
của package đã cài và `MERCHANT_BASE_URL` cho Vite URL. Script không tự cài package
hoặc browser. Kết quả mock và screenshot tại `visual-checks/`: 33 trạng thái ×
1440/1024/390/320px, tải font/ảnh, overflow, luồng create/refresh/withdraw/profile/
JSON và không phát sinh request ngoài app. Mobile là responsive adaptation từ
desktop Figma; chưa có frame mobile riêng làm căn cứ pixel-perfect.

## EPIC-03 — BPG-16 checkout policy

`src/services/checkoutPolicy.js` có hàm thuần `assessCheckout` cho phần kiểm tra
trước thanh toán, chưa nối UI/MetaMask/contract/API. Kết quả chỉ gợi ý bước
connect/blocked/approve-required/preflight-ready, không tự gửi hoặc xác nhận Paid.
Tên field/step là nội bộ, không chốt wire contract.

Caller phải đọc invoice trực tiếp chain, đối chiếu cùng identity/customer/token/
gateway và cung cấp quote, balance, allowance mới nhất bằng BigInt cùng raw unit.
Module không xác minh nguồn/freshness, không chuyển decimals, tính discount/VIP
hoặc dùng R hiện tại. Sau approve phải đọc lại allowance/quote và chạy kiểm tra
lại trước pay; hàm không tự thực hiện các lần đọc đó. Pending/Unknown chặn gửi lại.
`paymentPending=false` chỉ dùng khi đã xác định không có attempt chưa rõ kết quả.
Preflight-ready vẫn cần thao tác chủ động của người dùng, lưu attempt theo contract
đã chốt và kiểm contract/wallet cuối cùng; không là bằng chứng tích hợp thật.

Kiểm tra local không cài framework/dependency: `node --test tests/checkoutPolicy.test.mjs`.
Chạy thêm `npm run lint` và `npm run build`. Chưa có UI, ethers adapter, gửi approve/
pay hoặc nghiệm thu BPG-16 AC01–04. ABI/token units/deployment và persistence vẫn
chờ bàn giao; không giả lập chúng bằng giá trị mặc định.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
