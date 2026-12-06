# Implementation Plan — EPIC-03: Frontend DApp & Web3 Integration

Cập nhật 05/12/2026: quyết định tiền/VIP mới ở [requirement.md](../../requirement.md), hướng dẫn tích hợp hiện hành ở [TEAMWORK.md](../../TEAMWORK.md). Các mục trước §11 lưu lịch sử, đọc phần khác biệt theo quyết định 04/12.

| Thuộc tính | Giá trị |
|---|---|
| Document ID / phiên bản | P3-PLAN / 0.3 |
| Trạng thái / ngày | Review — chia giai đoạn Proposed, quyết định Jira Accepted tách riêng / 2026-12-01 |
| Owner | Vai trò phụ trách EPIC-03; cá nhân, effort và lịch triển khai TBD |
| Upstream | AGENTS.md; [Jira source register](business-rules.md#6-bảng-truy-vết-jira--quyết-định--tài-liệu) mô tả/comment 23 ticket, [EPIC03-P2-P5], người chốt Trần Hồng Phúc; Phase 3 v0.2 |
| Change log | 0.1: baseline kế hoạch; 0.2: cập nhật dependencies/test scope và công việc BPG-33–36 theo Jira; chưa triển khai/kiểm thử; 0.3: làm rõ VIP BPG-6/13/14 [EPIC03-P2-P5][VIP], không đổi luật mint hoặc tự chốt tier |

## 1. Căn cứ, mục tiêu và phạm vi

Tuân thủ [AGENTS.md](../../AGENTS.md), [EPIC-03/BPG-7](requirements/EPIC-03.md) và toàn bộ AC01–AC04 tại [BPG-15](requirements/US09-BPG-15.md), [BPG-16](requirements/US10-BPG-16.md), [BPG-17](requirements/US11-BPG-17.md), [BPG-18](requirements/US12-BPG-18.md). Tham chiếu [Business Rules](business-rules.md), [System Architecture](architecture/system-architecture.md), [Integration Contracts](architecture/integration-contracts.md), [Payment Workflow](architecture/payment-workflow.md), [BPG-31](dependencies/BPG-31.md) và dependencies [EPIC-01](dependencies/EPIC-01.md), [EPIC-02](dependencies/EPIC-02.md), [EPIC-04](dependencies/EPIC-04.md), [EPIC-05](dependencies/EPIC-05.md), [EPIC-06](dependencies/EPIC-06.md).

**Accepted** là quyết định/BR/AC hiện hành Jira; **Proposed** là cách chia giai đoạn/task/test, không tự coi nhóm đã chốt; **TBD** là chi tiết/artifact thiếu. Implemented/Verified cần bằng chứng riêng, không suy từ In Progress/Accepted. Test Case ID chỉ truy vết, không thêm AC/ticket. Snapshot requirements/dependencies local giữ lịch sử; quyết định cập nhật và thay thế có nguồn tại [Business Rules §6–7](business-rules.md#6-bảng-truy-vết-jira--quyết-định--tài-liệu).

Mục tiêu Confirmed: demo Merchant tạo/rút tiền và Customer thanh toán qua MetaMask trên Sepolia; UI/API lấy dữ liệu on-chain; chỉ xác nhận Paid sau xác minh hợp lệ; tích hợp tài liệu với EPIC-04. Phạm vi EPIC-03 gồm Dashboard, Checkout, Web3.py Payment API/listener, trạng thái/lỗi và phía giao tiếp Invoice/Receipt/lịch sử tài liệu theo quyền.

Storefront GTA/TFT chỉ màn hình/dữ liệu giả lập, không giao account/credential game hoặc mở marketplace/inventory. Payment testnet vẫn thực. Input MyUSD tối đa hai chữ số, R snapshot/VND tham khảo, final Round Half Up, chính sách 10%/15%/20% có hạng TBD, PostgreSQL/SIWE/AES/gateway/ACK đã Accepted; chi tiết canonical ở Business Rules và Integration Contracts, không chọn lại stack hoặc giữ fixed 10% làm yêu cầu hiện hành.

Không triển khai contract, Token/NFT, module PDF/IPFS/mã hóa/RBAC hoặc thành phần Epic khác khi chưa được phép. Không triển khai On Hold theo nguồn: search/filter/pagination, QR PNG, thống kê/UX nâng cao, đúng 2 confirmations, checkpoint/backfill/reorg nâng cao, lịch sử giao dịch chi tiết, gas UI, dropped/replaced nâng cao; không nhập lại các yêu cầu đang hoãn của Epic khác. Lịch sử hóa đơn Customer phục vụ xem/tải tài liệu vẫn thuộc tích hợp MVP, khác lịch sử giao dịch chi tiết.

## 2. Thứ tự User Stories — Proposed

1. **G0:** làm rõ hợp đồng tích hợp BPG-31 trước phần phụ thuộc kỹ thuật.
2. **G1:** BPG-17 phần đọc API/xác minh và BPG-18 phần mô hình trạng thái/lỗi; chuẩn bị nền cho hai UI.
3. **G2:** BPG-15 phần create/read/link hoặc QR; chưa nghiệm thu toàn Story vì withdraw cần invoice Paid.
4. **G3:** BPG-16 connect/approve/pay; hoàn thiện listener BPG-17 và trạng thái BPG-18 với payment thật.
5. **G4:** hoàn tất withdraw BPG-15, handoff Receipt và tích hợp tài liệu EPIC-04; kiểm tra lại idempotency.
6. **G5:** hồi quy/E2E Sepolia, hoàn tất BPG-18 và bàn giao EPIC-05/06.

BPG-18 được phát triển và kiểm thử cùng từng nghiệp vụ, không đợi cuối mới xử lý lỗi. Sau interface được nhóm review, UI mock và phần backend độc lập có thể làm song song. Mock không cho phép đóng AC yêu cầu blockchain. Chưa ấn định ngày, nhân sự hoặc chọn thư viện mới.

## 3. Task, deliverables và điều kiện qua giai đoạn

Mã Gx.y là công việc kế hoạch, không thay Jira ID. Mỗi giai đoạn chỉ bắt đầu phần phụ thuộc khi đầu vào tương ứng đã được xác nhận; phần không phụ thuộc vẫn có thể chuẩn bị. Các điều kiện bên dưới là kiểm soát kế hoạch Proposed, không bổ sung AC sản phẩm.

| Giai đoạn / đầu vào | Task EPIC-03 dự kiến | Deliverables và điều kiện kết thúc | Truy vết / test |
|---|---|---|---|
| **G0 — Interface readiness**. Cần Jira hiện hành và review BPG-31 | Đối chiếu AC cập nhật; dùng stack/identity/HTTP/quyền/DB/ACK Accepted; làm rõ ABI/units/R/hạng/schema, BPG-33–36 và owner bàn giao; nhận môi trường BPG-32 | Interface/version/owner và danh sách TBD chặn từng phần; không tạo artifact giả hoặc tự xác nhận DoD. Q-10 không đóng chỉ vì đọc thêm ticket | BPG-31/32; Q-register canonical ở Integration §7 |
| **G1 — Payment API và nền bền**. Cần ABI/read interface/RPC và schema được bàn giao | G1.1 đọc invoice/status; G1.2 verify receipt/Event đúng chain/gateway/invoice; G1.3 status/HTTP; G1.4 đặc tả rồi triển khai phần EPIC-03 BPG-33: PostgreSQL index/payment/Event/attempt/handoff progress sau khi schema/locking chốt | Reader/verifier và progress có kiểm chứng khi triển khai; Merchant list qua app, Event key riêng canonical identity; AC04 chưa đóng khi thiếu EPIC-04 thật | BPG-17/33; BPG-18; TC17-01–04, TC18-01/03, TC-X06/07 |
| **G2 — Merchant create/read/share**. Cần create lookup chính thức, R/units/schema draft/index | Wallet/gateway config, form input MyUSD hai chữ số/tổng khớp; lưu draft/items trước ký và R snapshot lúc tạo invoice; lưu create refs/hash khi có; verify ID rồi sinh link/QR; index Merchant qua app; tích hợp upload sau create nếu Document API sẵn | Dashboard create/read/share đúng identity; draft không là invoice, không đoán counter cuối; mapping ID/attempt EPIC-03 khác CID mapping EPIC-04. Withdraw còn chờ Paid | BPG-2/15/19/33/36; TC15-01–03, TC-X06/08/09 |
| **G3 — Checkout/payment**. Cần G1/G2 và token/NFT quote/units; phần hạng chưa chốt bị chặn riêng | Direct read và API verify, balance/allowance; approve đúng giá hiện tại khi thiếu, đọc lại allowance/quote; pay đúng identity; lưu refs/hash/attempt, historical verified data cho Receipt | Payment MyUSD thử nghiệm Sepolia khớp chain, R lịch sử/VND chỉ tham khảo; API/cache không tự Paid. Không đóng test ba mức khi thiếu điều kiện hạng; mock handoff chưa là Receipt integration | BPG-16/17/18, BPG-14; TC16-01–04, TC17-01–03, TC-X01/08/09 |
| **G4 — Withdraw/handoff/documents**. Cần Paid, withdraw ABI; BPG-34/35 Document wire và module EPIC-04 | Withdraw đúng quyền; EPIC-03 tích hợp SIWE/UI/Document API; đối chiếu completion ID/reference/CID rồi lưu progress; EPIC-03 điều phối lookup/retry cùng identity khi ACK mất/restart; lịch sử/tài liệu đúng resource | Một canonical Receipt/invoice identity, không hứa PDF/upload vật lý exactly-once; private Profile chỉ Merchant owner. Lỗi IPFS không chặn rút; PDF/auth/AES/CID do EPIC-04, không tự sửa code Epic khác | BPG-15/17/20–22/33–35; TC15-04, TC17-04, TC-X02–04/07/10 |
| **G5 — Hồi quy/bàn giao**. Cần G1–G4 thực, môi trường và dữ liệu EPIC-05 | Hoàn thiện BPG-36 xuyên suốt create/approve/pay/withdraw, refresh chỉ read; chạy AC/test hồi quy, rà secret; cung cấp minh chứng BPG-25/26 khi thực hiện sau này | Kết quả thật/hash/UI/CID/quyền/lỗi, giới hạn TBD rõ; không tự tạo kết quả. Ba mức NFT cần rule/fixtures hợp lệ trước nghiệm thu; mục tiêu 0 lỗi demo không phải kết quả đã đạt | BPG-15–18; BPG-25/26/36; TC18-04, TC-X05 và hồi quy |

## 4. Dependencies và ranh giới bàn giao

| Producer → consumer / Jira | Đầu vào cần nhận / đầu ra phải cung cấp | Giai đoạn bị ảnh hưởng |
|---|---|---|
| EPIC-01 → 03; BPG-2–5 | ABI/version/address Sepolia; create/pay/withdraw, invoice/status/read-price, InvoicePaid và cách đọc dữ liệu payment lịch sử | G1–G5; không tự thêm hàm/Event hoặc deploy thay EPIC-01 |
| EPIC-02 → 01/03; BPG-11–14 | Token/NFT ABI/address, decimals/units, balance/allowance/ownership, quy tắc discount/mint và ví MyUSD thử nghiệm | G2 tính tổng, G3 giá/approve/pay, G5 đối chiếu |
| EPIC-03 → 04; BPG-15/17 | Digital Invoice/Order/items/tổng và tham chiếu invoiceId/Merchant; payment đã xác minh, hash và Customer thực trả | G0 bàn giao schema sớm; G2/G3 cung cấp dữ liệu; G4 kiểm tích hợp |
| EPIC-04 → 03; BPG-19–22 | Document API/schema, ma trận quyền, ký ví/chống replay, dữ liệu công khai, CID mapping, Receipt có/không, lịch sử/xem/tải và lỗi | G4; phải thống nhất chống trùng hai phía với BPG-17 AC04 |
| BPG-31/32 → nhóm | Stack/PostgreSQL/SIWE/AES đã Accepted; BPG-32 mô tả/comment đã đọc; còn version/hosting/schema/DB config, RPC/artifact và secret/backup procedure | G0 và tích hợp thật; không giả định setup là deployment/Verified |
| EPIC-03 → EPIC-05/06; BPG-23–30 | DApp/API, luồng demo, test results, hash/trạng thái/lỗi và minh chứng tài liệu không secret | G5; EPIC-05 chủ trì kiểm thử liên Epic, EPIC-06 báo cáo/demo |

## 5. Test Cases và AC tương ứng — Proposed cách kiểm chứng

Tất cả case dưới đây **chưa chạy**. Mỗi dòng có thể triển khai thành nhiều phép thử; số dòng không phải số test bắt buộc mới. Fixtures/giá trị tiền cụ thể, công cụ frontend và cách tự động hóa TBD sau G0. Expected result lấy từ nguồn, không áp giới hạn On Hold.

| Test Case / giai đoạn | Tiền điều kiện và thao tác | Kết quả kỳ vọng / AC nguồn |
|---|---|---|
| TC15-01 / G2,G5 | Merchant kết nối; nhập items tổng khớp, thử tổng lệch và tiền quá hai chữ số | Trường hợp hợp lệ tạo on-chain, tổng khớp; không chấp nhận tiền quá hai chữ số hoặc tổng lệch. **BPG-15 AC01 hiện hành**, BPG-2 AC01 |
| TC15-02 / G2,G3,G5 | Tạo invoice rồi mở link hoặc quét QR được cung cấp | Checkout đọc đúng invoice tương ứng. **BPG-15 AC02** |
| TC15-03 / G2–G5 | Đối chiếu Dashboard với dữ liệu contract trước/sau pay/withdraw | Tiền và trạng thái hiển thị khớp chain. **BPG-15 AC03** |
| TC15-04 / G4,G5 | Merchant sở hữu rút invoice Paid/chưa rút; thử sai ví, Unpaid hoặc đã rút | Chỉ điều kiện hợp lệ rút toàn bộ một lần; sai quyền báo rõ, kết quả Withdrawn. **BPG-15 AC04**, EPIC-01 BR05 |
| TC16-01 / G3,G5 | Mở invoice biết trước, đối chiếu đường đọc Checkout với chain | Dữ liệu đọc trực tiếp blockchain đúng invoice. **BPG-16 AC01** |
| TC16-02 / G3,G5 | Thử invoice không tồn tại/Unpaid/Paid/Withdrawn; Customer có/không NFT | Chỉ tồn tại/Unpaid được pay; giá sau discount khớp contract. **BPG-16 AC02** |
| TC16-03 / G3,G5 | Thực hiện approve khi allowance thiếu và pay bằng MetaMask; kiểm form/request/log | Ví xác nhận giao dịch; không thu private key/seed; approve không tự Paid. **BPG-16 AC03**, EPIC-03 BR01, BPG-12 |
| TC16-04 / G3,G5 | Từ chối ký, sai mạng, không đủ số dư | Lỗi dễ hiểu; không công nhận Paid từ thao tác/giao dịch không thành công. **BPG-16 AC04** |
| TC17-01 / G1,G5 | API đọc invoice biết trước trên deployment đã bàn giao | Dữ liệu/trạng thái khớp blockchain. **BPG-17 AC01** |
| TC17-02 / G1,G3,G5 | Nhận receipt/log InvoicePaid từ payment thật của Gateway | Decode đúng contract/invoiceId; dữ liệu payment được xác minh và đối chiếu chain. **BPG-17 AC02** |
| TC17-03 / G1,G3,G5 | Cấp giao dịch pending, failed, sai contract hoặc invoiceId không khớp | Không công nhận payment/Paid hoặc tạo Receipt từ bằng chứng không hợp lệ. **BPG-17 AC03**, flow bước 4 |
| TC17-04 / G1,G4,G5 | Xử lý lại/đua cùng Event và nhiều attempt theo cùng invoice identity | Không canonical Receipt/hành động trùng; Event key không thay invoice key. Không cam kết PDF/upload vật lý exactly-once. Mock chỉ phần EPIC-03, kiểm thật EPIC-04 ở G4/G5. **BPG-17 AC04, BPG-20 AC04**, BPG-33/34 |
| TC18-01 / G1–G5 | Theo dõi từng tx create/approve/pay/withdraw ở Pending và kết quả | Invoice status tách tx status; Pending/approve success không đồng nghĩa Paid. **BPG-18 AC01** |
| TC18-02 / G2–G5 | Giao dịch thành công; xem hash/explorer và đối chiếu chain | Có hash, link đúng giao dịch/network; trạng thái invoice đúng. **BPG-18 AC02** |
| TC18-03 / G1–G5 | Gây revert, từ chối ví, sai mạng, RPC không đọc được | Báo lỗi dễ hiểu; RPC lỗi không bị suy diễn thành on-chain failed/Paid. **BPG-18 AC03** |
| TC18-04 / G2–G5 | Refresh create/approve/pay/withdraw lúc Pending/Unknown/sau xác nhận; đổi gateway đang chọn; mất hash trước lưu | Đọc đúng identity; không tự ký/gửi lại bất kỳ thao tác nào; khóa resend tương ứng khi chưa rõ, approve chỉ cập nhật allowance; không đoán ID hoặc hứa phục hồi khi thiếu nguồn. **BPG-18 AC04**, BPG-36 |

Kiểm thử tích hợp bổ sung dưới đây đối chiếu ràng buộc liên Epic và output EPIC-03, không bổ sung AC cho Story:

| Test Case | Tiền điều kiện / kiểm tra | Kết quả kỳ vọng và owner phối hợp |
|---|---|---|
| TC-X01 / G3,G5 | Allowance thiếu/đủ/dư, balance thiếu; không/có NFT, ba mức theo fixtures hạng được bàn giao; thực trả dưới/bằng/trên 100 | Approve đúng giá hiện tại/Gateway, không thu allowance dư; một mức 10%/15%/20% không cộng dồn, final Round Half Up; thưởng một NFT/invoice chỉ >100. BPG-6 BR02–04, BPG-14 AC01–04, BPG-25 AC01/02. **Phần hạng/fixtures TBD, chưa đủ nghiệm thu ba mức**, không suy từ số NFT |
| TC-X02 / G4,G5 | Chuyển Invoice/Profile và payment đã xác minh cho Document module; xem Receipt | CID mapping đúng invoice/Merchant; Receipt có invoiceId/giá gốc/discount/thực trả/hash đúng dữ liệu lúc trả; không dùng quote hiện tại tái tính. EPIC-03 output B; BPG-19/20 |
| TC-X03 / G4,G5 | IPFS lỗi khi upload/retrieve hoặc thiếu CID/file sau payment thành công | UI báo lỗi tài liệu, không yêu cầu pay lại, không đổi Paid/Withdrawn hoặc cấm rút vì thiếu Receipt. EPIC-04 BR02, BPG-20/21 |
| TC-X04 / G4,G5 | Merchant/Customer thực trả xem/tải/lịch sử; ví không liên quan và chữ ký phát lại thử truy cập theo ma trận được duyệt | Chỉ trả dữ liệu đúng quyền; Checkout chỉ có dữ liệu công khai; không lộ plaintext nhạy cảm/khóa. EPIC-04 thực thi RBAC/mã hóa/chống replay, EPIC-03 kiểm giao tiếp. EPIC-04 BR03–04, BPG-21/22 |
| TC-X05 / G5 | Merchant create → chia sẻ → Customer approve/pay → verify → Receipt/xem theo quyền → Merchant withdraw → refresh | Toàn luồng Sepolia khớp chain, một Receipt chính thức và đủ bằng chứng hash/UI/lỗi. EPIC-03 mục hoàn thành; EPIC-05 US-18/19/20 |
| TC-X06 / G1–G5 | Cùng invoice_id ở gateway/chain context khác; log address sai; đổi lựa chọn gateway | Không nhầm invoice/Event/payment/Receipt; chỉ gateway cấu hình tin cậy, Merchant list MVP chỉ invoice qua app. BPG-15/17/33 |
| TC-X07 / G1,G4,G5 | Đua request/Event; restart, ACK mất sau CID mapping bền; lookup/retry cùng identity | Completion chỉ sau PDF/AES/upload/mapping, kiểm ID/reference/CID; một canonical result, EPIC-03 progress bền; không bắt pay lại hoặc chặn withdraw. BPG-17 AC04, BPG-20 AC04, BPG-33/34 |
| TC-X08 / G2–G5 | R cấu hình thay sau tạo invoice; NFT/quote đổi sau pay; ví dụ Jira 100.05 × (1−10%) = 90.045 | Final 90.05, tiền giảm 10.00; invoice/Receipt cũ giữ R và historical verified payment, không round discount trước. R cụ thể/units TBD; không dùng dữ liệu giả làm minh chứng. BPG-31/6/14/15/20 |
| TC-X09 / G2,G5 | Draft trước create, sửa form sau gửi, lookup ID, upload lỗi và refresh bốn thao tác | Giữ snapshot/tham chiếu; link chỉ sau ID verified; retry upload cùng invoice, không create/pay lại. Mất hash không tự đoán/resend. BPG-2 AC05, BPG-15/19/36 |
| TC-X10 / G4,G5 | SIWE replay/nonce đua/domain hoặc chain sai, đổi ví/logout/hết phiên, đổi resource ID; Customer thử Profile private; đọc tài liệu qua restart | Auth/quyền từng resource, Profile private chỉ owner; AES key ổn định/backup, nonce mới; không đọc plaintext bằng CID, không lộ key; 401/403/404/503/504 đúng ngữ cảnh. EPIC-04 thực thi, EPIC-03 kiểm giao tiếp. BPG-21/22 AC01–04, BPG-35; TTL/envelope/secret procedure TBD |

Kiểm thử local/unit dùng dữ liệu có kiểm soát cho lỗi và verifier; E2E MetaMask/Sepolia và Document module thật cho tích hợp. Không cần ép lỗi phụ thuộc RPC công cộng để thay thế phép thử có kiểm soát; ghi rõ môi trường từng kết quả. Backend đã có pytest trong dependencies; frontend chưa có test runner, không tự chọn framework. Dùng `npm run lint`/`npm run build` trong frontend và `python -m pytest` trong backend khi đã có test tương ứng; các lệnh này chưa chạy trong nhiệm vụ lập kế hoạch. Không áp coverage, số test hoặc confirmations cố định mới.

## 6. Blockers và TBD

**Cập nhật VIP — BPG-6/13/14, [EPIC03-P2-P5][VIP], 2026-12-01:** mô hình ba bậc/huy hiệu Accepted theo [Business Rules §8](business-rules.md#8-làm-rõ-mô-hình-vip-ba-bậc-và-huy-hiệu); không bổ sung quyền lợi hay luật nâng hạng. G0 nhận đặc tả từ EPIC-02 phối hợp EPIC-01: điều kiện xét/lên/chọn hạng, tên bậc, quan hệ NFT thưởng–VIP và biểu diễn NFT/metadata/UI đều TBD. G3 chỉ tích hợp quote/hạng/huy hiệu theo dữ liệu được bàn giao; không tự tạo field/ABI hoặc suy tier từ số NFT. G5/TC-X01 tách minh chứng mint BPG-13 AC01–04 khỏi discount BPG-14 AC01–04; chưa nghiệm thu đầy đủ ba mức/huy hiệu khi thiếu đặc tả. Một NFT/invoice thành công thực trả >100 vẫn giữ, không tự đồng nghĩa lên hạng, mint NFT hạng mới hoặc thay NFT cũ. Các case ở đây chưa chạy; không tạo thêm AC hoặc test result.

Trạng thái/owner chi tiết chỉ giữ một nguồn ở [Integration Contracts §7](architecture/integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận). Q-05/09 đã resolved ở mức nguyên tắc/phạm vi, chưa Verified; Q-01/06/08 đã chốt nhiều nguyên tắc nhưng chi tiết còn thiếu. Không chọn lại quyết định Accepted hoặc coi mọi Q cũ vẫn chưa chốt hoàn toàn.

| Tham chiếu / mức | Quyết định hoặc bàn giao cần có | Owner cần xác nhận / công việc bị chặn |
|---|---|---|
| Q-01 / một phần | Stack Accepted, version/hosting/interface review còn TBD | BPG-31/32 và owner Epic / phần phụ thuộc version/artifact |
| Q-02 / blocker | ABI/signature/Event fields, địa chỉ deployment, network/RPC/explorer, môi trường BPG-32 | EPIC-01/02 và phụ trách môi trường / tích hợp thật G1–G5 |
| Q-03 / blocker | R cụ thể, decimals/units/JSON types, điều kiện xét/chọn hạng và nguồn historical thiếu; input/final rounding/R snapshot đã Accepted | EPIC-01/02/03/04 / phần tiền/hạng/Receipt phụ thuộc |
| Q-04 / blocker | API method/path/schema/error/auth nội bộ và cách theo dõi tx | EPIC-03/04 / API và tích hợp G1–G4 |
| Q-05 / nguyên tắc resolved | Direct read + API verify, lệch thì đồng bộ; polling/mốc đối chiếu chi tiết TBD | EPIC-03 / G3–G5 |
| Q-06 / blocker chi tiết | PostgreSQL/identity/ACK/recovery owner Accepted; schema/locking/lease/retry/timeout/cleanup TBD | EPIC-03/04, BPG-33/34 / AC04 ở G4/G5 |
| Q-07 / major | Lấy invoiceId, đọc danh sách Merchant, lookup trạng thái/hash khi refresh | EPIC-01/03 / G2/G4 và TC18-04 |
| Q-08 / blocker chi tiết | SIWE/AES/matrix/upload sau create Accepted; public fields/TTL/library/session/envelope/AAD/secret procedure/wire TBD | EPIC-04, BPG-32; EPIC-03 tích hợp / G4 |
| Q-09 / scope resolved | Lịch sử tài liệu Customer ví thực trả, Profile private owner; wire/layout TBD | EPIC-03/04 / G4; full tx history On Hold |
| Q-10 / major mở | Đã đọc BPG-32/25/26 và Story chỉ định; chưa toàn bộ AC/rubric/nguồn upstream | BA/EPIC-05/06 / không đóng khi chưa đủ bằng chứng |

Effort, lịch triển khai, người nhận từng task và đường dẫn module mới: **TBD**. Cần nhóm xác nhận khi lên lịch; kế hoạch này không tạo cam kết tiến độ. Chỉ phần phụ thuộc quyết định đang thiếu bị chặn, không coi mọi TBD là lý do dừng toàn bộ công việc độc lập.

## 7. Risks và cách kiểm soát — Proposed

| Rủi ro | Ảnh hưởng | Kiểm soát dự kiến trong phạm vi EPIC-03 |
|---|---|---|
| Artifact/interface thay đổi sau mock | UI/API lệch ABI hoặc schema | G0 ghi phiên bản và owner; đối chiếu lại khi nhận deployment thật, chạy lại case bị ảnh hưởng |
| Sai đơn vị tiền hoặc quote khác giá lúc trả | Tổng invoice/approve/Receipt sai | Giải quyết Q-03; lấy giá contract và dữ liệu payment lịch sử đã xác minh; không tính discount độc lập |
| Event lặp hoặc lỗi giữa xác minh và tạo Receipt | Trùng hoặc thiếu biên lai | Chốt Q-06 và kiểm TC17-04/TC-X03; không tuyên bố exactly-once hoặc thêm backfill nâng cao |
| Hai đường đọc chain/API tạm khác nhau, refresh mất ngữ cảnh tx | Paid sai hoặc gửi pay lại | Làm rõ Q-05/07, kiểm receipt và chain; không xác nhận bằng local UI state |
| Sepolia/RPC hoặc token/gas thử nghiệm chưa sẵn sàng | Chậm tích hợp/demo | Nhận môi trường/ví test từ owner BPG-32/EPIC-02; tách test mock khỏi bằng chứng thật; không mở faucet/mainnet |
| Rò secret hoặc bỏ qua quyền tài liệu | Lộ tài liệu/credentials | Không thu khóa/seed, không đưa secret vào VITE_* hoặc minh chứng; tích hợp kiểm quyền EPIC-04, test TC-X04 |
| Nhầm scaffold/Draft với quyết định đã duyệt; mở rộng On Hold | Rework hoặc vượt scope | Giữ Confirmed/Proposed/TBD, dùng BR/AC nguồn; chuyển vấn đề ngoài Epic đến owner, không tự sửa |

## 8. Review và giới hạn bàn giao kế hoạch

Đã đối chiếu kế hoạch với Jira mô tả/comment và tài liệu local; giữ 16 AC BPG-15–18 (AC01 BPG-15 đã cập nhật) có test truy vết, bổ sung trường hợp liên quan BPG-25/26/33–36 theo nguồn. Không chuyển trách nhiệm Epic khác sang EPIC-03. Accepted design không tự thành implementation/test PASS; TBD không được tự điền.

Đây là review tài liệu, không phải test PASS. Chưa code/test/migrate/deploy/gửi giao dịch hoặc xác nhận hoàn thành BPG-31/32. Nghiệm thu cần kết quả thật theo AC/minh chứng/review nhóm. Đã đọc thêm AC liên Epic, nhưng Q-10 vẫn mở vì chưa đối chiếu toàn bộ 100 AC và rubric gốc.

## 9. Công việc kỹ thuật còn thiếu đã có ticket Jira

| Ticket/parent và owner theo Epic | Deliverable cần có / vị trí giai đoạn | Dependencies và giới hạn |
|---|---|---|
| BPG-33 → BPG-17, EPIC-03 | Đặc tả rồi triển khai index/Merchant/payment/Event/attempt/progress PostgreSQL; giữ canonical boundary EPIC-04. G0/G1, dùng G2/G3/G5 | ABI/lookup/historical, schema/types/locking/lease/index còn TBD. Không tự chọn DB version/hosting; không sửa canonical Receipt Epic khác |
| BPG-34 → BPG-20, EPIC-04 phối hợp EPIC-03 chủ trì recovery | Đặc tả handoff/lookup/completion và phối hợp canonical result; EPIC-03 giữ progress, EPIC-04 PDF/AES/IPFS/mapping. G0/G4 | Schema/endpoint/locking/retry/timeout/cleanup TBD. Mất ACK/restart không tạo Receipt chính thức thứ hai; không retry=3 mặc định |
| BPG-35 → BPG-22, EPIC-04; EPIC-03 UI/Document API | Resource/action matrix, SIWE challenge/session và AES/key lifecycle; G0 chuẩn hóa, G4 tích hợp | Public fields/library/cookie/token/TTL/envelope/AAD/secret backup TBD; không tự triển khai module EPIC-04 |
| BPG-36 → BPG-18, EPIC-03 | Draft/items trước ký, refs/hash/attempt bền, refresh không resend bốn thao tác; G1/G2/G3/G4 xuyên suốt, G5 hồi quy | ABI lookup, schema/draft/index, polling/timeout/confirmation TBD; mất hash trước lưu không hứa chắc phục hồi |

Các ticket trên **To Do khi đọc nguồn**, chưa triển khai/nghiệm thu. Không tạo ticket mới, đổi status hoặc assignee. BPG-32 tiếp tục phụ trách môi trường DB/secret cùng EPIC-03/04; không tạo task setup trùng. BPG-25 AC02 và BPG-26 flow demo discount cần cập nhật fixtures/điều kiện hạng trước nghiệm thu ba mức; NFT thưởng >100 và NFT mới chỉ dùng invoice tiếp theo giữ nguyên. 15%/20% là mở rộng người dùng chọn, chưa có bằng chứng giảng viên chấp thuận rubric; test/demo phải ghi rõ giới hạn đó.

## 10. Tiến độ code BPG-17 — reader core, 2026-12-01

**Ghi chú hợp nhất:** §10–14 giữ lịch sử triển khai trên `EPIC-3-implementation`;
§15–16 giữ nội dung bàn giao backend nhận từ `main` (`a2e0caf`). Các nhận định
"chưa triển khai" và kết quả kiểm thử được đọc tại thời điểm/nhánh tương ứng,
không đại diện toàn bộ code sau hợp nhất. Lượt xử lý conflict này chỉ giữ và sắp
xếp lại nội dung; chưa chạy lại kiểm thử, xác minh Jira hoặc nghiệm thu tích hợp.

Đã đọc lại mô tả và hết 2 comment BPG-17 qua Atlassian; nguồn cập nhật
2026-12-01T00:01:37.150+0700 vẫn để ABI/getter, endpoint/schema và các chi tiết
PostgreSQL/handoff TBD. Repo chỉ có Counter, không có PaymentGateway ABI/address
bàn giao. Lần thực hiện này được người dùng cho phép code, không thay Jira/status.

**Code-observed / local-tested:** `backend/app/config.py` nhận Gateway/ABI/RPC và
timeout tường minh; `services/web3_client.py` tạo HTTP client read-only với lỗi
được làm sạch; `services/invoice_reader.py` kiểm Gateway tin cậy/chain/contract
code, pin block cho adapter và trả invoice snapshot có identity/block context.
Không mặc định getter/status encoding/decimals, không gửi giao dịch hoặc tự tạo
payment/Receipt. Kiểu nội bộ không là JSON schema được duyệt.

**Validation:** 30 test local đạt, dùng Web3.py thật và RPC/ABI fixture tổng hợp;
không gọi Sepolia. Bao gồm đủ ba invoice status theo fixture, Gateway/chain sai,
adapter thiếu, dữ liệu sai, timeout/RPC/revert, not-found có bằng chứng adapter,
scope nhiều Gateway và `/health` giữ nguyên. Chạy pytest từ backend với Python
runtime 3.12.14 và dependencies sẵn có trong `.venv` (Web3.py 8.0.0, pytest 9.2.0,
FastAPI 0.165.0); đây là phiên bản quan sát khi chạy, không quyết định version nhóm.
Python executable gốc của `.venv` bị thiếu; dùng runtime 3.12 có sẵn cùng đường dẫn
site-packages để kiểm thử, không sửa `.venv`, cài package hoặc khẳng định setup
chuẩn BPG-32 đã đạt.

**Chưa hoàn tất:** không có adapter PaymentGateway chính thức, public Payment API
route/schema, listener InvoicePaid, payment verifier, PostgreSQL attempt/idempotency
hoặc handoff Receipt. Không tạo endpoint/ABI giả hoặc persistence bằng RAM để
đóng AC. BPG-17 AC01 chưa có nghiệm thu API/Sepolia; AC02–04 chưa được xác minh.
Đầu vào tiếp theo: EPIC-01 bàn giao ABI/read/not-found/status mapping và deployment;
EPIC-01/02 bàn giao ID/units; EPIC-03/nhóm chốt public fields/types/routes/envelope;
BPG-33 + EPIC-04 chốt DB/schema/locking/handoff trước listener/idempotency.
Tham chiếu cách nối reader tại [backend README](../../backend/README.md).

## 11. Tiến độ code BPG-15 — draft không giao diện, 2026-12-03

Phạm vi được người dùng cho phép: quản lý Order ID/items; tính tổng MyUSD và kiểm
đầu vào hai chữ số; sửa draft trước gửi và unit test. Đọc lại mô tả Jira BPG-2 và
BPG-15, cập nhật nguồn lần lượt 2026-11-30T23:59:52.653+0700 và
2026-11-30T23:59:54.542+0700: BPG-15 AC01 yêu cầu tổng khớp tiền/hai chữ số;
BPG-2 AC01 yêu cầu số tiền >0; quyết định P1/P2-P5 giữ draft/snapshot trước ký và
không dùng form sửa sau gửi để đổi giao dịch cũ. Không sửa snapshot nguồn/Jira.

**Code-observed / local-tested:** `backend/app/services/invoice_draft.py` có
draft/items bất biến, thêm/sửa/xóa item và thay Order ID bằng draft mới, tính tổng
chính xác, không dùng float hoặc round tiền đầu vào. Chụp snapshot kiểm Order ID
được cung cấp, tổng >0 và bằng số tiền invoice; snapshot cũ không đổi khi draft
được sửa. Không áp length/charset/normalization Order ID hoặc min/max tiền đang hoãn.

**Validation:** 30 test draft mới đạt; chạy cùng 30 test reader BPG-17 trước đó
cho kết quả 60 passed, pytest local với runtime 3.12.14 và dependencies sẵn có như
§10, không cài package/call RPC/gửi giao dịch. Test gồm thêm/sửa/xóa, tổng lệch,
quá precision, zero/negative tổng invoice, số học lớn/Decimal context thấp và
snapshot bất biến. Quantity phân số trong fixture chỉ kiểm exact arithmetic,
không phải quyết định business quantity policy hoặc minh chứng chain.

**TBD / chưa triển khai:** policy quantity/dấu/precision, kiểm Order ID trùng theo
Merchant on-chain, schema lưu draft PostgreSQL/R snapshot/durable recovery,
gateway/wallet/UI/API/create/link/QR/withdraw. Draft snapshot không là invoice
on-chain hoặc chứng nhận sẵn sàng ký; flow thật phải kiểm policy/identity/quyền,
đối soát Order ID và lưu bền trước ký theo interface được bàn giao. BPG-15 AC01
mới kiểm phần logic offline; chưa nghiệm thu giao diện/on-chain AC01–04.
Hướng dẫn sử dụng tại [backend README](../../backend/README.md#bpg-15--logic-draft-không-giao-diện).

## 12. Đặc tả BPG-33 — chờ review, 2026-12-04

Đã viết [Data Contract](architecture/data-contract.md) sau khi đọc mô tả và toàn bộ
comment BPG-15/17/20/33/34/36. Tài liệu gồm index Merchant/invoice, snapshot,
operation attempt, Event, verified payment và handoff progress; giữ canonical
Receipt/CID thuộc EPIC-04. Phân biệt invariant Accepted với schema/type/index và
transaction/locking Proposed; chưa chốt schema hoặc thay đổi trạng thái Jira.

**Bước tiếp theo:** review DATA-Q-01–07 trong đặc tả: EPIC-03 chốt schema/phục hồi,
EPIC-01/02 bàn giao ABI/identity/units/historical fields, EPIC-04 thống nhất
canonical boundary và ACK/lookup contract. Chỉ triển khai phần có đủ interface và
quyết định được duyệt; không dùng schema đề xuất để tự đóng Q-10 hoặc AC04.

Các tình huống concurrency, mất ACK, crash/restart, sai identity, refresh và
historical snapshot tại Data Contract §9 là **kịch bản kiểm chứng dự kiến**,
không phải kết quả test. Lượt này chỉ đặc tả và kiểm tính nhất quán tài liệu;
không code, migration, cài dependency, chạy test code hoặc thiết lập PostgreSQL.

## 13. Logic refresh BPG-18/36 — offline core, 2026-12-04

Theo yêu cầu tiếp theo của người dùng, tạm để PostgreSQL/schema và triển khai
logic độc lập tại `backend/app/services/refresh_policy.py`. Hàm thuần tách invoice
status/attempt status, lập kế hoạch đọc khi có reference/hash, khóa resend cho
Pending/Unknown hoặc hành động đã hoàn tất. Không tự gửi bốn thao tác, không suy
Paid từ approve/success, không dùng attempt lỗi ghi đè invoice Paid/Withdrawn.
Nguồn: BPG-18 AC01/03/04, BPG-36; Workflow §6 và Integration §8.

Đây là guard nội bộ, chưa nối refresh thực tế. Caller phải cung cấp dữ liệu cùng
identity đã đối chiếu; không có quyền gửi chỉ vì guard không chặn. Schema/DB,
lookup/ABI, polling, UI/API và durable recovery vẫn chưa triển khai; không đóng
AC hoặc BPG-36. Không triển khai canonical Receipt/auth của EPIC-04.

**Validation local:** 42 case mới, toàn backend **102 passed** với runtime Python
và dependencies sẵn có theo §10. Không gọi RPC/Sepolia, cài package, migration
hoặc gửi giao dịch. Chỉ chứng minh logic trên fixture, chưa kiểm DB/concurrency,
wallet/refresh trình duyệt hoặc integration thật. Cách dùng/giới hạn ở
[backend README](../../backend/README.md#bpg-1836--logic-refresh-không-phụ-thuộc-database).

## 14. BPG-16 — checkout preflight core, 2026-12-04

Chuyển sang phần G3 độc lập DB/ABI theo yêu cầu người dùng: hàm thuần
`frontend/src/services/checkoutPolicy.js` kiểm invoice tồn tại/Unpaid, kết nối
ví/mạng, trạng thái attempt, balance và allowance so với quote từ contract.
Thiếu allowance gợi ý approve; đủ thì chỉ preflight-ready, không tự gửi pay.
Không tự tính discount, VIP tier, R hoặc decimals. Caller phải đối chiếu identity
và đọc lại quote/allowance sau approve; hàm không đảm nhiệm RPC hoặc freshness.
Truy vết BPG-16 AC02/04, Workflow §3 và Integration §8; chưa đóng bất kỳ AC.

**Validation:** 9 test local đạt; `npm run lint` và `npm run build` đạt (build
scaffold, chưa chứng minh module được nối vào UI). Dùng Node built-in runner, không thêm framework hoặc
dependency. Kiểm invoice không hợp lệ, ví/mạng, Pending/Unknown, balance,
allowance, quote thay đổi, raw integer lớn và không đổi invoice status. UI,
MetaMask, direct chain read, API verify, hash/persistence và flow approve/pay thật
vẫn chưa nối; ABI/units/deployment/DB còn chặn các phần đó. Hướng dẫn và giới hạn
tại [frontend README](../../frontend/README.md#epic-03--bpg-16-checkout-policy).


## 15. Kế hoạch backend sau phân công ngày 03/12/2026

Giao diện do thành viên khác phụ trách. Nhánh `codex/bpg-backend` xuất phát từ `EPIC-3-preparation` và đưa sang các thay đổi backend của nhánh thử nghiệm trước đó. Các hợp đồng tích hợp dưới đây phục vụ bàn giao cho người làm giao diện và EPIC-04.

| Ưu tiên | Ticket và phần việc | Điều kiện bàn giao |
|---|---|---|
| 1 | **BPG-17/33** — giữ API đọc hóa đơn/xác minh, lưu bằng chứng đã xác minh trên PostgreSQL, chống trùng bằng invoice identity và event identity | Replay và ghi đồng thời lưu một bản. Khi khóa trùng nhưng dữ liệu khác, dừng batch để kiểm tra. Schema này giới hạn ở bằng chứng thanh toán |
| 2 | **BPG-17/33**, phối hợp **BPG-5/11–14** — gắn ABI thực và các trường giá lịch sử trong InvoicePaid | Nhận ABI, địa chỉ, block triển khai và thông số token. Nếu event thiếu trường, EPIC-01 chỉ nguồn đọc lịch sử có thể gắn với khoản thanh toán |
| 3 | **BPG-34/20** — chuyển dữ liệu đã xác minh và nhận ACK biên lai chính thức | Cần chốt luồng nội bộ và format ACK (invoice reference, Receipt ID, CID) với EPIC-04. EPIC-04 làm PDF, AES, IPFS và mapping canonical |
| 4 | **BPG-33/36** — bổ sung draft, index Merchant và attempt bền trước/sau ký | Gắn với contract và giao diện của nhóm sau khi bàn giao đầu vào, xác thực và lookup cho create/approve/pay/withdraw |
| 5 | **BPG-23–26** — chạy luồng Sepolia và gom minh chứng | Dùng hash, trạng thái, kết quả NFT/biên lai và ca lỗi cho báo cáo/demo |

Mốc Sprint 1 đã đọc trực tiếp ngày 02/12: phát triển đến 06/12, tích hợp và kiểm thử 05–10/12, báo cáo/slide 05–12/12, tổng duyệt và sửa lỗi 11–14/12, nộp 15/12/2026. [Backlog BPG](https://10a1tranhongphuc2021.atlassian.net/jira/software/projects/BPG/boards/1/backlog)

### Bàn giao API cho thành viên làm giao diện

- `GET /health` để kiểm tra tiến trình FastAPI.
- `GET /invoices?invoice_id=…` đọc getter cấu hình theo ABI. Trả mã hóa đơn, Gateway, ví Merchant, giá gốc dưới dạng `amount_base_units` và `decimals`, cùng `status` là `unpaid`, `paid` hoặc `withdrawn`. `order_id` có nếu getter đã bàn giao field đó. Merchant zero trả 404. Revert từ getter chưa được phân loại 404 khi chưa có selector chính thức.
- `GET /payments/verify?invoice_id=…&tx_hash=…` trả `verified` cùng vị trí sự kiện hoặc `unconfirmed` nếu receipt hiện hành chưa có. Sai invoice, sai Gateway, revert hoặc hash không hợp lệ trả 422. RPC/cấu hình không sẵn sàng trả 503 và timeout trả 504. Trạng thái API xác minh tách khỏi invoice status và Receipt readiness.
- Các biến getter trong `backend/.env.example` chỉ nhận giá trị theo bản bàn giao. API đọc công khai hiện qua backend. Checkout trực tiếp và ký MetaMask do bên giao diện nối với ABI thực.

### Vận hành listener và PostgreSQL

Trong `backend`, cài `requirements.txt` và điền cấu hình trong bản sao `.env` riêng. Chạy:

```powershell
python -m app.payment_store
python -m app.watch_payments --from-block DEPLOYMENT_BLOCK
```

Thay `DEPLOYMENT_BLOCK` bằng số block thật. Lệnh đầu tạo bảng `bpg_verified_payments` từ migration. Lệnh thứ hai ghi từng batch vào PostgreSQL với `PAYMENT_DATABASE_URL`. Dùng `--observe-only` khi muốn in kết quả để kiểm tra kết nối và ABI mà không ghi DB. Listener giữ mốc quét trong RAM. Khi chạy lại từ cùng block, khóa PostgreSQL chống trùng kể cả khi nhiều tiến trình chạy. Stdout là log của lần ghi mới. DB mới là nơi tra bằng chứng bền. Nếu tiến trình dừng giữa commit và log, dữ liệu vẫn nằm trong DB.

Nếu event có đủ dữ liệu lịch sử, `PAYMENT_EVENT_HISTORY_FIELDS` là JSON ánh xạ `merchant`, `customer`, `original_base_units`, `discount_base_units`, `paid_base_units` sang tên field trong ABI. Listener kiểm tra số gốc trừ chiết khấu bằng số thực trả và lưu thời gian từ block. Tổng, giảm và thực trả giữ nguyên đơn vị nhỏ nhất dưới dạng chuỗi. Để trống mapping nếu event chưa cung cấp đủ. Có thể chạy lại cùng block sau khi có mapping để bổ sung payment history vào bản ghi cũ. Bản ghi này phục vụ bàn giao nội bộ và hiện chưa tạo biên lai.

Chạy `python -m pytest -q` trong `backend`. Để chạy thêm integration test PostgreSQL, đặt `BPG_TEST_DATABASE_URL` trỏ tới DB test có quyền tạo schema. Bộ test dùng schema riêng tự tạo cho từng ca.

Đã chạy 20 ca backend ngày 03/12/2026. Bốn ca tích hợp dùng PostgreSQL cục bộ và xác minh replay, ghi đồng thời, rollback khi mâu thuẫn và bổ sung lịch sử vào bản ghi cũ. Một lượt kiểm tra bổ sung xác minh InvoicePaid từ EVM cục bộ qua listener rồi ghi vào PostgreSQL, sau đó đọc lại sự kiện mà chỉ còn một bản ghi. Chạy thực tế trên Sepolia và kết nối module biên lai vẫn cần bộ bàn giao.


## 16. Tiến độ backend ngày 05/12/2026

Đã đối chiếu List, Board, Backlog, Timeline và mô tả BPG-31/6/1/7/8/17 trực tiếp trên Chrome. MyUSD 2 decimals và quy tắc tier/Soulbound đã chốt ở mức thiết kế. Manifest/version/ABI và snapshot chính thức vẫn cần EPIC-01/02 bàn giao.

Đã thêm field amount decimal string cho API đọc invoice, snapshot tiền lịch sử có decimals và ba giá trị MyUSD dạng chuỗi. Field raw giữ cho đối chiếu. Cấu hình MYUSD_DECIMALS khác 2 báo lỗi rõ ở bước đọc cấu hình. Demo đã đổi 6 decimals sang 2.

Migration 002 thêm payment_decimals và original_amount/discount_amount/paid_amount NUMERIC(78,2). Upgrade giữ dữ liệu cũ, các cột tiền còn NULL khi lịch sử chưa rõ đơn vị. Replay bổ sung cùng proof sau tái xác minh có thể điền số tiền, kiểm mâu thuẫn và giữ một bản ghi. Khởi tạo migration chạy trong transaction với advisory lock theo schema.

Đã chạy 32 ca backend với PostgreSQL thật, gồm tiền vượt giới hạn chính xác JavaScript, uint256 tối đa, cấu hình sai decimals, upgrade bảng v1, bảo toàn dữ liệu cũ, replay/ghi đồng thời và rollback.

Tài liệu bàn giao đã có requirement.md, TEAMWORK.md, .env.example và README demo. Kế hoạch tiếp theo là nhận manifest và ABI chính thức, ghép giá/quote và expectedPaidRaw với nhóm contract/frontend, sau đó chốt handoff PDF/IPFS. BPG-33 còn draft/index/attempt và BPG-34 còn phục hồi ACK biên lai. Nghiệm thu Sepolia và toàn bộ vòng đời payment/NFT/tài liệu vẫn chờ tích hợp.
