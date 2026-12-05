# Phase 3 — Payment Workflow

| Thuộc tính | Giá trị |
|---|---|
| Document ID / loại | P3-FLOW / Luồng nghiệp vụ và tích hợp |
| Version / trạng thái / ngày | 0.4 / Review; luồng D01–D07 Accepted, wire/ABI còn thiếu / 2026-12-04 |
| Owner | Vai trò phân tích EPIC-03; cá nhân TBD |
| Nguồn / upstream | [Jira source register hiện hành](../business-rules.md#9-baseline-d01d07-hiện-hành--04122026), D01–D07 của Trần Hồng Phúc; P1/P2-P5 giữ phần không bị thay thế |
| Change log | 0.1: baseline; 0.2: tiền/identity, upload sau create, durable ACK/recovery, SIWE và refresh; 0.3: làm rõ VIP BPG-6/13/14 [EPIC03-P2-P5][VIP], không đổi luật mint hoặc tự chốt tier |

Accepted/Proposed/TBD theo [business-rules](../business-rules.md). Luồng theo Jira hiện hành không chứng minh runtime. Identity/adapter/data/quyền/HTTP canonical tại [Integration Contracts §8–11](integration-contracts.md#8-identity-adapter-và-nguồn-field); tham số và transport chưa bàn giao vẫn TBD.

0.4 đồng bộ baseline 04/12, nguồn/ưu tiên tại [Business Rules §9](../business-rules.md#9-baseline-d01d07-hiện-hành--04122026), integration mới tại §12 của Integration Contracts. Không tạo ABI/error code hoặc kết quả test mới.

## 1. Điều kiện và trạng thái

Sepolia, MetaMask và MyUSD thử nghiệm; không thu khóa/seed. Invoice chỉ đi Unpaid → Paid → Withdrawn theo EPIC-01 BR01–05. Người gửi chịu gas ETH, phí dịch vụ 0%; không yêu cầu UI hiển thị phí gas (BPG-18 On Hold).

Invoice Unpaid/Paid/Withdrawn tách tx Pending/Success/Failed/Rejected và UI Loading/Error/Unknown; wire enum TBD. Approve success hoặc ký SIWE không Paid; Unknown không Failed. Receipt readiness/progress riêng payment, không mở Receipt lifecycle chi tiết (BPG-17/18/20/36).

Storefront GTA/TFT chỉ giả lập màn hình/dữ liệu, không giao account/credential game thật; payment MetaMask/MyUSD Sepolia vẫn là luồng thực. Invoice giữ đúng chain/gateway/invoice identity, gateway từ cấu hình tối thiểu một; đổi gateway đang chọn không đổi invoice cũ. VND theo R snapshot chỉ tham khảo, ETH gas riêng; money/NFT rules ở [Business Rules §7](../business-rules.md#7-nghiệp-vụphạm-vi-cập-nhật-accepted).

## 2. Merchant — Create Invoice

1. Merchant kết nối MetaMask/chọn Gateway từ manifest đúng network/version; nhập Order ID/items/quantity/unit price. Tổng khớp invoice >0, Order ID duy nhất theo Merchant, MyUSD tối đa hai chữ số; chuyển chính xác theo 100 raw/MyUSD (100.05 →10005). API decimal string; không dùng float hoặc đổi Gateway cho invoice cũ (BPG-15 D01/D07). Không áp min/max/Order ID charset đang hoãn.
2. Lưu draft/snapshot mặt hàng ở backend trước ký create; draft chưa là invoice on-chain. R được snapshot lúc tạo invoice theo quyết định Jira; mốc capture/commit cụ thể chưa được tự ấn định. Merchant ký createInvoice theo ABI bàn giao; có hash thì lưu tham chiếu create/attempt bền backend, browser chỉ cache. Sửa form sau gửi không thay tx cũ.
3. Xác minh create thành công, lấy ID từ bằng chứng/lookup EPIC-01 và kiểm chain/gateway/Merchant; không đoán invoice mới nhất/counter cuối. Chỉ sau xác minh identity mới tạo mã hiển thị/link **hoặc** QR đúng Checkout. ABI/lookup vẫn TBD Q-02/07.
4. Sau create thành công, Merchant SIWE đúng quyền gửi Invoice cho EPIC-04 mã hóa/upload và lưu CID mapping bền đúng identity. Profile gắn Merchant; upload lỗi retry cùng tài nguyên, không create/pay lại. Thứ tự đã Accepted (BPG-19), schema/envelope/public fields còn Q-08 TBD. Dashboard list PostgreSQL chỉ invoice qua app và đối soát trạng thái chain.

## 3. Customer — Connect Wallet, Approve, Payment

**D03–D06 — BPG-7/16:** Checkout/Customer Dashboard đọc count/tier/BPS và danh sách NFT của Collection hệ thống qua ERC721Enumerable; đọc dynamic tokenURI/ảnh IPFS theo owner/hạng hiện tại. Quy tắc tại BR §9 thay TBD VIP cũ; không transfer/burn UI, không VIP NFT hoặc tier state riêng. Đọc lại sau payment thành công để phản ánh NFT/hạng mới; ảnh/metadata lỗi báo riêng, không chặn rate/payment. ABI/mapping còn 6.6.

1. Mở link/QR; Checkout đọc trực tiếp invoice từ blockchain, kiểm tra tồn tại/Unpaid, hiển thị Order ID, Merchant, tiền/trạng thái (BPG-16 AC01–02). Dữ liệu tài liệu trước trả tiền chỉ gồm thông tin công khai được EPIC-04 cho phép.
2. Kết nối đúng mạng/gateway/token từ manifest của invoice; đọc balance/allowance/NFT count/tier/BPS và quote on-chain. Rate theo D03 không cộng dồn, không tự chọn mức cao nhất. Hiển thị MyUSD hai chữ số, raw theo D01; final Round Half Up và discount = gốc − thực trả, VND theo R snapshot. Không tái tính historical bằng NFT/quote/R hiện tại.
3. Allowance thiếu thì ký approve MyUSD đúng số phải trả hiện tại cho Gateway invoice, đủ thì bỏ qua. Lưu hash/tham chiếu khi có, chờ kết quả và đọc lại allowance/quote trước pay; flow tương thích ABI/token bàn giao. Approve success không Paid; chưa đủ allowance không tiếp tục pay (BPG-16 P1 chưa bị thay).
4. Customer xác nhận quote hiển thị rồi ký payInvoice kèm expectedPaidRaw theo ABI bàn giao. Gateway tính lại quote lúc thực thi; mismatch revert: UI đọc lại, hiển thị giá và yêu cầu xác nhận trước giao dịch mới, kể cả allowance vẫn đủ. Gateway kiểm invoice Unpaid/balance/allowance, thu đúng tiền và mint một NFT khi actualPaidRaw >10000. Payment/mint cùng tx nguyên tử: mint lỗi rollback tiền/trạng thái/Event/NFT mới; không Paid hoặc handoff Receipt. Approve đã xác nhận là tx riêng, không bị coi là payment thành công (BPG-3/12/13/16/18 D06).
5. UI theo dõi tx; listener xác minh receipt/InvoicePaid đúng deployment và invoiceId, giao dịch thành công trước khi ứng dụng xác nhận Paid (BPG-17 AC02–03). API trả dữ liệu on-chain để đồng bộ UI. Nếu đã Withdrawn khi đọc lại thì hiển thị trạng thái hiện hành, không ép quay lại Paid.
6. Sau xác minh mới chuyển payment historical cho Receipt, không chờ IPFS xác nhận Paid. Direct read + Payment API verify là Accepted; tạm lệch báo đồng bộ, đọc lại cùng identity/mốc block khi có, DB/cache không ghi đè chain (BPG-16/17 P2-P5). Lưu hash/attempt pay backend khi có, không tin amount/status client tự gán.

```mermaid
sequenceDiagram
  actor C as Customer
  participant UI as Checkout - EPIC-03
  participant W as MetaMask
  participant P as Sepolia PaymentGateway
  participant T as MyUSD / NFT - EPIC-02
  participant V as Web3.py API / Listener
  participant D as Receipt / Documents - EPIC-04
  participant I as IPFS
  participant DB as PostgreSQL - EPIC-04 mapping
  participant P3 as PostgreSQL - EPIC-03 progress
  C->>UI: Mo link / QR invoice
  UI->>P: Doc invoice truc tiep qua RPC
  P-->>UI: Invoice / trang thai
  C->>W: Ket noi vi
  UI->>P: Doc gia theo Customer
  UI->>T: Doc balance / allowance / NFT
  P-->>UI: Gia goc / discount / so phai tra
  alt Allowance chua du
    UI->>W: Yeu cau ky approve PaymentGateway
    W->>T: Gui approve
    T-->>UI: Ket qua qua receipt / doc lai allowance
  end
  UI->>P: Doc lai quote va allowance truoc pay
  UI-->>C: Hien thi quote de xac nhan
  UI->>W: Yeu cau ky payInvoice
  alt Tu choi ky
    W-->>UI: Tu choi - khong xac nhan Paid
  else Gui giao dich
    W->>P: payInvoice voi expectedPaidRaw - ABI TBD
    W-->>UI: Tx hash / Pending
    alt Quote mismatch
      P-->>V: Receipt that bai - quote mismatch
      V-->>UI: Khong Paid / khong handoff
      UI->>P: Doc lai quote va trang thai
      UI-->>C: Hien thi gia moi / yeu cau xac nhan lai
      Note over C,W: Khong tu ky hoac resend
    else Mint loi hoac revert khac
      P-->>V: Receipt that bai
      V-->>UI: Loi - khong xac nhan Paid
      Note over P,T: Mint loi rollback token / state / event / NFT moi
    else Thanh cong
      P->>T: Thu dung MyUSD / NFT theo quy tac
      P-->>V: Receipt / InvoicePaid qua RPC
      V->>V: Xac minh contract / invoiceId / thanh cong
      V->>P: Doc du lieu on-chain can bo sung
      V-->>UI: Payment da xac minh / trang thai chain
      V->>D: Payment da xac minh - giao thuc TBD
      D->>D: Giu mot Receipt chinh thuc / ma hoa PDF
      D->>I: Upload PDF da ma hoa
      alt Upload thanh cong
        I-->>D: Receipt CID
        D->>DB: Luu canonical Receipt / CID mapping ben
        DB-->>D: Ket qua luu ben
        D-->>V: Receipt ID + invoice reference + CID
        V->>V: Kiem khop identity
        V->>P3: Luu handoff hoan tat
        D-->>UI: Tham chieu tai lieu theo quyen
      else IPFS loi
        I-->>D: Loi upload
        D-->>UI: Chua co Receipt / loi tai lieu
        Note over UI,D: Ket qua payment khong bi dao nguoc
      end
    end
  end
```

Sơ đồ là tương tác logic, ẩn lớp RPC để dễ đọc; push/poll, ABI, transport listener→Receipt và điều phối phản hồi về UI đều TBD, không khẳng định có subscription trực tiếp từ contract tới backend. Nhánh thành công không mô tả chi tiết thứ tự nội bộ discount/transfer/mint chưa được EPIC-01/02 bàn giao. Nếu approve thất bại, không tiếp tục pay theo allowance chưa đủ (BPG-12).

## 4. Merchant — Withdraw

Merchant xem invoice của mình; UI đọc chain và chỉ cho rút nếu Merchant sở hữu, Paid, chưa rút. Merchant ký withdrawFunds; khi thành công đọc lại Withdrawn và số còn rút 0, Merchant nhận toàn bộ MyUSD thực thu một lần (EPIC-01 BR05; BPG-4/15). Thiếu Receipt hoặc IPFS lỗi không chặn withdraw (EPIC-04 output B). UI không thay quyền contract; sai ví/quyền phải báo rõ.

```mermaid
sequenceDiagram
  actor M as Merchant
  participant UI as Dashboard - EPIC-03
  participant W as MetaMask
  participant P as PaymentGateway - EPIC-01
  participant D as Documents - EPIC-04
  M->>UI: Nhap Order ID / items / quantity / price
  UI->>UI: Tinh tong va kiem tra khop invoice
  UI->>W: Ky createInvoice theo ABI TBD
  W->>P: Gui createInvoice qua RPC
  UI->>P: Xac minh giao dich / doc lai invoice
  P-->>UI: invoiceId / Merchant / tien / Unpaid
  UI-->>M: Link hoac QR dung Checkout
  UI->>D: Digital Invoice / invoiceId / Merchant
  Note over UI,D: Upload sau create xac minh, Merchant SIWE dung quyen
  Note over M,P: Customer thanh toan thanh cong theo luong tren
  M->>UI: Yeu cau rut
  UI->>P: Doc trang thai / Merchant so huu
  P-->>UI: Paid / dieu kien rut
  UI->>W: Ky withdrawFunds
  W->>P: Gui withdrawFunds qua RPC
  P-->>UI: Ket qua giao dich / doc lai Withdrawn, con rut 0
  UI-->>M: Ket qua / hash / explorer
```

Sơ đồ Merchant mô tả happy path; các nhánh từ chối, revert, RPC lỗi tuân §6. Kết quả create/withdraw được xác minh bằng receipt và dữ liệu chain, không bắt buộc Event tên mới (BPG-2/4; BPG-18).

## 5. Payment Verification, Receipt và IPFS

- **Confirmed — EPIC-03:** đọc receipt/log, kiểm đúng contract/invoiceId và giao dịch thành công; dữ liệu thiếu trong Event đọc từ on-chain; cung cấp invoiceId, Merchant, Customer thực trả, giá gốc, discount, thực trả, hash (BPG-17; EPIC-01/03 output B).
- **Confirmed — EPIC-04:** tạo một Receipt PDF chính thức từ dữ liệu đã xác minh, mã hóa trước IPFS, lưu mapping CID đúng invoice; xử lý Event lặp không tạo bản sao; lỗi tài liệu không đổi Paid/Withdrawn (BPG-20).
- **Accepted BPG-33/34:** PostgreSQL tiến độ; canonical Receipt theo invoice identity, Event key riêng, unique/not-null/atomic hoặc khóa bảo vệ đua. EPIC-04 ACK sau PDF/encryption/upload/mapping bền; EPIC-03 kiểm Receipt ID + invoice reference + CID rồi lưu hoàn tất. Mất ACK/restart: EPIC-03 điều phối lookup/retry cùng identity, nhận canonical result cũ. Không hứa PDF/upload vật lý exactly-once; schema/locking/lease/retry/timeout Q-06 TBD.
- **Accepted BPG-21/22/35:** SIWE challenge/verify, backend consume nonce chống đua/replay và kiểm từng resource trước giải mã. Customer history theo ví thực trả; Invoice riêng tư/Receipt đã có cho Merchant owner hoặc Customer thực trả; Profile riêng tư chỉ Merchant owner. Đổi ví/logout/hết phiên không kế thừa phiên cũ. Auth signature khác approve/pay. Ma trận và AES key ổn định/sao lưu/nonce mới ở [Integration §10](integration-contracts.md#10-siwe-quyền-theo-resource-và-mã-hóa); TTL/library/envelope vẫn TBD.

```mermaid
sequenceDiagram
  participant R as Recovery - EPIC-03
  participant D as Documents - EPIC-04
  participant DB as PostgreSQL - canonical Receipt
  R->>D: Payment verified / invoice identity
  D->>DB: Lookup / bao ve canonical identity khi dua
  alt Canonical completion da co
    DB-->>D: Receipt ID / invoice reference / CID
  else Chua hoan tat
    D->>D: Tao PDF / AES-256-GCM / upload IPFS
    D->>DB: Luu CID va canonical mapping ben
    DB-->>D: Luu thanh cong
  end
  D--xR: Response bi mat
  Note over R,D: Paid khong doi, khong yeu cau pay lai
  R->>D: Lookup / retry cung invoice identity
  D->>DB: Doc canonical result
  DB-->>D: Receipt ID / invoice reference / CID
  D-->>R: Canonical completion cu
  R->>R: Kiem khop va luu tien do hoan tat
```

Recovery diagram giả thiết response mất sau durable completion; nếu chưa hoàn tất thì tiếp tục theo tiến độ, không báo ACK giả. Lease/retry/timeout/cleanup TBD; không thêm checkpoint/backfill nâng cao. Retry handoff khác tự gửi lại giao dịch on-chain.

## 6. Transaction Status và Exception Handling

| Tình huống | Hành vi có căn cứ / giới hạn |
|---|---|
| Chưa ký hoặc bị từ chối | Báo từ chối; hash chỉ khi có; không tự Paid (BPG-16 AC03–04, BPG-18 AC03) |
| Sai mạng | Báo lỗi rõ, không xác nhận Paid; hướng dẫn/switch-network cụ thể TBD (BPG-16 AC04) |
| Pending approve/create/pay/withdraw | Hiển thị giao dịch Pending tách invoice status; Pending không Paid (BPG-18 AC01) |
| Approve thành công | Đọc lại allowance, tiếp tục pay khi đáp ứng; invoice chưa thành Paid từ approve (BPG-12/16) |
| Quote mismatch | Xác định attempt đã revert, đọc lại đúng contract/quote/allowance, hiển thị và yêu cầu xác nhận trước giao dịch mới; không tự đổi expectedPaidRaw/gửi lại dù allowance đủ (BPG-16/18 D06.4) |
| Mint đủ điều kiện thất bại | Toàn payment tx revert, không thu MyUSD/ghi Paid/InvoicePaid/NFT mới hoặc handoff Receipt từ attempt; approve trước đó là tx riêng. Đọc lại trạng thái trước retry, không ghi đè payment hợp lệ khác; code/selector lỗi còn 6.6 (BPG-3/12/13/17/18 D06.5) |
| NFT image/metadata IPFS lỗi | Báo lỗi hiển thị NFT riêng; tier/rate/quote/payment dựa on-chain, không hạ VIP hoặc bắt pay lại (BPG-7/16 D05) |
| Thiếu MyUSD/allowance hoặc gas, revert | Không ghi nhận Paid từ giao dịch lỗi; hiển thị nguyên nhân dễ hiểu; MyUSD dùng trả invoice, ETH dùng gas (BPG-12/16/18; EPIC-01 BR04) |
| Invoice không tồn tại/đã Paid hoặc Withdrawn | Không cho thanh toán; đọc lại trạng thái; không thanh toán lặp (BPG-16 AC02; EPIC-01 BR03) |
| Sai ví rút hoặc chưa Paid/đã rút | Báo quyền/điều kiện không hợp lệ; contract không cho rút trái BR05 (BPG-15 AC04; BPG-4) |
| RPC lỗi, receipt chưa đọc được | Thông báo RPC, chưa đủ căn cứ xác nhận kết quả; không suy diễn thành Paid hoặc on-chain failed (BPG-17 AC03; BPG-18 AC03) |
| Receipt failed hoặc Event không đúng contract/invoice | Không công nhận payment đó, không kích hoạt Receipt; trạng thái invoice đọc lại chain, không dùng tx lỗi ghi đè payment hợp lệ khác (BPG-17 AC02–03) |
| Event lặp | Không tạo hành động/canonical Receipt trùng; identity/DB/ACK Accepted §5; schema/locking chi tiết Q-06 TBD (BPG-17 AC04; BPG-20) |
| IPFS upload/retrieve lỗi, thiếu CID/file | Báo đúng loại lỗi tài liệu; không đảo payment hoặc yêu cầu trả lại. EPIC-03 điều phối cùng identity, EPIC-04 xử lý tài liệu; timeout/retry chi tiết TBD (BPG-20/21/34) |
| Truy cập tài liệu không hợp lệ | Auth 401/quyền 403; 404 khi xác định không tồn tại sau kiểm truy cập phù hợp; kiểm từng resource trước giải mã, Profile private chỉ owner (BPG-22/35) |
| Refresh bốn thao tác | Đọc đúng identity/hash/tham chiếu backend, browser chỉ cache; không tự ký/gửi create/approve/pay/withdraw. Pending/Unknown khóa gửi lại tương ứng; Paid/Withdrawn khóa hành động đã hoàn tất (BPG-18/36) |
| Mất hash trước lưu hoặc create chưa biết ID | Tra nguồn khả dụng theo ABI/lookup/index, không đoán counter cuối hoặc hứa chắc phục hồi; không tự resend. Q-07 còn TBD |
| Checkout/API tạm lệch | Báo đồng bộ và đọc lại cùng identity/mốc block khi có; attempt lỗi không ghi đè Paid từ payment hợp lệ khác |
| HTTP/browser network | 503 phụ thuộc tạm lỗi, 504 upstream timeout; browser mất mạng không có response. 200 không Paid/ACK; Receipt chưa tạo khác không tồn tại/thiếu CID/IPFS lỗi; wire chi tiết theo Integration §11 |

Không bổ sung lifecycle tx dropped/replaced nâng cao, ngưỡng confirmations cố định hoặc Receipt status chi tiết. Chưa có error code/HTTP status được duyệt; bảng là hành vi nguồn, không phải enum wire mới.

## 7. Validation

PASS về nội dung thiết kế: create/link/withdraw ↔ BPG-15 AC01–04; checkout/wallet/payment ↔ BPG-16 AC01–04; verification/idempotency ↔ BPG-17 AC01–04; trạng thái/lỗi/refresh ↔ BPG-18 AC01–04. Receipt/CID/quyền giữ owner EPIC-04 và money/NFT giữ owner EPIC-01/02, nhất quán ba file còn lại.

Readiness còn chặn bởi ABI/wire/historical/schema và chi tiết auth/recovery ở [Q-register](integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận); Q-05/09 đã chốt nguyên tắc/phạm vi, không còn câu hỏi chọn API-only hoặc cấp quyền private Profile cho Customer. Chưa chạy demo/test contract/API hay kiểm chứng thứ tự nội bộ contract; sơ đồ không là bằng chứng implementation/AC đạt.
