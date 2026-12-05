# Implementation Plan — EPIC-03: Frontend DApp & Web3 Integration

| Thuộc tính | Giá trị |
|---|---|
| Document ID / phiên bản | P3-PLAN / 0.4 |
| Trạng thái / ngày | Review — giai đoạn Proposed, baseline D01–D07 Accepted; chưa nghiệm thu / 2026-12-04 |
| Owner | Vai trò phụ trách EPIC-03; cá nhân, effort và lịch triển khai TBD |
| Upstream | AGENTS.md; [Jira source register hiện hành](business-rules.md#9-baseline-d01d07-hiện-hành--04122026), D01–D07 của Trần Hồng Phúc; P2-P5 phần không bị thay thế; Phase 3 v0.4 |
| Change log | 0.1: baseline kế hoạch; 0.2: cập nhật dependencies/test scope và công việc BPG-33–36 theo Jira; chưa triển khai/kiểm thử; 0.3: làm rõ VIP BPG-6/13/14 [EPIC03-P2-P5][VIP], không đổi luật mint hoặc tự chốt tier |

0.4 đồng bộ Jira 04/12: [D01–D07 và nguồn hiện hành](business-rules.md#9-baseline-d01d07-hiện-hành--04122026), bổ sung công việc còn thiếu tại §15. §§10–14 giữ lịch sử code/test **trước baseline mới**, không chứng minh D01–D07 đã triển khai/đạt test; các TBD units/tier cũ trong ghi nhận lịch sử được §6/15 cập nhật.

## 1. Căn cứ, mục tiêu và phạm vi

Tuân thủ [AGENTS.md](../../../AGENTS.md), [EPIC-03/BPG-7](requirements/EPIC-03.md) và toàn bộ AC01–AC04 tại [BPG-15](requirements/US09-BPG-15.md), [BPG-16](requirements/US10-BPG-16.md), [BPG-17](requirements/US11-BPG-17.md), [BPG-18](requirements/US12-BPG-18.md). Tham chiếu [Business Rules](business-rules.md), [System Architecture](architecture/system-architecture.md), [Integration Contracts](architecture/integration-contracts.md), [Payment Workflow](architecture/payment-workflow.md), [BPG-31](dependencies/BPG-31.md) và dependencies [EPIC-01](dependencies/EPIC-01.md), [EPIC-02](dependencies/EPIC-02.md), [EPIC-04](dependencies/EPIC-04.md), [EPIC-05](dependencies/EPIC-05.md), [EPIC-06](dependencies/EPIC-06.md).

**Accepted** là quyết định/BR/AC hiện hành Jira; **Proposed** là cách chia giai đoạn/task/test, không tự coi nhóm đã chốt; **TBD** là chi tiết/artifact thiếu. Implemented/Verified cần bằng chứng riêng, không suy từ In Progress/Accepted. Test Case ID chỉ truy vết, không thêm AC/ticket. Snapshot requirements/dependencies local giữ lịch sử; quyết định cập nhật và thay thế có nguồn tại [Business Rules §6–7](business-rules.md#6-bảng-truy-vết-jira--quyết-định--tài-liệu).

Mục tiêu Confirmed: demo Merchant tạo/rút tiền và Customer thanh toán qua MetaMask trên Sepolia; UI/API lấy dữ liệu on-chain; chỉ xác nhận Paid sau xác minh hợp lệ; tích hợp tài liệu với EPIC-04. Phạm vi EPIC-03 gồm Dashboard, Checkout, Web3.py Payment API/listener, trạng thái/lỗi và phía giao tiếp Invoice/Receipt/lịch sử tài liệu theo quyền.

Storefront GTA/TFT chỉ màn hình/dữ liệu giả lập, không giao account/credential game hoặc mở marketplace/inventory; payment testnet thực. D01–D07 đã chốt tiền/units/decimal string, tier/count/Soulbound/dynamic NFT, quote guard/atomic mint và manifest chung. Quy tắc canonical ở Business Rules §9, integration §12; PostgreSQL/SIWE/AES/identity/ACK giữ Accepted. R cụ thể, schema/artifact/ABI chi tiết vẫn TBD.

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
| **G0 — Interface readiness**. Cần Jira/review BPG-31 | Dùng baseline D01–D07; nhận manifest/version/ABI/Event/lookup/Payment Snapshot theo 6.6, xác nhận network/role/ảnh CID; làm rõ R/schema và môi trường BPG-32 | Không chờ chọn lại units/tier; artifact/API/schema còn thiếu chặn đúng phần; không đóng DoD/Q-10 bằng quyết định thiết kế | BPG-31/32; Integration §7/12 |
| **G1 — Payment API và nền bền**. Cần ABI/read interface/RPC và schema được bàn giao | G1.1 đọc invoice/status; G1.2 verify receipt/Event đúng chain/gateway/invoice; G1.3 status/HTTP; G1.4 đặc tả rồi triển khai phần EPIC-03 BPG-33: PostgreSQL index/payment/Event/attempt/handoff progress sau khi schema/locking chốt | Reader/verifier và progress có kiểm chứng khi triển khai; Merchant list qua app, Event key riêng canonical identity; AC04 chưa đóng khi thiếu EPIC-04 thật | BPG-17/33; BPG-18; TC17-01–04, TC18-01/03, TC-X06/07 |
| **G2 — Merchant create/read/share**. Cần create lookup, manifest và schema draft/index/R | Form/tổng MyUSD, exact decimal string ↔100 raw/MyUSD; Gateway đúng manifest; snapshot trước ký, refs/hash bền, verify ID rồi link/QR; Merchant list qua app/upload sau create | 100.05 →10005 raw, giữ gateway invoice cũ; không đoán ID/counter; mapping EPIC-03 không là CID mapping. Withdraw chờ Paid | BPG-15 D01/D07; BPG-2/19/33/36; TC15-01–03/TC-X06/08/09 |
| **G3 — Checkout/payment và NFT output**. Cần G1/G2, ABI/Snapshot theo 6.6 và manifest thực | Direct read/API verify; quote/allowance/balance; count/tier/BPS, enumerate/tokenURI động; approve khi thiếu, re-read và xác nhận expectedPaidRaw; xử lý mismatch/mint revert; refs/payment historical | Không tự resend/đổi quote; không Paid/Receipt khi revert; NFT mới chỉ ảnh hưởng lần sau, ảnh lỗi không chặn payment; không transfer/burn UI hoặc VIP NFT riêng | BPG-7/16/17/18 D01/D03–07; BPG-13/14; §15 |
| **G4 — Withdraw/handoff/documents**. Cần Paid, withdraw ABI; BPG-34/35 Document wire và module EPIC-04 | Withdraw đúng quyền; EPIC-03 tích hợp SIWE/UI/Document API; đối chiếu completion ID/reference/CID rồi lưu progress; EPIC-03 điều phối lookup/retry cùng identity khi ACK mất/restart; lịch sử/tài liệu đúng resource | Một canonical Receipt/invoice identity, không hứa PDF/upload vật lý exactly-once; private Profile chỉ Merchant owner. Lỗi IPFS không chặn rút; PDF/auth/AES/CID do EPIC-04, không tự sửa code Epic khác | BPG-15/17/20–22/33–35; TC15-04, TC17-04, TC-X02–04/07/10 |
| **G5 — Hồi quy/bàn giao**. Cần G1–G4 thực, môi trường và dữ liệu EPIC-05 | Refresh bốn thao tác chỉ read; kiểm delta units/tier/metadata/mismatch/mint rollback và toàn luồng; rà secret, cung cấp bằng chứng BPG-25/26 | Rule đã D01–D07 chốt; fixtures/deployment thực và bằng chứng nghiệm thu còn thiếu. Không tự tạo hash/test result; mục tiêu 0 lỗi demo không phải kết quả | BPG-15–18; §15, TC18-04/TC-X05; phối hợp EPIC-05 |

## 4. Dependencies và ranh giới bàn giao

| Producer → consumer / Jira | Đầu vào cần nhận / đầu ra phải cung cấp | Giai đoạn bị ảnh hưởng |
|---|---|---|
| EPIC-01 → 03; BPG-2–5 | ABI/version/address Sepolia; create/pay/withdraw, invoice/status/read-price, InvoicePaid và cách đọc dữ liệu payment lịch sử | G1–G5; không tự thêm hàm/Event hoặc deploy thay EPIC-01 |
| EPIC-02 → 01/03; BPG-11–14 | MyUSD/Collection ABI/address từ manifest; count/tier/BPS/enumeration/tokenURI, demo data; units/tier đã chốt, 6.6 field mapping chưa bàn giao | G2 exact units, G3 quote/pay/NFT output, G5 đối chiếu |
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
| TC-X01 / G3,G5 | Count hợp lệ 0/1/2/3/4/5+, Collection ngoài; allowance thiếu/đủ/dư, balance thấp/0; actual 99.99/100.00/100.01 | Rate/BPS theo D03, không cộng dồn; mint đúng một NFT chỉ >10000 raw, NFT mới chỉ tác động lần sau. Giao dịch thật/fixtures deployment chưa bàn giao; không coi test core là nghiệm thu BPG-13/14/16 |
| TC-X02 / G4,G5 | Chuyển Invoice/Profile và payment đã xác minh cho Document module; xem Receipt | CID mapping đúng invoice/Merchant; Receipt có invoiceId/giá gốc/discount/thực trả/hash đúng dữ liệu lúc trả; không dùng quote hiện tại tái tính. EPIC-03 output B; BPG-19/20 |
| TC-X03 / G4,G5 | IPFS lỗi khi upload/retrieve hoặc thiếu CID/file sau payment thành công | UI báo lỗi tài liệu, không yêu cầu pay lại, không đổi Paid/Withdrawn hoặc cấm rút vì thiếu Receipt. EPIC-04 BR02, BPG-20/21 |
| TC-X04 / G4,G5 | Merchant/Customer thực trả xem/tải/lịch sử; ví không liên quan và chữ ký phát lại thử truy cập theo ma trận được duyệt | Chỉ trả dữ liệu đúng quyền; Checkout chỉ có dữ liệu công khai; không lộ plaintext nhạy cảm/khóa. EPIC-04 thực thi RBAC/mã hóa/chống replay, EPIC-03 kiểm giao tiếp. EPIC-04 BR03–04, BPG-21/22 |
| TC-X05 / G5 | Merchant create → chia sẻ → Customer approve/pay → verify → Receipt/xem theo quyền → Merchant withdraw → refresh | Toàn luồng Sepolia khớp chain, một Receipt chính thức và đủ bằng chứng hash/UI/lỗi. EPIC-03 mục hoàn thành; EPIC-05 US-18/19/20 |
| TC-X06 / G1–G5 | Cùng invoice_id ở gateway/chain context khác; log address sai; đổi lựa chọn gateway | Không nhầm invoice/Event/payment/Receipt; chỉ gateway cấu hình tin cậy, Merchant list MVP chỉ invoice qua app. BPG-15/17/33 |
| TC-X07 / G1,G4,G5 | Đua request/Event; restart, ACK mất sau CID mapping bền; lookup/retry cùng identity | Completion chỉ sau PDF/AES/upload/mapping, kiểm ID/reference/CID; một canonical result, EPIC-03 progress bền; không bắt pay lại hoặc chặn withdraw. BPG-17 AC04, BPG-20 AC04, BPG-33/34 |
| TC-X08 / G2–G5 | 100.05 MyUSD ↔10005 raw; giảm 10%; R/NFT/tier/quote đổi sau pay | Final 90.05 =9005 raw, discount 10.00; API decimal string/DB scale 2; history giữ R và payment verified. R cụ thể/field mapping TBD, units đã D01 chốt; BPG-15/17/20 |
| TC-X09 / G2,G5 | Draft trước create, sửa form sau gửi, lookup ID, upload lỗi và refresh bốn thao tác | Giữ snapshot/tham chiếu; link chỉ sau ID verified; retry upload cùng invoice, không create/pay lại. Mất hash không tự đoán/resend. BPG-2 AC05, BPG-15/19/36 |
| TC-X10 / G4,G5 | SIWE replay/nonce đua/domain hoặc chain sai, đổi ví/logout/hết phiên, đổi resource ID; Customer thử Profile private; đọc tài liệu qua restart | Auth/quyền từng resource, Profile private chỉ owner; AES key ổn định/backup, nonce mới; không đọc plaintext bằng CID, không lộ key; 401/403/404/503/504 đúng ngữ cảnh. EPIC-04 thực thi, EPIC-03 kiểm giao tiếp. BPG-21/22 AC01–04, BPG-35; TTL/envelope/secret procedure TBD |

Kiểm thử local/unit dùng dữ liệu có kiểm soát cho lỗi và verifier; E2E MetaMask/Sepolia và Document module thật cho tích hợp. Không cần ép lỗi phụ thuộc RPC công cộng để thay thế phép thử có kiểm soát; ghi rõ môi trường từng kết quả. Backend đã có pytest trong dependencies; frontend chưa có test runner, không tự chọn framework. Dùng `npm run lint`/`npm run build` trong frontend và `python -m pytest` trong backend khi đã có test tương ứng; các lệnh này chưa chạy trong nhiệm vụ lập kế hoạch. Không áp coverage, số test hoặc confirmations cố định mới.

## 6. Blockers và TBD

**Cập nhật 04/12 — D01–D07:** units/decimal string, tier/count/names, Soulbound, Enumerable/dynamic tokenURI, expectedPaidRaw và atomic mint đã Accepted, thay TBD [VIP] 01/12 ([Business Rules §9](business-rules.md#9-baseline-d01d07-hiện-hành--04122026)). Blockers còn là artifact/deployment thật và chữ ký ABI/Event/create lookup/Payment Snapshot mục 6.6, manifest format/path/version, R/DB/API/auth details. Không coi quyết định mới là code/test/AC pass; phần mở rộng không được nhận là rubric gốc.

Trạng thái/owner chi tiết chỉ giữ một nguồn ở [Integration Contracts §7](architecture/integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận). Q-05/09 đã resolved ở mức nguyên tắc/phạm vi, chưa Verified; Q-01/06/08 đã chốt nhiều nguyên tắc nhưng chi tiết còn thiếu. Không chọn lại quyết định Accepted hoặc coi mọi Q cũ vẫn chưa chốt hoàn toàn.

| Tham chiếu / mức | Quyết định hoặc bàn giao cần có | Owner cần xác nhận / công việc bị chặn |
|---|---|---|
| Q-01 / một phần | Stack Accepted, version/hosting/interface review còn TBD | BPG-31/32 và owner Epic / phần phụ thuộc version/artifact |
| Q-02 / blocker | ABI/signature/Event fields, địa chỉ deployment, network/RPC/explorer, môi trường BPG-32 | EPIC-01/02 và phụ trách môi trường / tích hợp thật G1–G5 |
| Q-03 / một phần resolved, blocker mapping | D01/D03–D06 đã chốt units/decimal string/tier/metadata; R cụ thể/VND rounding, field types ngoài tiền/required/null và historical Snapshot còn 6.6 | EPIC-01/02/03/04 / phần mapping/Receipt phụ thuộc |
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

Các ticket trên **To Do tại lần audit trước**; không tạo ticket mới/đổi status/assignee. BPG-32 giữ môi trường DB/secret/deployment chung; không tạo setup trùng. Điều kiện hạng đã D03 chốt; BPG-25/26 chưa được đọc lại trong lượt đồng bộ này nên không khẳng định test/demo đã cập nhật hoặc đạt. Fixtures/evidence thực vẫn cần bàn giao. VIP 15%/20%, Soulbound/Dynamic Metadata là mở rộng, không có bằng chứng giảng viên nghiệm thu rubric.

## 10. Tiến độ code BPG-17 — reader core, 2026-12-01

**Context nhánh:** §§10–14 ghi lịch sử code/test tại `EPIC-3-implementation`, commit `369e502`. Nhánh `EPIC-3-preparation` chỉ nhận tài liệu, không nhận source code/test tương ứng; không suy rằng các module đó tồn tại trên nhánh hiện tại.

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
Tham chiếu cách nối reader tại [backend README](../../../backend/README.md).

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
Hướng dẫn sử dụng tại [backend README](../../../backend/README.md#bpg-15--logic-draft-không-giao-diện).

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
[backend README](../../../backend/README.md#bpg-1836--logic-refresh-không-phụ-thuộc-database).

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
tại frontend README trên nhánh `EPIC-3-implementation`; [README nhánh hiện tại](../../../frontend/README.md) có thể chỉ là scaffold.

## 15. Delta D01–D07 — công việc còn thiếu sau đồng bộ Jira 04/12

Đây là cập nhật docs, **chưa code hoặc chạy lại test**. Kết quả test cũ tại §§10–14 chỉ cho core offline trước delta; không còn kết luận “hết logic độc lập” vì units/tier/quote rules nay đã có nguồn mới. Bảng là phân rã task Proposed trong BR/AC bổ sung Jira, không tự tạo yêu cầu.

| Ticket / giai đoạn | Task còn thiếu và deliverable | Dependency / owner |
|---|---|---|
| BPG-7 / G0 | Đồng bộ consumer output tiền/VIP/NFT/deployment; nhận interface manifest/6.6 và review compatibility | EPIC-01/02 + BPG-32 producer; EPIC-03 consumer; API/manifest schema chưa chốt |
| BPG-15 / G2 | Logic exact decimal string ↔ raw theo D01; cấu hình Gateway từ manifest và kiểm network/version; giữ identity link/QR | Logic units có thể kiểm local; manifest adapter/read/create thật chờ format/artifact/ABI, DB snapshot vẫn hoãn |
| BPG-16 / G3 | Hiển thị count/tier/BPS/list NFT và tokenURI động; re-read/hiển thị/xác nhận expectedPaidRaw; stale quote không tự gửi lại | Ngưỡng/units đã chốt; enumeration/tier getter/quote ABI/UI context phải theo 6.6, không tự đặt custom field |
| BPG-17 / G1,G3 | Decimal string serialization, config từ manifest; verify Event/payment và historical Snapshot, chặn handoff khi atomic revert | Decimal conversion có thể unit test; API route/schema/6.6/artifact thật và PostgreSQL/schema vẫn thiếu |
| BPG-18 / G3,G5 | Phân biệt quote mismatch/mint revert, xác nhận lại và retry chỉ sau rõ trạng thái; không tự ký/gửi bốn thao tác | Hành vi lỗi đã chốt; selector/code/wire và polling/confirmation còn TBD, cần EPIC-01/02 bàn giao |

### Kiểm chứng delta dự kiến — chưa chạy

| Ticket / căn cứ Jira | Kịch bản và kết quả cần kiểm |
|---|---|
| BPG-15/17 D01/D07 | 100.05 ↔10005; API trả decimal string, DB scale 2; Gateway/ABI đúng chain/version manifest, không chuyển invoice cũ theo selection mới |
| BPG-16; BPG-13/14 D03–D05 | 0/1/2/3/4/5+ hợp lệ khớp tier/BPS; chỉ Collection hệ thống; sau qua ngưỡng đọc lại cùng tokenId thấy metadata hạng mới, không VIP NFT/tx sửa từng NFT; enumerate đúng ví, không transfer/burn UI |
| BPG-16/18; BPG-3/12 D06.4 | Quote thay đổi kể cả allowance còn đủ: expectedPaidRaw mismatch revert, đọc/hiển thị lại và yêu cầu xác nhận; refresh không tự retry |
| BPG-17/18; BPG-3/13/20 D06.5 | Mint lỗi tại payment đủ điều kiện: rollback tiền/state/Event/NFT mới, không Paid/Receipt; approve cũ là tx riêng. Attempt lỗi không ghi đè payment hợp lệ khác |
| BPG-7/16/17; BPG-14/20 D05/D06 | Ảnh/metadata lỗi không hạ tier hoặc chặn payment; sau count tăng, Receipt vẫn dùng original/discount/actual/R lịch sử từ nguồn verified |

Source register/current decisions chỉ ở Business Rules §9, contract/dependency ở Integration §12, thứ tự/exception ở Workflow §3/6. Chưa nghiệm thu, chưa đóng Q-10 hoặc BPG-31/32 DoD.
