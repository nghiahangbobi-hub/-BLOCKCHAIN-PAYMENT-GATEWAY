# Phase 3 — Business Rules của EPIC-03

| Thuộc tính | Giá trị |
|---|---|
| Document ID / loại | P3-BR / Tổng hợp quy tắc hiện hành |
| Phiên bản / trạng thái | 0.4 / Review; baseline D01–D07 Accepted, implementation chưa được nghiệm thu |
| Ngày / owner | 2026-12-04 / EPIC-03; người chốt quyết định Jira: Trần Hồng Phúc; cá nhân bàn giao TBD |
| Upstream | Jira trực tiếp: 17 ticket/35 comment trong lần đồng bộ D01–D07 tại §9; audit cũ §6/8 và snapshot Phase 1–2 giữ lịch sử |
| Change log | 0.1: baseline; 0.2: đồng bộ [EPIC03-P2-P5]; 0.3 (2026-12-01): làm rõ VIP theo BPG-6/13/14, không thêm BR/AC hoặc kết quả test |

0.4: đồng bộ `[EPIC02-D01-D07 | 04/12/2026]` tại §9. Mục §6 và §8 giữ audit lịch sử; §9 thay các TBD/quy tắc cũ tương ứng, không xác nhận code/deploy/test.

## 1. Căn cứ và cách đọc

**Accepted** = quyết định/BR/AC được Jira hiện hành ghi nhận, không đồng nghĩa review liên thành viên hoặc nghiệm thu. **Confirmed** ở bản cũ chỉ có nghĩa nguồn nêu rõ. **Proposed** = phương án chưa được duyệt. **TBD** = chưa đủ thông tin; **On Hold** = chưa triển khai/nghiệm thu bắt buộc. **Implemented/Verified** cần bằng chứng code/runtime riêng; In Progress hoặc Accepted không chứng minh hai trạng thái này. Giữ ID BR/AC theo Epic/Story.

Nguồn Jira được đọc trực tiếp qua kết nối Atlassian trong phiên Codex; lần đồng bộ mới ngày 2026-12-04 tại §9. Baseline D01–D07 của Trần Hồng Phúc ưu tiên phần khác biệt với [EPIC03-P2-P5]/[VIP] và [EPIC03-P1], theo chính ghi chú Jira. Các phần không bị thay thế vẫn áp dụng. File requirements/dependencies giữ nguyên snapshot lịch sử; không dùng chúng ghi đè quyết định mới. Xem §6/8 cho audit cũ, §9 cho nguồn hiện hành.

Đã đọc toàn bộ nguồn:

- [EPIC-03 / BPG-7](requirements/EPIC-03.md); [US-09 / BPG-15](requirements/US09-BPG-15.md); [US-10 / BPG-16](requirements/US10-BPG-16.md); [US-11 / BPG-17](requirements/US11-BPG-17.md); [US-12 / BPG-18](requirements/US12-BPG-18.md).
- [EPIC-01 / BPG-1](dependencies/EPIC-01.md); [EPIC-02 / BPG-6](dependencies/EPIC-02.md); [EPIC-04 / BPG-8](dependencies/EPIC-04.md); [EPIC-05 / BPG-9](dependencies/EPIC-05.md); [EPIC-06 / BPG-10](dependencies/EPIC-06.md); [BPG-31](dependencies/BPG-31.md).

URL Jira tại §6 được đối chiếu từ ticket đọc trực tiếp. Word/Excel rubric gốc và toàn bộ Story ngoài danh sách đọc chưa được cung cấp/đối chiếu đầy đủ; Q-10 vẫn mở.

## 2. Quy tắc EPIC-03 và truy vết AC — Confirmed

| Nguồn | Quy tắc / hành vi theo nguồn | Tác động thiết kế |
|---|---|---|
| EPIC-03 BR01; BPG-16 AC03 | MetaMask kết nối và ký; không thu Private Key/Seed Phrase | UI yêu cầu ví ký, không nhận secret |
| EPIC-03 BR02; BPG-17 AC01–03 | Blockchain là nguồn chính; Web3.py chỉ đồng bộ Paid sau xác minh giao dịch thành công, đúng contract/invoiceId | Không xác nhận bằng thao tác UI hoặc tx hash đơn lẻ |
| BPG-15 AC01 hiện hành; D01/D07 | Merchant nhập Order ID/items, tổng khớp MyUSD >0 tối đa hai chữ số; 100 raw/MyUSD | Kiểm tổng và chuyển units chính xác; Gateway đúng manifest/network/version; 100.05 MyUSD = 10005 raw |
| BPG-15 AC02–03 | Link hoặc QR dẫn đúng Checkout; số tiền/trạng thái đọc từ contract | Không bắt buộc đồng thời cả link và QR |
| BPG-15 AC04 | Chỉ ví Merchant hợp lệ rút tiền; sai quyền báo rõ | UI phản ánh quyền, contract vẫn thực thi quyền |
| BPG-16 AC01–02 | Checkout đọc trực tiếp blockchain; chỉ hóa đơn tồn tại, Unpaid được thanh toán; số phải trả theo contract | Không lấy giá hiển thị làm quyết định thu tiền |
| BPG-16 AC04; BPG-18 AC03 | Từ chối ký, sai mạng, thiếu số dư, revert, RPC lỗi phải có thông báo rõ; không tự gán Paid | Lỗi giao dịch tách khỏi trạng thái hóa đơn |
| BPG-17 AC04 | Xử lý lại cùng Event không tạo biên lai/hành động trùng | Phối hợp chống trùng với EPIC-04 |
| BPG-18 AC01–02 | Unpaid/Paid/Withdrawn tách khỏi Pending/thành công/thất bại hoặc từ chối; hash khi có và explorer | Approve thành công không đồng nghĩa invoice Paid |
| BPG-18 AC04 | Refresh lấy lại trạng thái on-chain đúng, không thanh toán lặp | Đọc lại thay vì khôi phục Paid từ dữ liệu UI |

## 3. Quy tắc và ràng buộc liên Epic — Confirmed

| Nguồn | Ràng buộc áp dụng cho EPIC-03 |
|---|---|
| EPIC-01 BR01–02; BPG-2/BPG-5 | Sepolia; invoiceId duy nhất; Order ID không trùng trong cùng Merchant; tiền >0; Merchant bất biến |
| EPIC-01 BR03; BPG-2–4 | Unpaid → Paid → Withdrawn; không sửa/xóa/hủy hoặc thanh toán trùng |
| EPIC-01 BR04–05; BPG-4 | Phí dịch vụ 0%; người gửi trả gas ETH; Merchant sở hữu rút toàn bộ MyUSD thực thu một lần sau Paid |
| EPIC-02 BR01; BPG-11/12 | MyUSD ERC-20 thử nghiệm; balance/allowance đủ; approve đúng PaymentGateway; transferFrom chỉ lấy đúng tiền phải trả, không thu allowance dư |
| BPG-6 BR02/04; BPG-14 AC01–04 và baseline D03/D06 | Hạng/discount theo số NFT Collection hệ thống trước pay (§9), không cộng dồn. Contract quyết định tiền và kiểm expectedPaidRaw; Round Half Up số phải trả cuối, discount = gốc − thực trả |
| EPIC-02 BR03; BPG-13 | Mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD được mint một NFT; bằng/dưới 100 hoặc thất bại không mint |
| EPIC-04 BR01–02; BPG-19–21 | Invoice/Profile/Receipt mapping CID đúng; một biên lai chính thức mỗi hóa đơn Paid; IPFS lỗi không đổi kết quả thanh toán, không chặn Paid/Withdrawn |
| EPIC-04 BR03–04; BPG-22 | Mã hóa dữ liệu nhạy cảm trước IPFS, Receipt PDF được mã hóa; không công khai khóa; quyền theo ví/vai trò/quan hệ tài nguyên, xác minh chữ ký và chống phát lại |
| BPG-31; EPIC-04 output cho EPIC-03 | Checkout được đọc thông tin công khai cần thiết trước thanh toán; tài liệu riêng tư phải qua kiểm quyền |
| EPIC-05, US-17–20 / BPG-23–26 | Cung cấp luồng và bằng chứng để kiểm thử BR/AC, tích cực/tiêu cực, E2E và tích hợp; không suy diễn AC chi tiết chưa có |
| EPIC-06 BR01–02, US-21–24 / BPG-27–30 | Cung cấp minh chứng thực tế cho báo cáo/demo; định dạng Word/slide thuộc EPIC-06, không biến thành yêu cầu UI |

## 4. Phạm vi MVP và ngoài phạm vi

**MVP EPIC-03 (Confirmed):** Dashboard createInvoice, link hoặc QR, đọc trạng thái và withdraw; Checkout MetaMask, đọc tiền/discount/balance/allowance/NFT và approve khi cần, payInvoice; Web3.py Payment API + InvoicePaid listener xác minh/chống trùng; hiển thị trạng thái/lỗi/hash/explorer, refresh. Tích hợp giao nhận Invoice JSON, dữ liệu thanh toán đã xác minh, lịch sử tài liệu và xem/tải theo quyền với EPIC-04 (EPIC-03 output A–C; BPG-15–22).

Receipt PDF, IPFS, mã hóa, RBAC và mint/discount on-chain là dependency MVP do Epic chủ quản thực hiện, không chuyển sang EPIC-03. Lịch sử hóa đơn Customer phục vụ truy xuất tài liệu (BPG-21) vẫn cần tích hợp; không đồng nhất với lịch sử giao dịch chi tiết đang On Hold của BPG-18.

**Ngoài MVP / On Hold:** search/filter/pagination, QR PNG, thống kê/UX nâng cao; đúng 2 confirmations, checkpoint/backfill/reorg nâng cao; full transaction history, gas UI, dropped/replaced nâng cao. Giới hạn Order ID và min/max tiền vẫn hoãn; riêng input MyUSD hai chữ số đã chốt. Không tự thêm refund/tranh chấp/rút từng phần/hàng loạt/mainnet/fiat hoặc quản trị tỷ lệ ưu đãi. D04 đã đưa Soulbound vào baseline: contract cấm NFT transfer/burn; recovery mất ví/marketplace vẫn On Hold. Faucet/mint thêm/burn MyUSD không thuộc D02. Retry cố định 3 lần, Receipt lifecycle chi tiết, nonce 5 phút/session 60 phút và rotation/KMS nâng cao vẫn hoãn. Không thêm quyền lợi VIP hoặc số test/diễn tập/sơ đồ/slide cố định.

## 5. Đối chiếu Phase 3

| Kiểm tra | Kết quả / giới hạn |
|---|---|
| BPG-15 AC01–04 | PASS về truy vết thiết kế: §2; [kiến trúc](architecture/system-architecture.md) §3; [workflow](architecture/payment-workflow.md) §2/4 |
| BPG-16 AC01–04 | PASS về truy vết thiết kế: §2; workflow §3/6 |
| BPG-17 AC01–04 | PASS về truy vết thiết kế: §2; [integration](architecture/integration-contracts.md) §2–6; workflow §3/5 |
| BPG-18 AC01–04 | PASS về truy vết thiết kế: §2; workflow §6 |
| Ranh giới, tiền, trạng thái, IPFS giữa 4 file | PASS về đối chiếu nội dung: cùng nguồn on-chain, cùng owner và không lấy IPFS làm điều kiện Paid |
| ABI/API/schema/quyền triển khai cụ thể | BLOCKED: thiếu bàn giao; danh sách Q-01–Q-10 tại integration §7 |
| Xác minh implementation, testnet, toàn bộ 100 AC | Chưa thực hiện; BLOCKED cho toàn bộ 100 AC: đã đọc thêm một số AC liên Epic nhưng chưa toàn bộ/rubric gốc |

Các quyết định chung về hai đường đọc, chống trùng và lịch sử tài liệu đã Accepted; chi tiết wire/ABI/locking còn thiếu theo [Q-register](architecture/integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận). Không tuyên bố hoàn tất BPG-31 DoD hoặc nghiệm thu chức năng. Implementation Plan là tài liệu kế hoạch riêng, không phải bằng chứng đã chạy.

## 6. Bảng truy vết Jira → quyết định → tài liệu

Đây là audit của lần đồng bộ P2-P5 trước bản làm rõ VIP. Lần đọc bổ sung BPG-6/13/14 và comment mới tại §8 không cập nhật lại metadata các ticket khác chưa được đọc lại.

Đã đọc mô tả và hết comment của **23 ticket** sau; tất cả trang comment có `startAt=0`, `isLast=true`, tổng 24 comment. BPG-31/15/16/17/18 mỗi ticket có 2 comment P1/P2-P5; 14 ticket còn lại từ BPG-32 đến BPG-26 trong bảng có 1 comment P2-P5; BPG-33–36 có 0 comment. Các comment quyết định của Trần Hồng Phúc, ngày 2026-11-30 hoặc 2026-12-01 (+07). Ticket cập nhật cuối trong nhóm: BPG-31 lúc 2026-12-01T00:04:29.384+0700; các Task mới To Do, các ticket còn lại In Progress tại lần đọc. Trạng thái chỉ là metadata Jira.

Mỗi link comment dưới đây trỏ trực tiếp bằng `focusedCommentId`; mục quyết định mô tả là [EPIC03-P2-P5], trừ nội dung P1 chưa bị thay thế.

| Nguồn quyết định / BR-AC hoặc đoạn | Thay đổi Accepted / phần còn TBD | File chính cần sửa và tham chiếu phụ |
|---|---|---|
| [BPG-31 P1 c10000](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-31?focusedCommentId=10000), [BPG-15 P1 c10001](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-15?focusedCommentId=10001), [BPG-16 P1 c10002](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-16?focusedCommentId=10002), [BPG-17 P1 c10003](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-17?focusedCommentId=10003), [BPG-18 P1 c10004](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-18?focusedCommentId=10004), mục thiết kế P1 | Lịch sử: gateway/mã hiển thị, adapter, thời gian block/ISO UTC/null, tx/UI state và HTTP còn hiệu lực khi không bị P2-P5 thay. Tiền/fixed 10%/DB/auth/recovery cũ bị thay minh thị | integration §8/11; workflow; không xóa bản ghi Jira hoặc snapshot Phase 1–2 |
| [BPG-31 c10005](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-31?focusedCommentId=10005), [BPG-32 c10006](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-32?focusedCommentId=10006), DoD01–05 tương ứng | Stack, PostgreSQL, SIWE, AES; version/hosting/secret procedure TBD; không đồng nhất setup với DoD | system-architecture; integration; implementation-plan; AGENTS.md |
| [BPG-1 c10007](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-1?focusedCommentId=10007), BR01–05; [BPG-2 c10010](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-2?focusedCommentId=10010), AC01/05 | Input hai chữ số, identity/gateway, lấy ID từ bằng chứng/lookup; không UD on-chain | business-rules; integration; workflow; plan |
| [BPG-6 c10008](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-6?focusedCommentId=10008), BR02/04; [BPG-3 c10011](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-3?focusedCommentId=10011), AC01–05; [BPG-14 c10012](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-14?focusedCommentId=10012), AC01–04 | 10/15/20%, làm tròn cuối cùng/historical; hạng/units TBD | business-rules §7; integration field source; workflow; plan test |
| [BPG-7 c10009](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-7?focusedCommentId=10009), BR01–02/output; [BPG-15 c10013](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-15?focusedCommentId=10013), AC01–04; [BPG-16 c10014](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-16?focusedCommentId=10014), AC01–04 | Storefront giả lập, R snapshot, draft/create, Merchant list qua app, Checkout đọc trực tiếp | business-rules; integration; workflow; plan |
| [BPG-17 c10015](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-17?focusedCommentId=10015), AC01–04; [BPG-18 c10016](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-18?focusedCommentId=10016), AC01–04 | PostgreSQL index/attempt/Event/handoff, refresh bốn thao tác, Unknown/HTTP | integration; workflow; architecture; plan |
| [BPG-8 c10017](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-8?focusedCommentId=10017), BR01–04; [BPG-19 c10018](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-19?focusedCommentId=10018), AC01–04; [BPG-20 c10019](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-20?focusedCommentId=10019), AC01–04 | Upload sau create, canonical Receipt và ACK bền, phục hồi EPIC-03/04 | integration handoff; workflow; architecture; plan |
| [BPG-21 c10020](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-21?focusedCommentId=10020), AC01–04; [BPG-22 c10021](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-22?focusedCommentId=10021), AC01–04 | Ma trận quyền, SIWE/chống replay, AES; Profile riêng tư chỉ owner | integration auth/permission; architecture; workflow; plan |
| [BPG-25 c10022](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-25?focusedCommentId=10022), AC01–04; [BPG-26 c10023](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-26?focusedCommentId=10023), AC01–04 | Test/demo ba mức phải chờ điều kiện hạng/dữ liệu; ngưỡng thưởng giữ nguyên; chưa có kết quả | implementation-plan test/deliverable |
| [BPG-33](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-33), parent BPG-17, “Đầu ra cần có” | Index/attempt/idempotency; tên bảng/types/locking TBD | integration; plan |
| [BPG-34](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-34), parent BPG-20, “Đầu ra cần có” | Handoff/lookup/recovery; schema/timeout/retry TBD | integration; workflow; plan |
| [BPG-35](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-35), parent BPG-22, “Đầu ra cần có” | SIWE/RBAC/AES; fields/TTL/envelope/AAD/secret procedure TBD | integration; architecture; workflow; plan |
| [BPG-36](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-36), parent BPG-18, “Đầu ra cần có” | Recovery create/approve/pay/withdraw; lookup/polling/confirmation TBD | integration; workflow; plan |

## 7. Nghiệp vụ/phạm vi cập nhật Accepted

- **Tiền:** MyUSD thử nghiệm, nhập tối đa hai chữ số, >0 và tổng mặt hàng khớp invoice. D01: 2 decimals, 100 raw/MyUSD, API decimal string, PostgreSQL scale 2 (§9). VND chỉ tham khảo theo R snapshot invoice, R mới chỉ cho invoice mới; không ép R thành field contract. R cụ thể chưa chốt; ETH gas riêng.
- **Làm tròn/historical:** Round Half Up số phải trả cuối cùng; tiền giảm đối soát = giá gốc − thực trả. Ví dụ Jira: 100.05 giảm 10% → 90.045 → 90.05, giảm 10.00. Không round discount trước; không tính lại payment/Receipt lịch sử theo NFT/quote/R hiện tại.
- **Loyalty/VIP:** baseline D03–D06 tại §9 đã chốt ngưỡng theo balance NFT, tên bậc, Soulbound và Dynamic Metadata; thay TBD ngày 01/12 tại §8. Giữ một NFT/invoice thành công thực trả >100 MyUSD, NFT mới chỉ ảnh hưởng lần sau. Không thêm quyền lợi khác, không tuyên bố rubric/giảng viên đã nghiệm thu các mở rộng.
- **Identity/immutability:** giữ ID contract gốc; identity tích hợp chain/gateway/invoice. Mã hiển thị series/hậu tố chữ-số không thay kiểm quyền. Nhiều gateway cấu hình (tối thiểu một) không phải yêu cầu số luồng backend, multi-chain hoặc deploy thêm contract. Không update/delete invoice on-chain; chỉ sửa form trước gửi.
- **Danh sách/phục hồi:** Merchant list MVP chỉ invoice tạo qua ứng dụng; Customer history theo ví thực trả. Draft/items lưu trước ký create; R snapshot lúc tạo invoice, không tự ấn định mốc kỹ thuật capture/commit khi schema chưa chốt. Hash/tham chiếu thao tác lưu backend khi có, browser chỉ cache. Refresh không tự gửi create/approve/pay/withdraw, Pending/Unknown khóa gửi lại thao tác chưa rõ kết quả.
- **Receipt/quyền:** một canonical Receipt/invoice identity, không hứa PDF/upload vật lý exactly-once. EPIC-03 điều phối phục hồi; EPIC-04 sở hữu tài liệu/CID/auth. Profile riêng tư chỉ Merchant owner, không cấp cho Customer chỉ vì đã trả invoice. Chi tiết giao tiếp/quyền đặt một nguồn tại [Integration Contracts §8–11](architecture/integration-contracts.md#8-identity-adapter-và-nguồn-field).
- **Domain:** storefront acc GTA/TFT chỉ giả lập màn hình/dữ liệu; không giao dịch/bàn giao account hoặc credential game thật, không mở marketplace/inventory. Luồng MetaMask/payment Sepolia thật vẫn thuộc phạm vi.

**Xung đột/lịch sử:** fixed 10%, input precision On Hold và “chưa chọn DB/AES/stack” trong snapshot local/P1 là nội dung cũ được P2-P5 thay thế minh thị. Không phát hiện hai quyết định P2-P5 đối nghịch trong 23 ticket/comment đã đọc. Q-10 vẫn mở: không có bằng chứng đã đối chiếu đủ rubric/100 AC. Nếu xuất hiện nguồn mới mâu thuẫn, ghi cả nguồn/thời điểm và chặn riêng phần phụ thuộc, không tự lựa chọn. Không có kết quả runtime Verified trong lần cập nhật này.

## 8. Làm rõ mô hình VIP ba bậc và huy hiệu

**LỊCH SỬ — bản ngày 01/12 dưới đây.** Những câu điều kiện hạng/metadata TBD hoặc mint không tự tăng bậc đã được D03–D05 ngày 04/12 thay thế tại §9; không dùng phần này làm baseline triển khai mới.

**Accepted — [EPIC03-P2-P5][VIP], người chốt Trần Hồng Phúc, ngày 2026-12-01.** Đọc trực tiếp mô tả và toàn bộ comment BPG-6/13/14 qua kết nối Atlassian trong phiên này; 5 comment, mỗi ticket một trang `isLast=true` (lần lượt 2/1/2). Các nguồn VIP mới:

| Nguồn / thời điểm cập nhật (+07) | Ý nghĩa / file chịu ảnh hưởng |
|---|---|
| [BPG-6 c10024](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-6?focusedCommentId=10024), 08:46:22.628 | Mô hình VIP ba bậc/huy hiệu; business-rules, architecture, AGENTS |
| [BPG-13 c10025](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-13?focusedCommentId=10025), 08:46:23.846; AC01–04 giữ nguyên | Tách NFT thưởng theo invoice khỏi hạng; integration, workflow, implementation-plan |
| [BPG-14 c10026](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-14?focusedCommentId=10026), 08:46:24.370; AC01–04 | Ba mức giảm trong mô hình VIP, điều kiện hưởng mức giảm khác điều kiện mint; integration, workflow, plan |

- **Đã chốt:** Loyalty NFT được mô tả theo mô hình thành viên VIP ba bậc. Ba mức giảm 10%/15%/20% không cộng dồn, chỉ xét NFT hợp lệ có trước payment theo BPG-14. Phần VIP mới tạm ở mức huy hiệu; các quyền lợi bổ sung để sau.
- **Luật mint không đổi:** một NFT cho mỗi invoice thanh toán thành công có thực trả >100 MyUSD; không mint khi failed hoặc thực trả ≤100; đúng Customer/tokenId, không mint lặp cùng invoice (BPG-13 AC01–04). Một ví có thể nhận NFT từ nhiều invoice. Nhận thêm NFT không mặc định tăng bậc, mint NFT hạng mới hoặc thay NFT cũ.
- **TBD — EPIC-02 phối hợp EPIC-01, EPIC-03 là consumer:** điểm/ngưỡng/cách xét, lên và chọn hạng hợp lệ; quan hệ NFT thưởng–VIP; tên hiển thị bậc; biểu diễn bằng NFT riêng, metadata tier hay huy hiệu UI. Không tự chọn một phương án, đặt tên bậc, suy số NFT thành hạng hoặc thêm quyền lợi 1–3–5.
- **Bàn giao/giới hạn:** EPIC-02 cần interface/dữ liệu NFT thưởng và, khi có đặc tả, hạng/huy hiệu cho EPIC-03; chưa tạo field/ABI mới thành Accepted. UI/API không tự xác định hạng hoặc quote bằng số NFT/mức cao nhất. Mô hình Accepted không chứng minh implementation/test hoặc đủ căn cứ nghiệm thu đầy đủ ba mức.

Mục VIP mới làm rõ cách diễn đạt P2-P5, không thay luật mint, discount hoặc mở lại các quyền lợi đang hoãn. Snapshot Phase 1–2 giữ lịch sử; chi tiết mô hình chỉ đặt tại mục này, các tài liệu khác dẫn chiếu.

## 9. Baseline D01–D07 hiện hành — 04/12/2026

**Accepted — người chốt Trần Hồng Phúc**, mục `[EPIC02-D01-D07 | 04/12/2026]` trong Description và comment mới. Đây là nguồn chính cho quy tắc tiền/VIP của EPIC-03; chi tiết integration ở Integration §12. Không tự đặt BR/AC ID mới.

| Decision | Quy tắc áp dụng cho EPIC-03 |
|---|---|
| D01 | MyUSD ERC-20 2 decimals; 1 MyUSD = 100 raw units, tiền contract uint256; tiền MyUSD frontend/API là decimal string, PostgreSQL NUMERIC scale 2. Input >0 tối đa hai chữ số; không dùng floating-point làm nguồn tiền. Round Half Up thực trả cuối, discount = original − actual; VND theo R snapshot, ETH gas riêng. Ví dụ 100.05 = 10005 raw; giảm 10% trả 90.05 (9005 raw), discount 10.00. |
| D02 — dependency demo | MyUSD name/symbol MyUSD; fixed supply 10 triệu MyUSD = 1 tỷ raw mint một lần cho Deployer; mặc định transfer 10.000 MyUSD/ví Customer demo, không phải quyền mọi Customer; không mint thêm/burn/faucet. EPIC-03 dùng dữ liệu bàn giao, không triển khai supply/distribution. |
| D03 | Balance của **Collection hệ thống trước payment**: Standard 0 NFT → 0%/0 BPS; VIP Silver 1–2 → 10%/1000; VIP Gold 3–4 → 15%/1500; VIP Diamond ≥5 → 20%/2000. Không cộng dồn, contract kiểm lại lúc pay; tăng tự động khi vượt ngưỡng, không hạ trong MVP vì không transfer/burn. NFT mới chỉ tác động payment tiếp theo. |
| D04 | Một Loyalty Collection ERC-721 dùng chung các Gateway Sepolia. ActualPaidRaw >10000 mới mint đúng một NFT/invoice vào ví thực trả; không mint với ≤10000, payment failed hoặc invoice đã thưởng. NFT ngang giá trị xét hạng; không tính Collection ngoài, không VIP NFT/tier state riêng. Soulbound cấm transfer/burn; recovery/marketplace vẫn On Hold. |
| D05 | MyUSD Loyalty NFT (MLNFT), tokenId duy nhất tăng từ 1. tokenURI sinh JSON động theo owner/balance/hạng hiện tại, chọn ba image URI IPFS Silver/Gold/Diamond. Đọc lại thì toàn bộ NFT của ví phản ánh hạng mới, tokenId giữ nguyên; không tx sửa từng NFT. UI badge không là NFT riêng; metadata/IPFS lỗi không ảnh hưởng tier/rate/payment hoặc quyền tài liệu. Không cam kết cache/marketplace ngoài đồng bộ. |
| D06.1–6.3 | MINTER_ROLE chỉ Gateway hợp lệ; Customer không tự mint. Chống thưởng trùng gatewayAddress + invoiceId trong deployment; identity liên Epic vẫn chain/gateway/invoice. ERC721Enumerable phục vụ đọc danh sách NFT. |
| D06.4–6.5 | expectedPaidRaw phải khớp quote tính lại khi thực thi pay; mismatch revert, đọc lại/hiển thị quote và yêu cầu xác nhận trước giao dịch mới. Payment và mint đủ điều kiện nguyên tử cùng tx; mint lỗi revert chuyển MyUSD, trạng thái/Event/NFT mới, không handoff Receipt. Approve đã xác nhận là tx riêng. Không gọi IPFS trong payment. |
| D06.6 / D07 | EPIC-01/02 phối hợp chữ ký Solidity/ABI, Event Schema, create/lookup và historical Payment Snapshot. EPIC-03 tiêu thụ nguồn đã xác minh qua manifest chung versioned có chain/network và ABI/address tương ứng. Tên adapter không là chữ ký ABI; artifact/addresses/RPC/manifest format/version thật vẫn TBD, không tự điền. |

### Nguồn quyết định → ticket/BR-AC → tài liệu

Đọc trực tiếp mô tả và toàn bộ comment **17 ticket**, mỗi ticket `startAt=0`, `isLast=true`, tổng **35 comment**. Các nguồn mới dưới đây cập nhật ngày 04/12 (+07); BPG-33/36 vẫn là bản 01/12 không có comment. Search tổng quát lỗi 502 nhưng get issue/comments trực tiếp thành công; không có trang comment bỏ sót. §6/8 chỉ là audit các lần trước, không cập nhật lại metadata ticket chưa đọc lần này.

| Nguồn / comment / updated (+07) | Đoạn Jira hiện hành và tác động | Tài liệu cập nhật |
|---|---|---|
| [BPG-31 c10027](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-31?focusedCommentId=10027), 22:59; [BPG-6 c10028](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-6?focusedCommentId=10028), 23:02 | Baseline D01–D07 thay quyết định cũ tương ứng | §9 là nguồn nghiệp vụ; integration §12; architecture; workflow; plan; data contract |
| [BPG-7 c10044](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-7?focusedCommentId=10044), 23:05 | D01/D03–07: BR/Flow/AC/Deliverables bổ sung; Customer Dashboard/NFT output | business-rules; architecture; plan |
| [BPG-15 c10042](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-15?focusedCommentId=10042), 23:05 | D01/D07: bổ sung AC units 100.05 →10005, đúng Gateway manifest; AC01–03 | integration; workflow create; plan tests |
| [BPG-16 c10041](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-16?focusedCommentId=10041), 23:05 | D01/D03–07: bổ sung AC quote/tier/2 decimals/mismatch/mint/NFT output; AC01–04 | integration; workflow Customer; plan |
| [BPG-17 c10040](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-17?focusedCommentId=10040), 23:05 | D01/D06/D07: decimal string, historical, manifest và không handoff khi revert; AC01–04 | integration; data contract; plan |
| [BPG-18 c10039](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-18?focusedCommentId=10039), 23:05 | D06: phân biệt mismatch/mint revert, xác nhận lại, retry sau xác định trạng thái; AC03/04 | workflow; integration; plan |
| [BPG-13 c10030](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-13?focusedCommentId=10030); [BPG-14 c10029](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-14?focusedCommentId=10029), 23:03 | AC bổ sung boundaries/count/enumerate/dynamic metadata/atomic mint | Dependency consumer EPIC-03; không sửa snapshot EPIC-02 |
| [BPG-1 c10037](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-1?focusedCommentId=10037); [BPG-3 c10035](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-3?focusedCommentId=10035), 23:04; [BPG-11 c10032](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-11?focusedCommentId=10032); [BPG-12 c10031](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-12?focusedCommentId=10031), 23:03 | Gateway/Token contracts, quote/atomic payment, role, units/demo | integration ownership/dependencies; workflow |
| [BPG-32 c10033](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-32?focusedCommentId=10033); [BPG-20 c10038](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-20?focusedCommentId=10038), 23:04; [BPG-33](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-33); [BPG-36](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-36), 01/12 00:00 | Manifest/handoff tiền historical, schema/recovery không thay ownership | integration; architecture; data contract; plan |

**Thay thế minh thị, không phải xung đột chưa xử lý:** 18 decimals/TBD units → D01; ngưỡng/tên/tier/metadata TBD và “mint không tự tăng hạng” → D03–D05 (chỉ tăng nếu vượt ngưỡng); Soulbound On Hold/R06 cũ → D04. Lịch sử Jira còn câu cũ đã được header baseline chỉ rõ ưu tiên. D02 chốt supply/cấp demo nhưng không chứng minh ví demo đã nhận tiền.

**TBD thực thi:** mục 6.6, ABI/Event/lookup/Snapshot field mapping; manifest format/artifact version/addresses/RPC/3 image CID thật; R cụ thể/VND rounding; schema/API/nullability/locking/session/polling/confirmations. Owner theo Integration §7/12. Q-10 vẫn mở; VIP 15%/20%, Soulbound và Dynamic Metadata là mở rộng dự án, không nhận là rubric gốc hoặc đã được giảng viên nghiệm thu. Không có test/code/deploy mới hoặc AC pass từ lần đồng bộ docs này.
