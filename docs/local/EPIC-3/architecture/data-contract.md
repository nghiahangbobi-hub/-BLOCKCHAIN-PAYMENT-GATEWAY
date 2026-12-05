# BPG-33 — Đặc tả dữ liệu index, attempt và tiến độ handoff

| Thuộc tính | Giá trị |
|---|---|
| Document ID / loại | P3-DATA / Application data contract EPIC-03 |
| Phiên bản / trạng thái / ngày | 0.2 / Draft — D01 money Accepted, schema và cơ chế thực thi Proposed / 2026-12-04 |
| Owner | EPIC-03; phối hợp EPIC-01/02 về dữ liệu chain, EPIC-04 về canonical Receipt; cá nhân bàn giao TBD |
| Upstream | [Integration Contracts](integration-contracts.md) v0.4; [Business Rules](../business-rules.md) v0.4; [Implementation Plan](../implementation-plan.md) §15, baseline D01–D07 |
| Change log | 0.1: đặc tả logic và phương án PostgreSQL cho BPG-33; chưa tạo schema/migration hoặc chạy DB |

## 1. Căn cứ, phạm vi và trạng thái quyết định

0.2 đọc lại Jira sau baseline 04/12: nguồn/comment tại [Business Rules §9](../business-rules.md#9-baseline-d01d07-hiện-hành--04122026), contract mới tại [Integration §12](integration-contracts.md#12-contract-bổ-sung-d01d07-cho-epic-03). D01 đã chốt 2 decimals/100 raw/MyUSD, API decimal string, PostgreSQL NUMERIC scale 2; raw money contract uint256. Precision tổng DB và schema/nullability chi tiết vẫn TBD. D06 không handoff khi mint làm payment revert; historical không tái tính theo tier/tokenURI hiện tại. Không thêm tier state/VIP NFT table riêng.

Bảng sau là **audit bản 0.1 trước baseline mới**; không dùng metadata/comment count cũ thay lần đọc tại BR §9. Khi đó đã đọc trực tiếp hết comment qua Atlassian, mỗi ticket một trang `isLast=true`:

| Nguồn / metadata lúc đọc (+07) | BR/AC hoặc đoạn làm căn cứ |
|---|---|
| [BPG-33](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-33), parent BPG-17, To Do, updated 2026-12-01T00:00; 0 comment | “Đầu ra cần có”: PostgreSQL index/Merchant/payment/Event/attempt/progress; identity; canonical Receipt; schema/locking còn TBD |
| [BPG-17](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-17), updated 2026-12-01T00:01; 2 comment | AC01–04 và P2-P5: chỉ xác minh payment hợp lệ, chống trùng; EPIC-03 giữ tiến độ và điều phối recovery |
| [BPG-15](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-15), updated 2026-11-30T23:59; 2 comment | AC01/03; P2-P5: draft trước ký, list invoice qua app, create hash/identity và đối soát chain |
| [BPG-20](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-20), updated 2026-12-01T00:01; 1 comment | AC01–04: historical payment, một canonical Receipt/invoice, PDF/encryption/upload/CID mapping bền |
| [BPG-34](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-34), parent BPG-20, To Do, updated 2026-12-01T00:00; 0 comment | Handoff/lookup/recovery cùng identity; kiểm Receipt ID/reference/CID sau completion; không physical exactly-once |
| [BPG-36](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-36), parent BPG-18, To Do, updated 2026-12-01T00:00; 0 comment | Draft trước ký, hash/attempt bền; refresh chỉ đọc, không tự gửi create/approve/pay/withdraw |

**Accepted:** PostgreSQL và ownership; invoice key = chain/gateway/invoice ID gốc; Event key = chain/tx hash/log index, kiểm log address; tx hash scoped theo chain; một canonical Receipt/invoice identity, unique/not-null và nguyên tử/khóa bảo vệ đua. Blockchain quyết định payment, DB không tự xác nhận Paid. Chi tiết nguồn/quyền/HTTP/handoff giữ canonical tại [Integration §8–11](integration-contracts.md#8-identity-adapter-và-nguồn-field).

**Proposed:** tên entity/field/bảng, kiểu lưu ngoài NUMERIC scale 2 cho tiền MyUSD đã D01 chốt, quan hệ/index và thuật toán transaction/lease. Đây **chưa là schema được duyệt**. **TBD:** ABI/ID encoding/field mapping, R, precision tổng DB/required/null, schema/API version. Units/decimal string/tier đã có nguồn, không còn TBD. Accepted/In Progress không có nghĩa Implemented/Verified.

Không triển khai PostgreSQL, migration, API, listener hoặc code ở lượt này. Không chọn DB version/hosting; Supabase mới là đề xuất hội thoại, không phải quyết định dự án. Không mở search/filter/pagination UI, full transaction history, backfill/reorg nâng cao, số confirmations/retry cố định. Redis N/A vì PostgreSQL là kho đã chọn; không đề xuất broker/queue mới.

## 2. Entities, cardinality và quyền sở hữu

Các tên là **logical entity / tên bảng Proposed**, không phải bảng đang tồn tại. Không tạo bảng Merchant/tài khoản hoặc cơ chế duyệt Merchant ngoài yêu cầu; địa chỉ Merchant lấy từ bằng chứng ví/chain phù hợp, không tin client tự nhận vai trò.

| ID / tên Proposed | Một bản ghi đại diện cho / identity | Quan hệ, nguồn và writer/reader |
|---|---|---|
| ENT-01 `draft_snapshot` | Một phiên bản snapshot trước create; khóa nội bộ `(draft_id, revision)` | EPIC-03 ghi từ draft người dùng có quyền; chỉ là dữ liệu app, chưa có invoice ID. Chỉnh sửa draft tạo bản snapshot mới, không sửa snapshot attempt cũ đang tham chiếu. Liên quan BPG-15/36; chưa đặc tả toàn bộ Draft API |
| ENT-02 `invoice_index` | Một invoice **đã xác minh tạo qua app**, khóa invoice identity | EPIC-03 ghi sau create lookup chính thức. Một invoice gắn Merchant on-chain, có thể liên kết snapshot và nhiều attempts; index không bao phủ mọi invoice ngoài app |
| ENT-03 `operation_attempt` | Một lần thao tác create/approve/pay/withdraw, khóa nội bộ `attempt_id` | Nhiều attempt có thể tham chiếu cùng invoice. Create lúc đầu chưa có invoice ID; tx hash chưa phát sinh được null. EPIC-03 ghi, phục vụ readTransactionStatus/refresh, không phải payment đã thành công |
| ENT-04 `payment_event` | Một log quan sát được từ chain, khóa `(chain_id, tx_hash, log_index)` | EPIC-03 listener/verifier ghi, kiểm emitter/gateway/receipt/invoice. Quan sát log không đồng nghĩa xác minh; bản ghi tồn tại không đồng nghĩa đã handoff |
| ENT-05 `verified_payment` | Payment hợp lệ của invoice identity đã xác minh | EPIC-03 giữ nguồn historical; tham chiếu Event/evidence và invoice. Đề xuất tối đa một payment hợp lệ cho invoice theo vòng đời không trả lặp; không giả định một tx chỉ chứa một invoice/log |
| ENT-06 `receipt_handoff` | Tiến độ bàn giao payment của một invoice identity | EPIC-03 điều phối và ghi ACK đã kiểm khớp; một logical progress record/invoice, nhiều lần lookup/retry không tạo invoice mới |
| Boundary `canonical_receipt` | Một Receipt chính thức/invoice identity | **EPIC-04 sở hữu**, không định nghĩa bảng/migration của họ ở đây. ENT-06 chỉ giữ tham chiếu completion; EPIC-04 bảo vệ uniqueness/CID mapping bền theo BPG-20/34 |

Cardinality Proposed: snapshot 1 → N create attempts; invoice 1 → N operation attempts/Event observations; invoice 0..1 verified payment → 0..1 handoff. Draft/snapshot có thể tồn tại khi chưa có invoice; không điền invoice ID giả để đáp ứng FK. Profile/CID/crypto key/session SIWE không chuyển sang bảng EPIC-03.

## 3. Từ điển field — D01 money Accepted, schema chi tiết Proposed

`NN` là đề xuất NOT NULL cho **bản ghi ở giai đoạn tương ứng**, `NULL` là chưa phát sinh/không có dữ liệu hợp lệ; không dùng zero/chuỗi rỗng làm placeholder cho hash/ID/thời gian. Không có default amount/status Paid/hash/R. D01 chốt API MyUSD decimal string; các kiểu DB còn lại không tự định nghĩa JSON wire.

### 3.1. Kiểu dùng chung và context

| Field logic | Nguồn / ý nghĩa | Kiểu PostgreSQL Proposed; nullability / phần TBD |
|---|---|---|
| `attempt_id`, `draft_id` và local references | App tạo để phân biệt thực thể trước khi có ID chain | UUID, NN cho local PK; không là invoiceId contract, không ép client/API dùng UUID |
| `chain_id` | Cấu hình đã đối chiếu RPC | NUMERIC scale 0, NN cho context đã xác định; precision theo giới hạn cấu hình còn TBD, không ép BIGINT |
| `gateway_address`, `merchant_address`, `customer_address` | Cấu hình tin cậy/receipt/contract, không do client tự cấp quyền | BYTEA với độ dài địa chỉ EVM 20 byte, Proposed; dạng hiển thị giữ chuẩn blockchain. Merchant NN ở invoice verified; Customer NULL trước payment, NN ở payment verified |
| `invoice_id_original`, `invoice_id_key` | ID gốc qua ABI/lookup; key phục vụ equality | Representation gốc **TBD theo ABI**; key TEXT Proposed với encoding chuẩn/reversible có version TBD. Không cast mù số/string, không đoán uint256 hoặc hash mất thông tin |
| `tx_hash`, `block_hash` | Metadata chain đã đối chiếu | BYTEA 32 byte Proposed; tx hash NULL trước broadcast, NN ở Event/verified payment. Hash identity luôn scoped theo chain; wire hex format không chốt lại ở đây |
| `block_number`, `log_index` | Metadata receipt/log | NUMERIC scale 0 không âm, Proposed; precision TBD; NN cho evidence đã xác minh, chưa biết không dùng 0 giả |
| `submitted_at`, `observed_at`, `verified_at`, `updated_at` | Thời điểm app ghi nhận/quan sát/xác minh | TIMESTAMPTZ Proposed; API ISO 8601 UTC theo nguồn. submitted khác confirmation time; required tùy thực thể, không giả thời gian ký nếu chưa quan sát |
| `created_confirmed_at`, `paid_confirmed_at`, `withdrawn_confirmed_at` | Timestamp block của đúng nghiệp vụ | TIMESTAMPTZ Proposed; NULL khi chưa phát sinh/chưa có evidence. Không lấy timestamp block reader mới nhất làm ngày tạo/pay/withdraw |
| `evidence_block_*`, `artifact_reference` | Bằng chứng chain và ABI/adapter/deployment đã dùng | NN cho dữ liệu được đánh dấu verified; format/reference/version artifact thật TBD. Không lấy version tài liệu làm ABI version |

Invoice key có ba phần NN khi invoice đã xác minh; kiểu/encoding chưa chốt thì composite unique/FK chưa đủ điều kiện viết migration. `gateway_id` là alias cấu hình, không thay chain/address trong canonical identity. Mapping chữ hoa/thường địa chỉ phải đồng nhất khi lưu binary; ID/Order ID không được tự strip/case-fold.

### 3.2. Fields theo entity

| Entity / fields Proposed | Nguồn, kiểu lưu đề xuất và required/null | Invariant / giới hạn |
|---|---|---|
| Snapshot: `draft_id`, `revision`, `order_id`, `items`, `declared_amount_myusd`, `calculated_total_myusd`, `captured_at` | App draft; Order ID TEXT không thêm charset; revision nội bộ; items JSONB Proposed. Tiền NUMERIC scale 2 **Accepted D01**, P/tên field/NN Proposed/TBD; API tiền decimal string | Input tối đa hai chữ số, >0, tổng khớp; reject quá precision trước ghi DB, không âm thầm round. Quantity/type/sign/precision và item schema vẫn TBD; snapshot không chứng minh sẵn sàng ký |
| Snapshot/invoice: `r_snapshot`, `r_context_reference` | R cấu hình snapshot lúc tạo invoice; NUMERIC(P,S) Proposed, P/S và reference TBD | R cụ thể/mốc capture-commit còn TBD. Không default 1:1 hoặc lấy R mới để lấp historical R thiếu; thiếu thì chưa thể phục vụ VND historical đúng |
| Invoice: key, `merchant_address`, `order_id`, `original_amount_raw`, `snapshot_ref`, `create_tx_hash`, `created_confirmed_at`, `observed_invoice_status`, `evidence_block_*` | Evidence chain/manifest; raw money contract uint256 D01. Nếu lưu cột raw riêng: NUMERIC(P,0) Proposed, precision đủ uint256 cần review; tiền MyUSD scale 2 Accepted. Canonical fields NN khi verified Proposed | Không suy Paid từ index; R/items không đổi theo form mới. Field raw không biến units hoặc scale tiền MyUSD thành TBD |
| Attempt: `attempt_id`, context chain/gateway, `operation_kind`, `snapshot_ref`, `invoice_ref`, `tx_hash`, `submitted_at`, `last_tx_status`, `last_error_category` | App + metadata đã kiểm chứng; kind create/approve/pay/withdraw Proposed biểu diễn TEXT; snapshot_ref cần cho create; invoice_ref NULL trước create lookup, cần cho thao tác invoice đã biết; hash/time/status nullable trước phát sinh | Mất hash không coi là Failed/Paid; status tx không ghi đè invoice observation. Error chỉ thông tin an toàn, không raw provider URL/token. Unknown là kết quả chưa rõ của lần đọc UI, không ép thành trạng thái tx Failed |
| Event: key, `emitter_address`, `block_number/hash`, `candidate_invoice_ref`, `verified_at`, `verification_error` | Log/receipt; emitter và metadata NN; candidate_invoice_ref NULL nếu chưa decode/xác minh; verified_at NULL tới khi đủ evidence; decoded payload whitelist JSONB Proposed, schema TBD | Đúng chain/receipt success/emitter/invoice mới chuyển thành payment verified. Lưu Event key không có nghĩa đã tạo Receipt; log từ contract không hợp lệ không được kích handoff |
| Payment: invoice key, `source_event_ref`, `merchant_address`, `customer_address`, `token_reference`, `original_amount`, `discount_amount`, `actual_paid`, `tx_hash`, `paid_confirmed_at`, `evidence_block_*`, `verified_at` | Historical verified receipt/Event/Payment Snapshot theo 6.6; tiền MyUSD NUMERIC scale 2/API decimal string, chuyển 100 raw/MyUSD; raw money uint256, cột raw riêng Proposed | Đủ field verified mới handoff; mint revert không verified payment/Receipt. Không tái tính history theo count/tier/tokenURI/quote/R mới. Field mapping/required/null chưa có không điền giả |
| Handoff: invoice key, `verified_payment_ref`, `requested_at`, `last_attempt_at`, `last_error_category`, `receipt_id_ref`, `ack_invoice_ref`, `receipt_cid_ref`, `completion_verified_at` | EPIC-03 ghi intent/progress; completion tuple từ EPIC-04. Payment ref NN khi tạo intent; completion fields NULL trước ACK hợp lệ. Receipt ID/CID/reference lưu TEXT hoặc cấu trúc theo wire sau bàn giao, chưa chốt type thật | Chỉ complete khi toàn bộ tuple khớp invoice identity và EPIC-04 xác nhận mapping bền; 200/“đã nhận” không đủ. Receipt CID ở đây là tham chiếu, không canonical mapping do EPIC-03 sở hữu |

`original_amount/discount_amount/actual_paid` là ý nghĩa field, không endpoint/schema wire đầy đủ. Không lưu raw/MyUSD như hai nguồn tính độc lập; exact conversion 100 raw/MyUSD đã chốt, mapping/source/version theo 6.6 còn thiếu. D03–D05 đọc tier từ Collection count, metadata động; không phát sinh bảng tier/điểm/VIP NFT riêng hoặc dùng tier hiện tại sửa historical payment.

## 4. Khóa, chỉ mục và truy vấn — Proposed trừ invariant đã Accepted

| Nhu cầu / nguồn | Constraint/index đề xuất | Cách đọc và giới hạn |
|---|---|---|
| Không nhầm invoice giữa gateway, BPG-33 | UNIQUE NN `(chain_id, gateway_address, invoice_id_key)` ở invoice index; unique invoice key ở verified payment và logical handoff progress | Mapping ID key phải được bàn giao trước migration. Không dùng riêng invoice_id hoặc mã hiển thị để join |
| Không xử lý Event thành hai identity, BPG-17/33 | UNIQUE NN `(chain_id, tx_hash, log_index)` ở Event, đối chiếu emitter và immutable evidence khi conflict | Duplicate cùng evidence tiếp tục theo tiến độ; conflict payload/identity không tự overwrite hoặc chọn “bản mới nhất” |
| Canonical Receipt, BPG-20 AC04 | **Accepted invariant:** một canonical Receipt với invoice identity NN/unique và nguyên tử/khóa, EPIC-04 thực thi | Không giả rằng unique handoff phía EPIC-03 tự bảo đảm unique Receipt phía EPIC-04; không viết DDL của Epic khác |
| Merchant list MVP, BPG-15/33 | B-tree Proposed `(merchant_address, chain_id, gateway_address)` ở invoice index; index FK snapshot/create attempt | Filter phía backend bằng Merchant đã xác thực; chỉ invoice qua app. Sort order/API list shape TBD; không thêm search/filter/pagination UI |
| Refresh theo hash, BPG-36 | Index không unique `(chain_id, tx_hash)` trên attempts; PK attempt trước có hash | Không giả một tx chỉ có một log/invoice/attempt. Truy vấn phải kiểm quan hệ với resource, không cho đọc attempt của ví khác chỉ vì biết ID |
| Phục hồi handoff, BPG-34 | Index Proposed cho progress chưa có completion, join payment/evidence | Query phục hồi không gửi lại create/approve/pay/withdraw. Tần suất scan/lease/timeout/retry vẫn TBD |

Không tạo UNIQUE Order ID toàn hệ thống hoặc trên mọi draft/attempt: Order ID unique theo Merchant khi tạo invoice là invariant contract; scope chain/gateway chi tiết theo interface EPIC-01. Nhiều draft/attempt có thể mang cùng Order ID, không chứng minh hay tự cho phép tạo trùng on-chain.

## 5. Mapping thao tác dịch vụ → dữ liệu

Tên thao tác lấy từ Integration Contracts, **không phải operationId/path HTTP đã duyệt**. API/schema/version chưa có nên đối chiếu wire-level còn BLOCKED; không tự thiết kế endpoint trong file này.

| Thao tác | Đọc / ghi Proposed | Source of truth và missing/error |
|---|---|---|
| Capture draft trước create | Ghi snapshot mới và liên kết create attempt trong transaction trước yêu cầu ký | App giữ draft; snapshot chưa có ID chain. Ghi DB lỗi thì chưa có bảo đảm lưu bền; không giả đã lưu hoặc tạo ID chain |
| Theo dõi create | Bổ sung hash khi nhận; xác minh receipt/lookup rồi ghi invoice index + liên kết attempt trong một transaction | EPIC-01 cho đúng invoice ID; không đoán counter cuối. Create chưa lookup được tiếp tục chưa rõ, không resend |
| readInvoice / Merchant list | Index tìm identity; đọc chain và ghi observation có block context khi xác minh | Chain quyết định trạng thái. Không tìm thấy trong index không đồng nghĩa invoice không tồn tại trên chain; list chỉ cam kết invoice qua app |
| readTransactionStatus | Attempt + hash/evidence theo đúng context | Không có hash/evidence thì báo chưa rõ theo interface, không trả Failed hoặc 404 invoice chỉ vì DB chưa có record |
| Nhận InvoicePaid / readPayment | Event candidate → verified payment + handoff intent nếu đủ evidence | Receipt success/đúng gateway/invoice; historical field thiếu thì chưa được handoff đầy đủ. RPC lỗi không suy thành không tồn tại |
| Handoff / lookup result | Đọc verified payment; ghi progress và completion tuple đã kiểm khớp | EPIC-04 là authority cho canonical Receipt/CID; auth/quyền/error wire xem Integration §9–11 |

DraftSnapshot/InvoiceSnapshot trong code hiện tại chỉ là kiểu Python nội bộ. DraftSnapshot chưa có Merchant/gateway/R/persistence; InvoiceSnapshot chứa **observed block time**, không phải các ngày xác nhận nghiệp vụ. Không serialize trực tiếp hai object này thành schema DB/API đã Accepted hoặc coi observation Paid là payment đã verified.

## 6. Transaction, concurrency và partial failure — phương án Proposed

Phương án review: transaction ngắn, unique constraint + row-level lock/conditional update; network/IPFS chạy ngoài transaction DB dài. Chưa quyết định isolation level, lock statement, lease duration, retry/backoff, worker count hoặc queue. Có thể review optimistic version/fencing thay row-lock; lựa chọn cuối TBD với EPIC-03/04, không tự coi phương án này Accepted.

1. **Trước create:** snapshot bất biến và attempt liên kết được commit trước yêu cầu wallet ký. Sửa draft sinh snapshot khác; attempt đã gửi tiếp tục dùng snapshot ban đầu. R capture/commit cụ thể cần chốt, không tự chọn trước ký hay tại confirmation. Nếu hash broadcast chưa kịp lưu thì không thể hứa chắc recovery.
2. **Nhận Event:** insert/upsert theo Event key, kiểm evidence không mâu thuẫn. Nếu đã có row, đọc trạng thái xử lý; **không early-return chỉ vì row tồn tại**. Failed/pending/sai emitter không tạo payment/handoff. Candidate row không có nghĩa Paid hoặc đã xử lý xong.
3. **Verify:** sau receipt/log/field checks, transaction ghi verified payment và handoff intent theo invoice key. Crash trước commit thì chưa coi durable; crash sau commit thì intent còn để recovery. Không đánh dấu handoff complete trong transaction này.
4. **Claim công việc:** worker lấy quyền xử lý progress bằng lock ngắn rồi lưu claim token/version trước gọi EPIC-04. Các field claim/lease/token và guard so sánh version đều Proposed; cần chốt để worker cũ không ghi đè worker mới. Không giữ transaction/row lock mở trong suốt upload IPFS.
5. **EPIC-04 boundary:** request/lookup cùng invoice identity. EPIC-04 bảo vệ canonical record, tạo/mã hóa/upload/mapping bền rồi trả completion. EPIC-03 không thay auth/crypto/CID schema hoặc kết luận canonical chỉ từ state RAM của mình.
6. **ACK:** kiểm Receipt ID + toàn bộ invoice reference + CID, rồi conditional update trong transaction ngắn để ghi completion. Tuple khác identity bị từ chối, không complete. Completion cũ hợp lệ không bị attempt lỗi hoặc response trễ ghi đè. Wire nội bộ/auth/version và xác minh durable completion cần EPIC-04 bàn giao.
7. **Crash/mất ACK:** khi phục hồi, đọc intent/claim hết hiệu lực theo cơ chế được duyệt, lookup/retry cùng identity để lấy canonical result cũ. Crash sau EPIC-04 commit nhưng trước EPIC-03 commit không tạo Receipt chính thức thứ hai; thao tác PDF/upload vật lý vẫn có thể lặp. Không hứa distributed transaction/physical exactly-once.

Các chuyển đổi trên là tiến độ nội bộ cần cho BPG-33/34, không mở lifecycle Receipt công khai chi tiết đang On Hold. Lỗi Receipt/IPFS không đảo Paid/Withdrawn, không yêu cầu Customer pay lại và không chặn withdraw hợp lệ. Refresh chỉ query, không tự ký/gửi lại giao dịch người dùng.

## 7. Lifecycle, quyền, retention và evolution

- **Durability:** PostgreSQL giữ index/attempt/progress, browser chỉ cache. Khi commit lỗi hoặc DB chưa đọc được, không tự coi đã persist/hoàn tất. Backup/restore/RPO/RTO và đối soát sau restore chưa được nguồn chốt; không chứng nhận production durability chỉ từ lựa chọn DB.
- **Xóa/TTL:** retention, quyền xóa, TTL draft/attempt/Event và cleanup orphan còn TBD. Không diễn giải TBD thành TTL vô hạn đã chốt hoặc tự xóa evidence cần phục hồi. Xóa metadata DB không cho phép update/delete invoice on-chain. Không chọn cascade delete payment/handoff theo draft; phương án FK restrict và cleanup có kiểm soát cần review.
- **Quyền:** Merchant list theo ví đã xác thực; đọc/ghi snapshot/attempt theo quan hệ tài nguyên, không tin merchant_address client tự khai. SIWE/Document RBAC do EPIC-04 cung cấp; không tạo auth/session store hoặc gọi CID là secret. Public/private field subsets và boundary xác thực API draft/index cần thống nhất trước expose endpoint.
- **Dữ liệu nhạy cảm:** app snapshot có thể chứa chi tiết riêng tư; phân loại/access/biện pháp bảo vệ trong DB cần review, không suy AES-before-IPFS tự bảo vệ bản DB. Không lưu private key/seed/SIWE secret/key giải mã, provider credentials hoặc raw exception chứa URL token trong payload/error record. Evidence payload chỉ fields đã whitelist khi ABI/schema bàn giao.
- **Schema evolution:** đề xuất schema revision/reference ở payload snapshot và mapping adapter; giá trị version thật chưa có. Không dùng version tài liệu 0.1 làm artifact version. Khi đổi encoding ID/types, cần mapping tương thích và kiểm unique/FK trước đổi; không rebuild historical payment từ quote/NFT/R mới. Kế hoạch migration cụ thể ngoài lượt đặc tả này.

## 8. Dependencies và nội dung cần review

Các mục DATA-Q là câu hỏi thiết kế, không BR/AC mới hoặc ticket mới. Chúng chi tiết hóa Q-02/03/04/06/07/08 trong Integration Contracts; Q-10 toàn dự án vẫn mở.

| ID / trạng thái | Nội dung cần thống nhất | Owner theo Epic / phần bị chặn |
|---|---|---|
| DATA-Q-01 / Proposed → review | Chọn các entity/table/PK/relationship/type/index tại §2–4; alias ID canonical; schema version | EPIC-03; phối hợp EPIC-01 về encoding / migration/repository code chưa được triển khai |
| DATA-Q-02 / TBD mapping | ABI/getter/create lookup, Event/Payment Snapshot field source/ID/status theo 6.6; manifest format/version/artifact thật. Units/tier đã Accepted | EPIC-01/02 + BPG-32 / invoice key, verified payment và tích hợp thật |
| DATA-Q-03 / TBD chi tiết | R/capture commit, precision quantity/item schema, DB precision tổng và field mapping; API tiền decimal string/scale 2/100 raw đã D01 chốt | EPIC-03 phối hợp EPIC-01/02/04 / snapshot DB và Receipt historical |
| DATA-Q-04 / Proposed → review | Transaction boundary, locking vs optimistic version, claim/lease/fencing, timeout/retry/cleanup | EPIC-03/04, BPG-33/34 / claim recovery và idempotency runtime |
| DATA-Q-05 / TBD | Completion wire/auth, Receipt reference/ID/CID types, canonical constraint và lookup behavior EPIC-04 bàn giao | EPIC-04 phối hợp EPIC-03 / không tự viết bảng Receipt của EPIC-04 |
| DATA-Q-06 / TBD | API field/nullability/version, draft/index ownership/auth, public/private, lỗi khi thiếu record/chưa tạo/RPC/DB lỗi | EPIC-03/04 / expose API và đối chiếu wire contract |
| DATA-Q-07 / TBD | PostgreSQL version/hosting/config, retention/delete, backup/restore/secret procedures và schema deployment ownership | BPG-32 + EPIC-03/04 / setup DB, lưu bền/recovery evidence; không tự chọn Supabase |

## 9. Review và kiểm chứng dự kiến

Các tình huống dưới đây là kế hoạch kiểm chứng yêu cầu hiện hành, **chưa chạy SQL/unit/integration test**, không tạo AC mới:

| Tình huống cần chứng minh khi triển khai | Expected theo nguồn |
|---|---|
| Cùng invoice ID gốc ở hai gateway; cùng tx hash ở chain context khác | Không nhầm index/payment/Event/Receipt; BPG-33 |
| Event/request lặp hoặc hai worker đua | Một canonical Receipt/identity do EPIC-04 bảo vệ; Event row tồn tại không làm bỏ sót handoff; BPG-17 AC04, BPG-20 AC04 |
| Crash trước/sau transaction verify; sau EPIC-04 commit nhưng mất ACK | Progress/intent phục hồi được khi có đủ nguồn; lookup cùng identity, không buộc pay lại; BPG-34 |
| ACK sai identity, thiếu CID/Receipt ID hoặc chỉ HTTP 200 | Không complete, không ghi đè canonical reference hợp lệ; BPG-17/20/34 |
| Create chưa biết invoice ID/hash; attempt RPC lỗi trong khi invoice đã Paid hợp lệ | Không dùng ID giả, không suy Failed/Paid và không resend khi refresh; BPG-15/18/36 |
| Invoice ngoài app không có trong index; Merchant giả hoặc đổi resource ID | Không trả 404 chain chỉ vì thiếu index; list chỉ invoice qua app và theo đúng quyền; BPG-15/33 |
| Giá/quote/NFT/R hiện tại đổi sau payment | Historical payment/R snapshot không bị tính lại; Integration §8 |

| Finding / mức | Đối chiếu / quan sát | Kết quả và follow-up |
|---|---|---|
| DATA-VAL-01 / scope | BPG-33/17/15/34/20/36 ↔ entities, identity, transaction và ownership | PASS về review ngữ nghĩa; giữ canonical Receipt ở EPIC-04 và DB không thay bằng chứng chain |
| DATA-VAL-02 / blocker | Interface hiện chỉ mức ngữ nghĩa, chưa có wire types/ABI/historical đầy đủ ↔ §3/5 | BLOCKED cho schema/API compatibility; DATA-Q-01/02/03/05/06, không claim migration-ready |
| DATA-VAL-03 / major | Code draft/reader hiện là object Python/fixture, chưa có PostgreSQL | Không có DB/runtime Verified. Read-only inspection, không chạy lại các test code; số test cũ trong plan là lịch sử |
| DATA-VAL-04 / blocker | Concurrency/durability mechanism chưa được nhóm duyệt/chạy thực | BLOCKED nghiệm thu duplicate/restart/ACK; review DATA-Q-04/07 rồi kiểm chứng runtime sau |

Đã kiểm tra tài liệu với [Workflow §5–6](payment-workflow.md#5-payment-verification-receipt-và-ipfs) và Integration §8–11: cùng identity, source of truth, owner, completion boundary và hành vi lỗi. Chưa có xác nhận schema, DoD BPG-31/32, hoàn tất BPG-33 hoặc toàn bộ AC/rubric. Tài liệu này là đầu vào review để chọn schema trước coding; không đổi status Jira, source code, database hoặc snapshot Phase 1–2.
