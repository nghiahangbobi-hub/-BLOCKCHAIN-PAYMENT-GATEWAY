# Phase 3 — Business Rules của EPIC-03

| Thuộc tính | Giá trị |
|---|---|
| Document ID / loại | P3-BR / Tổng hợp quy tắc hiện hành |
| Phiên bản / trạng thái | 0.3 / Review; phân biệt quyết định Accepted và readiness TBD |
| Ngày / owner | 2026-12-01 / EPIC-03; người chốt quyết định Jira: Trần Hồng Phúc; cá nhân bàn giao TBD |
| Upstream | Jira trực tiếp: mô tả và comment 23 ticket tại §6; snapshot Phase 1–2 local giữ làm lịch sử |
| Change log | 0.1: baseline; 0.2: đồng bộ [EPIC03-P2-P5]; 0.3 (2026-12-01): làm rõ VIP theo BPG-6/13/14, không thêm BR/AC hoặc kết quả test |

## 1. Căn cứ và cách đọc

**Accepted** = quyết định/BR/AC được Jira hiện hành ghi nhận, không đồng nghĩa review liên thành viên hoặc nghiệm thu. **Confirmed** ở bản cũ chỉ có nghĩa nguồn nêu rõ. **Proposed** = phương án chưa được duyệt. **TBD** = chưa đủ thông tin; **On Hold** = chưa triển khai/nghiệm thu bắt buộc. **Implemented/Verified** cần bằng chứng code/runtime riêng; In Progress hoặc Accepted không chứng minh hai trạng thái này. Giữ ID BR/AC theo Epic/Story.

Nguồn hiện hành là Jira được đọc thành công trong phiên Codex ngày 2026-12-01 qua kết nối Atlassian `blockchain-project`, không suy từ quyền truy cập của ChatGPT trước đó. Mục [EPIC03-P2-P5] (người chốt Trần Hồng Phúc, ngày quyết định 2026-11-30) thay phần khác biệt của [EPIC03-P1] theo chính ghi chú Jira. File trong requirements/dependencies giữ nguyên snapshot lịch sử, không dùng câu fixed 10%, stack chưa chốt hoặc độ chính xác On Hold ở đó để ghi đè quyết định mới. Xem §6–7 cho nguồn và thay đổi.

Đã đọc toàn bộ nguồn:

- [EPIC-03 / BPG-7](requirements/EPIC-03.md); [US-09 / BPG-15](requirements/US09-BPG-15.md); [US-10 / BPG-16](requirements/US10-BPG-16.md); [US-11 / BPG-17](requirements/US11-BPG-17.md); [US-12 / BPG-18](requirements/US12-BPG-18.md).
- [EPIC-01 / BPG-1](dependencies/EPIC-01.md); [EPIC-02 / BPG-6](dependencies/EPIC-02.md); [EPIC-04 / BPG-8](dependencies/EPIC-04.md); [EPIC-05 / BPG-9](dependencies/EPIC-05.md); [EPIC-06 / BPG-10](dependencies/EPIC-06.md); [BPG-31](dependencies/BPG-31.md).

URL Jira tại §6 được đối chiếu từ ticket đọc trực tiếp. Word/Excel rubric gốc và toàn bộ Story ngoài danh sách đọc chưa được cung cấp/đối chiếu đầy đủ; Q-10 vẫn mở.

## 2. Quy tắc EPIC-03 và truy vết AC — Confirmed

| Nguồn | Quy tắc / hành vi theo nguồn | Tác động thiết kế |
|---|---|---|
| EPIC-03 BR01; BPG-16 AC03 | MetaMask kết nối và ký; không thu Private Key/Seed Phrase | UI yêu cầu ví ký, không nhận secret |
| EPIC-03 BR02; BPG-17 AC01–03 | Blockchain là nguồn chính; Web3.py chỉ đồng bộ Paid sau xác minh giao dịch thành công, đúng contract/invoiceId | Không xác nhận bằng thao tác UI hoặc tx hash đơn lẻ |
| BPG-15 AC01 hiện hành | Merchant nhập Order ID, mặt hàng, số lượng, đơn giá; tổng số lượng × đơn giá khớp tiền MyUSD; đầu vào tiền tối đa hai chữ số thập phân | Kiểm tra tổng trước createInvoice; JSON types/token units vẫn TBD |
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
| BPG-6 BR02/04; BPG-14 AC01–04 hiện hành | Một mức NFT 10%/15%/20% theo hạng hợp lệ có trước payment, không cộng dồn; điều kiện xét/chọn hạng TBD. Contract quyết định tiền; Round Half Up số phải trả cuối cùng tới hai chữ số, tiền giảm = giá gốc − thực trả |
| EPIC-02 BR03; BPG-13 | Mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD được mint một NFT; bằng/dưới 100 hoặc thất bại không mint |
| EPIC-04 BR01–02; BPG-19–21 | Invoice/Profile/Receipt mapping CID đúng; một biên lai chính thức mỗi hóa đơn Paid; IPFS lỗi không đổi kết quả thanh toán, không chặn Paid/Withdrawn |
| EPIC-04 BR03–04; BPG-22 | Mã hóa dữ liệu nhạy cảm trước IPFS, Receipt PDF được mã hóa; không công khai khóa; quyền theo ví/vai trò/quan hệ tài nguyên, xác minh chữ ký và chống phát lại |
| BPG-31; EPIC-04 output cho EPIC-03 | Checkout được đọc thông tin công khai cần thiết trước thanh toán; tài liệu riêng tư phải qua kiểm quyền |
| EPIC-05, US-17–20 / BPG-23–26 | Cung cấp luồng và bằng chứng để kiểm thử BR/AC, tích cực/tiêu cực, E2E và tích hợp; không suy diễn AC chi tiết chưa có |
| EPIC-06 BR01–02, US-21–24 / BPG-27–30 | Cung cấp minh chứng thực tế cho báo cáo/demo; định dạng Word/slide thuộc EPIC-06, không biến thành yêu cầu UI |

## 4. Phạm vi MVP và ngoài phạm vi

**MVP EPIC-03 (Confirmed):** Dashboard createInvoice, link hoặc QR, đọc trạng thái và withdraw; Checkout MetaMask, đọc tiền/discount/balance/allowance/NFT và approve khi cần, payInvoice; Web3.py Payment API + InvoicePaid listener xác minh/chống trùng; hiển thị trạng thái/lỗi/hash/explorer, refresh. Tích hợp giao nhận Invoice JSON, dữ liệu thanh toán đã xác minh, lịch sử tài liệu và xem/tải theo quyền với EPIC-04 (EPIC-03 output A–C; BPG-15–22).

Receipt PDF, IPFS, mã hóa, RBAC và mint/discount on-chain là dependency MVP do Epic chủ quản thực hiện, không chuyển sang EPIC-03. Lịch sử hóa đơn Customer phục vụ truy xuất tài liệu (BPG-21) vẫn cần tích hợp; không đồng nhất với lịch sử giao dịch chi tiết đang On Hold của BPG-18.

**Ngoài MVP / On Hold:** search/filter/pagination, QR PNG, thống kê/UX nâng cao; đúng 2 confirmations, checkpoint/backfill/reorg nâng cao; full transaction history, gas UI, dropped/replaced nâng cao. Giới hạn Order ID và min/max tiền vẫn hoãn; riêng đầu vào MyUSD tối đa hai chữ số đã được chốt, không còn On Hold. Không tự cấm Merchant tự trả, thêm refund/tranh chấp/rút từng phần/hàng loạt/mainnet/fiat, faucet/burn/soulbound/marketplace hoặc quản trị tỷ lệ ưu đãi. Ba mức NFT đã Accepted không còn nằm trong phần tỷ lệ tùy chỉnh đang hoãn. Retry cố định 3 lần, Receipt lifecycle chi tiết, nonce 5 phút/session 60 phút và rotation/KMS nâng cao vẫn hoãn. Không thêm số test/diễn tập/sơ đồ/slide cố định.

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

- **Tiền:** MyUSD thử nghiệm, nhập tối đa hai chữ số, >0 và tổng mặt hàng khớp invoice. VND hiển thị bên cạnh/bên dưới chỉ tham khảo theo R VND/MyUSD cấu hình, snapshot lúc tạo invoice; đổi R chỉ ảnh hưởng invoice mới. Không ép R thành field contract. R cụ thể chưa chốt; ETH gas riêng.
- **Làm tròn/historical:** Round Half Up số phải trả cuối cùng; tiền giảm đối soát = giá gốc − thực trả. Ví dụ Jira: 100.05 giảm 10% → 90.045 → 90.05, giảm 10.00. Không round discount trước; không tính lại payment/Receipt lịch sử theo NFT/quote/R hiện tại.
- **Loyalty/VIP:** mô hình VIP ba bậc/huy hiệu với ba mức 10%/15%/20% không cộng dồn; phần VIP mới tạm chỉ huy hiệu, không thêm quyền lợi khác. Không tự chọn mức cao nhất hay suy 1/2/3 NFT thành hạng. Tách thưởng NFT theo invoice khỏi xét/lên hạng; điều kiện và cách biểu diễn vẫn TBD theo §8. Thưởng một NFT/invoice nếu payment thành công thực trả >100 MyUSD giữ nguyên; NFT mới không giảm payment vừa mint. 15%/20% là mở rộng người dùng chọn, không sửa đề/rubric gốc hoặc tuyên bố giảng viên đã nghiệm thu.
- **Identity/immutability:** giữ ID contract gốc; identity tích hợp chain/gateway/invoice. Mã hiển thị series/hậu tố chữ-số không thay kiểm quyền. Nhiều gateway cấu hình (tối thiểu một) không phải yêu cầu số luồng backend, multi-chain hoặc deploy thêm contract. Không update/delete invoice on-chain; chỉ sửa form trước gửi.
- **Danh sách/phục hồi:** Merchant list MVP chỉ invoice tạo qua ứng dụng; Customer history theo ví thực trả. Draft/items lưu trước ký create; R snapshot lúc tạo invoice, không tự ấn định mốc kỹ thuật capture/commit khi schema chưa chốt. Hash/tham chiếu thao tác lưu backend khi có, browser chỉ cache. Refresh không tự gửi create/approve/pay/withdraw, Pending/Unknown khóa gửi lại thao tác chưa rõ kết quả.
- **Receipt/quyền:** một canonical Receipt/invoice identity, không hứa PDF/upload vật lý exactly-once. EPIC-03 điều phối phục hồi; EPIC-04 sở hữu tài liệu/CID/auth. Profile riêng tư chỉ Merchant owner, không cấp cho Customer chỉ vì đã trả invoice. Chi tiết giao tiếp/quyền đặt một nguồn tại [Integration Contracts §8–11](architecture/integration-contracts.md#8-identity-adapter-và-nguồn-field).
- **Domain:** storefront acc GTA/TFT chỉ giả lập màn hình/dữ liệu; không giao dịch/bàn giao account hoặc credential game thật, không mở marketplace/inventory. Luồng MetaMask/payment Sepolia thật vẫn thuộc phạm vi.

**Xung đột/lịch sử:** fixed 10%, input precision On Hold và “chưa chọn DB/AES/stack” trong snapshot local/P1 là nội dung cũ được P2-P5 thay thế minh thị. Không phát hiện hai quyết định P2-P5 đối nghịch trong 23 ticket/comment đã đọc. Q-10 vẫn mở: không có bằng chứng đã đối chiếu đủ rubric/100 AC. Nếu xuất hiện nguồn mới mâu thuẫn, ghi cả nguồn/thời điểm và chặn riêng phần phụ thuộc, không tự lựa chọn. Không có kết quả runtime Verified trong lần cập nhật này.

## 8. Làm rõ mô hình VIP ba bậc và huy hiệu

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
