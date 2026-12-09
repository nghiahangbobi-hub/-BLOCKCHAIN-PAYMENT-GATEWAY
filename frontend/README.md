# React + Vite

**Current UI 09/12/2026:** main Merchant/Customer routes use live data clients; mock scenarios require `?demo=1` (legacy Merchant `?view=…` also selects demo). See “Main UI and recovery” below. Earlier milestone descriptions are historical.

## I02 — client API và đối chiếu read model (07/12/2026)

Phần frontend I02 đã có; chưa cấu hình deployment thật hoặc nối màn hình mock:

- `src/web3/loadDeployment.js`: tải JSON từ URL public do caller chỉ định, validate
  theo manifest validator I01; không có URL/ABI/address mặc định hoặc fallback mock.
- `src/services/paymentApi.js`: GET `/invoices?invoice_id=…` và
  `/payments/verify?invoice_id=…&tx_hash=…` theo `backend/app/main.py` hiện tại.
  API base URL bắt buộc, hỗ trợ prefix nếu reverse proxy được cấu hình để bỏ prefix.
  Không tự thêm CORS/proxy/endpoint. Runtime nhận object manifest hoặc kết quả loader.
- Client kiểm identity, tiền string/raw/decimals/status; proof verified phải khớp
  chain/Gateway/invoice/hash và có block/log context hợp lệ. HTTP 200 không là Paid.
  Backend `unconfirmed` chỉ có status được giữ nguyên; context request được gắn riêng,
  không giả đó là các field trong response của server.
- `src/web3/readIntegration.js`: ghép direct read với API, đối chiếu merchant/order/
  giá gốc/status. Lệch trả `state: 'synchronizing'`, `invoice: null`; không chọn bên
  nào làm kết quả cuối. Dữ liệu API không có block context nên không hứa hai đường
  đọc ở cùng block. Khi verify, giữ invoice Withdrawn hiện hành, không lùi về Paid;
  proof đã verified nhưng chain chưa khớp vẫn là synchronizing.
- AbortSignal hủy/suppress kết quả đọc; không đặt timeout/retry/polling mặc định,
  không gửi transaction, không ghi React state. Credentials được omit vì đây là
  public API; SIWE/resource API của EPIC-04 chưa nằm trong client này. Không follow
  redirect hoặc xuất raw HTTP body/provider exception trong lỗi public.

```js
import { loadDeployment } from './src/web3/loadDeployment.js'
import { createReadIntegration } from './src/web3/readIntegration.js'
const manifest = await loadDeployment({ url: approvedPublicManifestUrl })
const reads = createReadIntegration({ manifest, provider: readOnlyProvider, apiBaseUrl })
const observation = await reads.readInvoice(invoiceIdString, { signal })
const payment = await reads.verifyPayment(invoiceIdString, transactionHash, { signal })
```

Các biến trong ví dụ phải do môi trường bàn giao; không có địa chỉ thử nghiệm được
đặt vào app. Chỉ `payment.state === 'verified'` mới là kết quả proof đã được đối chiếu;
`readInvoice` vẫn chỉ là observation, không tự xác minh một payment mới.
Client API từ chối manifest local-simulation vì backend hiện hardcode Sepolia;
reader I01 vẫn có thể đọc node local độc lập. Manifest validation không chứng minh
nguồn artifact đã được owner duyệt.

**Còn chờ trong I02:** cấu hình backend theo ABI/manifest chính thức, mapping Event và
historical thực; backend chưa decode custom error InvoiceNotFound thành 404 (có thể
trả 503). Client giữ lỗi 503, không tự đoán invoice không tồn tại. CORS/proxy,
RPC/API URL và lần chạy end-to-end cần môi trường nhóm; không được coi fixture test
là đã kết nối FastAPI hoặc Sepolia. Không sửa backend/contracts trong lượt này.
UI/MetaMask, persistence và giao dịch thật vẫn ở I03/I04 trở đi.

## I01 — deployment và invoice reader (07/12/2026)

Đã thêm nền Web3 read-only cho BPG-15/16/17/18. UI vẫn dùng mock; nội dung cũ
về chưa có ethers adapter bên dưới là tiến độ lịch sử, được thay bởi mục này.

- `src/web3/deployment.js`: kiểm tra object manifest theo shape của
  `contracts/scripts/deploy-payments.ts`: version/network/chainId/environment và
  contracts PaymentGateway/MyUSD/MyUSDLoyaltyNFT với ABI/address riêng biệt.
  Kiểm tra signature/tuple theo source, từ chối ABI chỉ có InvoiceRegistry,
  địa chỉ thiếu/zero/sai checksum và deployment lệch network. Không có config mặc định.
- `money.js`: MyUSD 2 decimals, chuyển string ↔ raw BigInt trong miền uint256,
  không float, không làm tròn đầu vào. Cho phép zero để biểu diễn balance/discount;
  `{ positive: true }` dùng khi caller kiểm giá invoice phải dương.
- `invoiceAdapter.js`: `createInvoiceReader({ manifest, provider })` dùng ethers
  provider, không nhận signer và chỉ gọi `staticCall`. Mỗi lần đọc kiểm network,
  code ở ba địa chỉ, Gateway trỏ đúng token/NFT và decimals; pin cùng block,
  kiểm chain/hash lại sau đọc. Không deploy hoặc gửi giao dịch.
- Snapshot trả identity/version/block context, tiền raw và MyUSD dạng string,
  status Unpaid/Paid/Withdrawn. `source: 'chain_observation'` **không phải payment
  verified** của API; caller không được tự hoàn tất payment chỉ bằng snapshot này.
  Unpaid có customer/discount/paid bằng null, không dùng zero historical làm quote.
  Paid/Withdrawn giữ giá trị lịch sử từ struct, không tính lại bằng NFT hiện tại.
- Chỉ `InvoiceNotFound()` được ABI decode từ lỗi getInvoice mới là not-found;
  không suy từ chuỗi thông báo/merchant zero/RPC lỗi. Lỗi public được làm sạch,
  không chứa raw provider exception, URL, credential hoặc payload.

Ví dụ nối từ caller đã có bộ bàn giao (không phải cấu hình deployment mẫu):

```js
import { createInvoiceReader } from './src/web3/invoiceAdapter.js'
const reader = createInvoiceReader({ manifest: approvedManifest, provider: readOnlyProvider })
const snapshot = await reader.readInvoice(invoiceIdString)
```

`readInvoice` nhận invoice ID dạng chuỗi nguyên dương canonical. Adapter không
fetch manifest/ABI từ URL, không tự chọn RPC và không xác nhận artifact là chính thức;
owner phải cung cấp bộ bàn giao đáng tin cậy. Hỗ trợ context Sepolia hoặc local-simulation
đúng manifest; việc này không đổi backend vốn đang giới hạn Sepolia.

Ethers pin `6.17.0`, cùng dòng đang dùng trong contracts. Override riêng `ethers > ws`
sang `8.23.0` để sửa advisory ws mà npm audit phát hiện khi cài; không downgrade ethers
hoặc chạy audit fix hàng loạt. Sau cài, npm còn báo hai advisory của toolchain có sẵn
(cross-spawn/minimatch từ ESLint); chưa xử lý trong I01.

Chạy `npm test`, `npm run lint`, `npm run build`. Test mới dùng ethers thật để
encode/decode với provider/RPC fixture trong bộ nhớ, không gọi RPC ngoài hoặc Sepolia.
Build vẫn là app mock, chưa là bằng chứng adapter được nối vào màn hình.

**Tiếp theo:** I02 nối API/config và I03 persistence trước I04 create thật.
MetaMask/UI, create/approve/pay/withdraw, kiểm MINTER_ROLE vận hành, Deployment/Sepolia,
Payment API verify, PostgreSQL, SIWE và tài liệu chưa được tích hợp trong I01.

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

## Sepolia read integration and Quantity-A (08/12/2026)

Run `npm run dev` and open `/#/integration`. This separate live-read page bundles the public EPIC-01 Sepolia manifest, connects the user's MetaMask on explicit click, reads ETH/MyUSD balance and an invoice directly from the Gateway. Wallet/network changes invalidate previous results; refresh never sends a transaction. Select Sepolia in MetaMask. Connecting a wallet does not grant SIWE authentication or document permissions.

Merchant create form now fixes each account row to quantity one and removes the quantity input. Multiple account rows remain supported; invalid quantities/prices are rejected by review arithmetic and must also pass backend validation. `src/web3/invoicePolicy.js` formats reference VND from a supplied backend invoice R snapshot using exact BigInt and integer Half Up. It has no current-rate fallback for historical invoices.

Existing Merchant/Customer demo screens still use mock transitions. The integration page does not sign create/approve/pay/withdraw or persist drafts. Those flows still require real auth, operational persistence runtime and approved R capture/commit handoff. No demo success is used as a chain result.

Checks: 33 Node tests passed; lint and production build passed. The production build reports a bundle above 500 kB. No real-wallet transaction or full end-to-end payment has been verified.

Browser checks at 1440px and 390px passed for integration and Merchant create: no horizontal overflow, no quantity input, missing-wallet message and no page runtime errors. Tested with headless Edge; real MetaMask signing was not exercised.

## Explicit transaction actions at /#/integration

The live integration page now has create (one TFT account, 29.00 MyUSD), approve, pay and withdraw controls. It is separate from the Figma Merchant/Customer mock scenario pages, which still retain their mock transitions. Start `npm run dev`; local /api traffic proxies to backend http://127.0.0.1:8000. Production needs the equivalent same-origin reverse proxy. The public contract manifest is bundled; private RPC/DB credentials stay backend-only.

`transactions.js` checks the actual wallet/chain against GET /operations/session before every signing step. Create waits for the atomic prepare-create response and validates its snapshot/attempt before opening MetaMask. Approve uses the displayed current quote only when allowance is insufficient; pay rereads invoice/quote/allowance/balance and refuses a changed quote until a fresh user confirmation. Withdraw checks owner/Paid. User signs each operation separately; approve never auto-pays.

After broadcast, tx hash is cached in the wallet/deployment-scoped reference and attached to the backend attempt before reconciliation. Refresh only reattaches the same hash idempotently and asks the backend to verify; it never signs or sends again. Pending/Unknown and pre-hash rejection keep the attempt visible and block another signing request. The unresolved pre-hash rejection release policy is not implemented. Local storage only holds references and is not authoritative persistence.

Read invoice to review the quote, then explicitly click approve/pay. Read again after approve. After create confirmation, use the returned invoice ID; after payment, reconnect the Merchant wallet to withdraw. Each wallet needs a matching real SIWE session and Sepolia ETH gas; no account/key is provisioned by this UI.

Latest checks: 40 Node tests, lint/build passed (bundle >500 kB warning); desktop/mobile 1440/390 controls and no-wallet error passed. Test doubles verify persistence-before-sign, auth/commit failure, wallet change, quote mismatch, allowance skip, hash attachment and read-only recovery. Real MetaMask/Sepolia E2E remains blocked by missing backend RPC and EPIC-04 auth. No transactions were sent by the agent.

## Merchant / Customer live entry points — 09/12/2026

- `/#/merchant/live`: connect wallet, create, list app invoices, inspect a chain invoice, share Checkout and withdraw. A matching real SIWE session is required for private APIs.
- `/#/customer/live?invoice=ID&chain=11155111&gateway=ADDRESS`: connect Customer wallet, inspect invoice/quote, explicitly approve/pay and reconcile the attempt.

Both share LiveShell and the transaction panel, using existing Merchant/Customer component styles. Links are available in the original UI footers. Original Figma demo scenario pages remain separate; this does not claim every Figma state is bound to live sources. A generated Checkout link includes the invoice's canonical chain/gateway; a foreign deployment link blocks all actions.

Attempt refs now use separate cache keys per chain/gateway/wallet. Switching wallets clears visible private rows/snapshots and selects only that wallet's cached ref; DB ownership checks remain authoritative. IDs are cached before prepare/reserve so a lost commit response can be looked up after reload, without signing again. Rejected signing is reported as unverified metadata and preserves the no-resend guard. Automatic reset/release before hash is deliberately unresolved.

Checks: 44 frontend tests, lint/build passed (existing bundle >500 kB warning). Edge headless checks at 1440/390 passed for both live routes, role-specific actions, invalid chain blocking and missing-wallet feedback. No actual extension signing was exercised. RPC read-only verification succeeded; Auth and the application's operational DB schema/role remain blockers to E2E writes.

## Main UI and recovery — 09/12/2026

Run `npm run dev`. The app root /#/merchant/invoices now opens the live Merchant workspace; /#/customer/home opens the simulated storefront with live checkout. Shared styles, cards, create form, progress indicator and confirmation modal are reused. The old scenario pages remain available explicitly via /#/merchant/invoices?demo=1&view=M01 and /#/customer/home?demo=1. Demo actions never feed the live controller or authenticate a real wallet.

Merchant: connect MetaMask/check the actual session, read owned app invoices, edit/review items with quantity=1, commit prepare before signing create, inspect an invoice from chain/API, share its canonical Checkout link, and confirm full withdraw as owner. Use “Mở invoice bằng ID” for direct reads without a private list. Profile/Invoice/Receipt controls remain unavailable without EPIC-04 APIs.

Customer: open the Merchant link /#/customer/live?invoice=ID&chain=11155111&gateway=ADDRESS, or enter an ID at /#/customer/checkout. A link triggers read-only invoice loading; wallet connection/signing is never automatic. Chain/API disagreement blocks payment. Quote/allowance/balance are read for the connected wallet; input changes invalidate the displayed quote; confirm approve/pay separately. Historical Paid/Withdrawn amounts come from verified invoice observations. No invoice R metadata means no fabricated historical VND.

The wallet account and Loyalty NFT pages read the current wallet and collection on the manifest. NFT count, discountBps, ERC721Enumerable token IDs and dynamic tokenURI are read on-chain. Metadata failure does not affect payment/tier. Image gateway/download integration remains unconfigured; no arbitrary IPFS gateway or replacement image is invented.

Recovery: GET /operations/attempts/unresolved supplies authenticated, wallet/chain/gateway-scoped Pending/Unknown refs even when browser cache is lost. Select an attempt and explicitly check it; a known broadcast hash may be submitted for backend verification. Cache is only a hint; public reads/private ownership/receipt verification determine results. Wallet/network changes clear private state; 401/session mismatch clears authenticated state. A rejection report or missing hash never resets the attempt or establishes Failed/Paid. Pre-hash release/cancellation remains TBD.

Validation: 48 Node tests and 194 backend tests passed (backend PostgreSQL tests used an isolated container). Lint/build passed; existing build bundle >500 kB warning remains. `scripts/check-live-ui.mjs` tested desktop/mobile, Auth gating, explicit confirmation, stale invoice/quote invalidation, foreign deployment blocking, NFT enumeration, recovery from server refs, reload without sending, and wallet invalidation. Browser tests use test-only EIP-1193/API doubles and do not assert real SIWE or Sepolia E2E success. Supply PLAYWRIGHT_MODULE for an existing Playwright installation and LIVE_UI_URL if not using port 5174. No application DB write, real-wallet transaction, commit or push was performed for this UI/recovery update.
