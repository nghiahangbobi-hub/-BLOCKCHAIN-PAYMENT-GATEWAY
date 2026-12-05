# Phase 3 — Integration Contracts

| Thuộc tính | Giá trị |
|---|---|
| Document ID / loại | P3-INT / Hợp đồng tích hợp ở mức ngữ nghĩa |
| Version / trạng thái / ngày | 0.4 / Review; D01–D07 Accepted, wire details còn thiếu / 2026-12-04 |
| Owner | Đầu mối tích hợp EPIC-01–04 theo BPG-31; cá nhân TBD |
| Nguồn / upstream | [Jira source register hiện hành](../business-rules.md#9-baseline-d01d07-hiện-hành--04122026), D01–D07 và P2-P5 phần không bị thay thế, người chốt Trần Hồng Phúc |
| Change log | 0.1: baseline; 0.2: identity, adapter, field source, HTTP/quyền, PostgreSQL/handoff và Q-register theo Jira; 0.3: làm rõ VIP BPG-6/13/14 [EPIC03-P2-P5][VIP], không đổi luật mint hoặc tự chốt tier |

Accepted/Proposed/TBD/On Hold và Implemented/Verified theo [business-rules](../business-rules.md). 0.4 đồng bộ D01–D07 từ Jira ngày 04/12 ([source register](../business-rules.md#9-baseline-d01d07-hiện-hành--04122026)); §12 giữ chi tiết contract mới. BPG-31 DoD03 vẫn cần wire contract/artifact bàn giao. Version tài liệu không phải ABI/API/deployment version.

## 1. Network, RPC và artifacts

| Hạng mục | Trạng thái / trách nhiệm |
|---|---|
| Network | Accepted: Ethereum Sepolia; frontend .env.example có chain ID 11155111 (code-observed, chưa xác minh runtime). Cấu hình thực, RPC/explorer deployment bàn giao theo BPG-32 vẫn TBD |
| RPC | Confirmed: Web3.py đọc qua Ethereum RPC (BPG-17); URL/provider/transport/credentials/quota TBD, BPG-31/32 |
| PaymentGateway | ABI + Contract Address + phiên bản deployment TBD; EPIC-01, BPG-5 |
| MyUSD / Loyalty NFT | D01: MyUSD 2 decimals/100 raw mỗi MyUSD đã Accepted; ABI/address/artifact thật từ manifest chung vẫn TBD; EPIC-02, BPG-11/13 |
| Interface versioning | Version ABI/API/schema, vị trí artifact, người duyệt và cách cập nhật TBD; BPG-31 DoD04 |

Không có địa chỉ/endpoint giả dùng như artifact thật. D07 chọn manifest chung versioned cho network/chain/ABI/address; format/path/version và giá trị thực vẫn TBD. 18 decimals đã bị D01 thay thế; D02 chốt fixed supply/cấp ví demo theo [Business Rules §9](../business-rules.md#9-baseline-d01d07-hiện-hành--04122026), không chứng minh đã phân phối. Pinata/AES-256-GCM giữ nguyên Accepted.

## 2. Input/Output giữa Epic — Confirmed về nội dung

| Producer → consumer | Input / output nghiệp vụ | Jira / nguồn |
|---|---|---|
| 03 → 01 | Ý định tạo: Order ID, tổng tiền hợp lệ, ví Merchant ký; pay: tham chiếu invoice và ví Customer; withdraw: invoice và ví Merchant | EPIC-03 output B; BPG-2–4/15–16. Đây không phải danh sách ABI parameters |
| 01 → 03 | invoiceId, Order ID, Merchant, giá gốc, trạng thái; số phải trả, kết quả payment/withdraw; ABI/address/Event | EPIC-01 output A/B; BPG-2–5 |
| 02 → 03 | MyUSD 2 decimals, balance/allowance; Collection hệ thống: NFT count, tier/BPS, enumeration/tokenId/owner và dynamic tokenURI; ABI/address qua manifest, quote từ contract | D01/D03–D07; BPG-7/11–14/16; §12 |
| 03 → 02/01 | Customer approve đúng PaymentGateway khi allowance thiếu; pay theo giá contract | BPG-12/16; không gọi transferFrom từ UI thay Gateway |
| 03 → 04 | Order ID, items/số lượng/đơn giá/tổng; invoiceId/Merchant để mapping; payment đã xác minh gồm invoiceId, Merchant, Customer thực trả, giá gốc, discount, thực trả, tx hash | EPIC-03 output B; BPG-19/20 |
| 04 → 03 | CID/tham chiếu, dữ liệu công khai được phép, trạng thái có/không Receipt, tài liệu theo quyền, lịch sử Customer và lỗi | EPIC-04 output B; BPG-19–22 |
| 03 → 05/06 | DApp/API, luồng demo, dữ liệu và minh chứng tx/trạng thái/lỗi, không secret | EPIC-03 output B; EPIC-05/06 |

## 3. Smart Contract Functions và Events

| Interface được nguồn xác nhận | Input/output ngữ nghĩa | ABI và điểm TBD |
|---|---|---|
| createInvoice() | Tạo invoice theo Order ID/tổng tiền/ví Merchant; đọc lại invoiceId, Unpaid | Tham số, kiểu, return, cách lấy ID qua dữ liệu hoặc Event; BPG-2/15 |
| payInvoice() | Invoice Unpaid, kiểm expectedPaidRaw so với quote thực thi; thu MyUSD/mint nguyên tử khi đủ điều kiện | D06.4/6.5 Accepted; chữ ký/return/revert encoding còn TBD mục 6.6; BPG-3/12–14/16 |
| withdrawFunds() | Merchant sở hữu rút toàn bộ thực thu một lần sau Paid; đọc Withdrawn, còn rút 0 | Tham số/return/revert; Event tên cụ thể không bắt buộc; BPG-4/15 |
| Đọc invoice và số phải trả | invoiceId; giá gốc, Merchant/Order ID/trạng thái; giá theo Customer/NFT | Tên hàm, kiểu ID, enum encoding, quote theo ví, Customer/discount thực tế lấy ở đâu; BPG-5/14/16 |
| ERC-20 balanceOf, allowance, approve, transferFrom | UI approve đúng Gateway theo quote khi thiếu; đọc lại allowance/quote; Gateway chỉ thu actual | D01 units đã chốt; ABI và mapping còn 6.6; BPG-12/16 |
| Loyalty balanceOf / ERC721Enumerable / tokenURI | Count/tier/BPS, danh sách tokenId/owner, metadata động theo D03–D06; mint khi actualPaidRaw >10000 | Tên custom getter/signature/JSON mapping/ABI cụ thể còn 6.6; không tự tạo tier getter/endpoint |
| InvoicePaid | Bằng chứng payment đúng contract/invoiceId kèm receipt thành công | Signature, indexed fields, kiểu trường/topics và version TBD; BPG-3/17 |

Các tên có dấu () mô tả nghiệp vụ theo nguồn, không khẳng định hàm không tham số. Không bắt buộc thêm InvoiceCreated/Withdrawn Event. Trường Receipt không có trong InvoicePaid phải đọc từ on-chain tương ứng (EPIC-01 output B); vị trí và cách giữ dữ liệu lịch sử cần chốt Q-03.

## 4. API Request/Response

Các dòng sau là **Accepted về nhu cầu dữ liệu**, không phải endpoint/schema wire đầy đủ. D01 đã chốt tiền MyUSD dùng decimal string; method/path, tên field, kiểu còn lại/required/null và error envelope còn TBD. HTTP semantics ở §11; không thêm pagination vào MVP.

| Giao tiếp | Request ngữ nghĩa | Response ngữ nghĩa / lỗi nguồn |
|---|---|---|
| UI → Payment API: đọc invoice | Tham chiếu invoice; ngữ cảnh Customer nếu đọc giá theo NFT | Dữ liệu invoice/trạng thái từ chain, giá phải trả theo contract; không tồn tại/RPC lỗi (BPG-16–18) |
| UI → Payment API: theo dõi kết quả | Tx hash khi đã có và tham chiếu invoice; cách gửi/query TBD | Pending hoặc kết quả xác minh, invoice state và hash; failed/wrong contract/invoice không được Paid (BPG-17/18) |
| UI → Document module: Invoice/Profile upload | Dữ liệu Invoice/Profile, ví và bằng chứng quyền theo giao thức TBD | CID/tham chiếu mapping đúng hoặc lỗi upload/permission (BPG-19/22) |
| Payment verifier → Receipt module | Payment đã xác minh theo invoice identity và nguồn historical §8 | ACK Receipt ID + invoice reference + CID chỉ sau tạo/mã hóa/upload/mapping bền; kiểm khớp và lookup/retry §9; transport/schema còn TBD (BPG-17/20/34) |
| UI → Document module: đọc công khai | Tham chiếu invoice/Merchant | Chỉ thông tin được phép trước trả tiền, không cấp plaintext riêng tư (BPG-31) |
| UI ↔ Document module: xác thực và xem/tải/lịch sử | SIWE challenge/verify, phiên gắn ví và tài nguyên; chi tiết wire/TTL TBD | Nội dung theo quyền §10; phân biệt chưa tạo/không tồn tại/lỗi phụ thuộc §11 (BPG-21/22/35) |

Không suy diễn request từ browser là payment đã xác minh. Payment API xác minh; Document module xác thực nguồn bàn giao nội bộ và quyền truy xuất theo interface cần thống nhất Q-04/08. UI không nhận khóa giải mã công khai.

## 5. Data Schema — từ điển dữ liệu, chưa phải JSON Schema

| Nhóm | Nội dung bắt buộc về mặt nghiệp vụ theo nguồn | Chưa thống nhất |
|---|---|---|
| Invoice on-chain | invoiceId, Order ID, Merchant, tiền gốc, trạng thái; BPG-2 | ABI/types/encoding/read interface |
| Digital Invoice | Order ID/items/quantity/unit price/tổng; identity/Merchant, R snapshot; draft trước ký, upload sau create xác minh; BPG-15/19 | Tên thuộc tính/kiểu wire, precision quantity, required/null chi tiết và R cụ thể |
| Giá / quote | Giá gốc, tier/BPS theo D03, actual Round Half Up cuối; expectedPaidRaw kiểm lúc pay; D01/D06 | Tiền MyUSD decimal string, raw uint256; chữ ký/field mapping/quote error wire còn 6.6 |
| Payment đã xác minh | invoiceId, Merchant, Customer thực trả, giá gốc, discount, số thực trả, transaction hash; EPIC-03 output B | Wire types, nguồn từng field, version và định danh chống trùng; không lấy quote hiện tại thay giá trị lúc trả |
| Receipt | PDF tối thiểu invoiceId, gốc/discount/thực trả/hash; historical + R snapshot; một canonical record/CID/invoice identity; BPG-20/34 | Interface metadata/schema, locking/lease và encryption envelope |
| Merchant Profile | Nhận diện Merchant, chính sách hoàn tiền; Profile CID; BPG-19 | Fields chi tiết và phân loại công khai/nhạy cảm; chính sách không thêm nghiệp vụ refund |
| CID mapping | PostgreSQL bền do EPIC-04 sở hữu; Invoice/Receipt theo identity, Profile theo Merchant; BPG-8/19/20/33 | Tên bảng/types/constraints cụ thể; không mặc định on-chain |
| Trạng thái | Invoice: Unpaid/Paid/Withdrawn; tx: Pending/thành công/thất bại hoặc từ chối; Receipt: có/không | Enum wire và trạng thái chưa đọc được; không phát minh Receipt lifecycle chi tiết |

Schema máy đọc chưa đủ do ID encoding, tên field/JSON types ngoài tiền, required/null và error envelope còn thiếu. D01 đã chốt MyUSD 2 decimals/100 raw và decimal string, PostgreSQL NUMERIC scale 2; không để các mục này TBD. Không tự áp uint256 cho invoiceId hoặc kiểu tiền cho R/quantity; §8/12 giữ nguồn field và phần chưa chốt.

## 6. Xác minh và chống trùng

**Confirmed:** BPG-17 AC02–04 yêu cầu receipt/log InvoicePaid đúng contract, đúng invoiceId và giao dịch thành công; pending/failed/sai contract không Paid. Invoice state đọc lại on-chain; dữ liệu đã xác minh mới chuyển Receipt. BPG-20 yêu cầu một Receipt chính thức; EPIC-04 BR02 tách lỗi IPFS khỏi payment.

**Accepted:** identity/Event key, PostgreSQL tiến độ, một canonical Receipt và completion/ACK ở §8–9. **TBD:** ABI/decode/nguồn historical còn thiếu, schema/locking/lease/timeout/retry/polling/confirmation cụ thể. Không thêm queue, số luồng backend, checkpoint/backfill/reorg nâng cao hoặc đúng 2 confirmations.

## 7. Review, validation và các vấn đề cần xác nhận

Giữ Q-ID baseline để theo dõi phần đã chốt và phần thiếu, không coi tất cả quyết định cũ còn TBD. Owner dưới đây theo Epic; cá nhân bàn giao TBD. Các công việc BPG-33–36 là To Do khi đọc Jira, không phải Implemented/Verified.

| ID / mức | Nguồn, kỳ vọng so với quan sát | Tác động / nội dung cần xác nhận | Owner / kết quả |
|---|---|---|---|
| Q-01 / một phần | BPG-31/32 P2-P5: stack đã Accepted, chưa có version/hosting/review đủ | Không chờ chọn lại PostgreSQL/SIWE/AES; nhận versions/artifact và bằng chứng review DoD riêng | BPG-31/32, các Epic / TBD phần chi tiết |
| Q-02 / blocker | D07 chốt manifest chung versioned; 6.6 chưa bàn giao | Chữ ký ABI/Event/lookup/Snapshot, manifest format/path/version thật, addresses/RPC/explorer và evidence deployment/role | EPIC-01/02, BPG-32 / TBD |
| Q-03 / một phần resolved, blocker mapping | D01/D03–D06 đã chốt units/decimal string/tier/metadata/quote guard/atomic mint | R cụ thể/VND rounding, field mapping/required/null, historical source/Snapshot theo 6.6 còn thiếu. Không tái tính history từ tier hiện tại | EPIC-01/02/03/04 / Accepted quy tắc, TBD mapping |
| Q-04 / blocker | BPG-17/20/22/31: adapter/HTTP semantics đã Accepted | Routes/methods/schema/types/required/null chi tiết, envelope, auth nội bộ/version chưa có | EPIC-03/04 / TBD |
| Q-05 / nguyên tắc resolved | BPG-16/17 P2-P5: direct read + API verify, lệch thì đồng bộ theo chain | Không còn là lựa chọn API-only; polling/mốc đối chiếu cụ thể còn TBD | EPIC-03 / Accepted nguyên tắc, chưa Verified |
| Q-06 / blocker chi tiết | BPG-17/20/33/34: identity/DB/ACK/owner đã Accepted | Tên bảng, locking/lease/schema, retry/timeout/cleanup và wire lookup còn TBD; không chỉ if-exists RAM | EPIC-03/04 / TBD phần thực thi |
| Q-07 / major | BPG-2/15/18/36: ID chính thức, list qua app, backend refs và refresh không resend đã Accepted | Chưa có ABI lookup/mapping/draft/index schema, trường hợp mất hash trước lưu chưa bảo đảm phục hồi | EPIC-01/03 / TBD |
| Q-08 / blocker chi tiết | BPG-19–22/35: quyền/SIWE/AES/upload sau create đã Accepted | Public/private fields, session/library/TTL, encryption envelope/AAD, secret/backup procedure, routes còn TBD | EPIC-04, BPG-32; EPIC-03 tích hợp / TBD |
| Q-09 / scope resolved | BPG-21/22: Customer history ví thực trả, Profile private chỉ owner | EPIC-04 cung cấp list/metadata/content, EPIC-03 UI; route/schema/layout còn TBD; full tx history vẫn On Hold | EPIC-03/04 / Accepted scope, chưa Verified |
| Q-10 / major mở | Đã đọc BPG-32/25/26 và AC liên Epic được yêu cầu; chưa toàn bộ 100 AC/rubric | Không đóng chỉ vì đã đọc thêm ticket; cần đối chiếu tất cả upstream/rubric và bằng chứng tương ứng | BA/EPIC-05/06 / TBD, chưa đóng |

Đã đối chiếu Jira hiện hành và các tài liệu local; lịch sử/xung đột được ghi tại [business-rules §7](../business-rules.md#7-nghiệp-vụphạm-vi-cập-nhật-accepted). API/ABI/schema thực thi vẫn chưa đủ bàn giao; không có test runtime trong lần đồng bộ.

## 8. Identity, adapter và nguồn field

**Accepted — D01/D03–D07 ngày 04/12 thay TBD [VIP] cũ:** [Business Rules §9](../business-rules.md#9-baseline-d01d07-hiện-hành--04122026) là nguồn ngưỡng/tên/tier/metadata. EPIC-02 cung cấp Collection count/tier/BPS, enumeration và dynamic tokenURI; EPIC-01/02 cung cấp quote/historical. Không thêm VIP NFT hoặc tier state riêng. Custom getter/ABI/field schema vẫn cần mục 6.6; không suy quyền tài liệu từ NFT. Chi tiết handoff mới ở §12.

**Accepted, nguồn BPG-31/15–18/33/36:** invoice identity = `chain_id + gateway_address + invoice_id` gốc. `gateway_id` cấu hình liên kết chain/address; client không được tự khai địa chỉ bất kỳ như gateway đáng tin. Payment hash scoped theo chain và map đúng invoice; Event key = `chain_id + tx_hash + log_index`, kiểm address phát log. Không dùng Event key/attempt làm canonical Receipt key. Mã invoice series/hậu tố chỉ để hiển thị/API mapping, format chính xác TBD; không đổi định dạng địa chỉ/hash.

| Producer → consumer / thao tác adapter | Input ngữ nghĩa | Output / field source / giới hạn |
|---|---|---|
| EPIC-01 → EPIC-03: readInvoice | Identity đầy đủ | ID/Order ID/Merchant/giá gốc/status từ contract; chưa ép contract getter cùng tên |
| UI/MetaMask → Gateway: createInvoice | Order/items snapshot và tổng MyUSD, Merchant ký đúng gateway | Receipt/bằng chứng lookup của EPIC-01 cho ID; EPIC-03 xác minh chain/gateway/Merchant trước link/QR; không đoán counter cuối |
| EPIC-01/02 → UI/03: readPaymentQuote | Invoice identity + Customer đang kết nối | Giá gốc/tier/BPS/số phải trả từ contract theo D03; đối chiếu expectedPaidRaw tại pay, quote không thay historical |
| UI/MetaMask → token/Gateway: approve/payInvoice | Đúng token/spender/identity và ví ký; approve theo giá hiện tại khi thiếu | Approve cập nhật allowance; pay có receipt/InvoicePaid, không do backend giữ private key ký thay |
| EPIC-01 → EPIC-03: readPayment | Identity/payment reference đã xác minh | Merchant/Customer/gốc/discount/thực trả từ Event và dữ liệu on-chain đúng payment; không tin client, không dùng quote sau pay |
| UI/MetaMask → Gateway: withdrawFunds | Invoice identity + Merchant ký đúng quyền | Thực rút/status/recipient từ kết quả chain, hash và gateway; không suy từ Receipt readiness |
| EPIC-03 → UI: readTransactionStatus | Tham chiếu thao tác/hash và chain/gateway/invoice khi đã biết | Receipt/metadata chain + index/attempt bền; create chưa xác định ID trước confirmation được biểu diễn chưa biết, không tạo ID giả |
| EPIC-03 API → Dashboard: Merchant list | Merchant đã xác thực + phạm vi gateway cấu hình | Index PostgreSQL các invoice tạo qua app, trạng thái đối soát chain; không hứa index mọi invoice ngoài app |

Tên adapter là tên nghiệp vụ Accepted từ P1 chưa bị thay, **không phải endpoint hoặc chữ ký ABI**. Pay/withdraw tham số cụ thể và token/NFT functions/events vẫn cần EPIC-01/02 bàn giao; không bắt buộc thêm InvoiceCreated hoặc Event rút tên cụ thể.

| Field / nhóm dữ liệu | Nguồn có thẩm quyền | Type / nullability đã biết hoặc TBD |
|---|---|---|
| chain_id, gateway_address, invoice_id, gateway_id | Cấu hình tin cậy + ID contract/bằng chứng lookup | Kiểu ABI/JSON, normalization/version TBD; không null cho identity invoice canonical. Trước create xác nhận có thể chưa biết invoice_id, không phải canonical invoice sẵn có |
| Order ID/items/quantity/unit price/tổng | Draft/snapshot app đối chiếu invoice on-chain; sửa form sau gửi không sửa tx cũ | Input tiền MyUSD tối đa hai chữ số Accepted; quantity/JSON types/required chi tiết TBD |
| Giá gốc, discount, thực trả, Customer/Merchant, token context | Payment xác minh qua receipt/log/on-chain lịch sử; context đúng network/gateway/token | Tiền MyUSD decimal string, 100 raw/MyUSD, raw uint256; field names/required/null và nguồn historical thiếu còn 6.6; không điền giả |
| R và VND tham khảo | Cấu hình R snapshot invoice lúc tạo, không phải quote/NFT/R hiện tại | R cụ thể, representation và rounding VND TBD; không dùng giá trị 1:1 hoặc R giả |
| tx_hash/log_index/block | Metadata chain đã đối chiếu Event/receipt | Hash chưa phát sinh có thể null; log/block chỉ có khi có bằng chứng; schema encoding TBD |
| created/paid/withdrawn confirmation time | Timestamp block tương ứng | API ISO 8601 UTC; paid_at/withdrawn_at chưa phát sinh có thể null; không giả định contract lưu sẵn timestamp |
| submitted_at, updated_at và attempt/progress | App/backend PostgreSQL; submitted khác confirmation | ISO 8601 UTC cho thời gian API; updated phản ánh tiến độ/trạng thái, không cấp quyền sửa invoice; required/null chi tiết TBD |
| Invoice/Receipt/Profile CID, Receipt ID | EPIC-04 mapping PostgreSQL bền sau upload | Trước hoàn tất có thể chưa có tham chiếu; ACK hoàn tất phải đủ ID + invoice reference + CID không thiếu; tên field/type wire TBD |
| invoice/tx/UI status | Chain đã xác minh / bằng chứng attempt / tình trạng đọc UI | Invoice Unpaid/Paid/Withdrawn; tx Pending/Success/Failed/Rejected; UI Loading/Error/Unknown. Wire enum còn TBD; Unknown không Failed |

Từ điển trên là ngữ nghĩa/types đã biết. D01 chốt uint256 cho raw money và decimal string cho MyUSD, không áp sang ID/R/quantity hoặc tự chốt nullability/version schema. Phần còn thiếu theo Q-02/03/04.

## 9. PostgreSQL, canonical Receipt và handoff/recovery

Chi tiết đặc tả BPG-33 tại [Data Contract](data-contract.md): entities, field/type/nullability, index, transaction và recovery. Schema/cơ chế mới trong tài liệu đó là **Proposed**, chờ nhóm review; không thay wire contract hoặc ownership Accepted dưới đây.

**Accepted — BPG-17/20/33/34:** EPIC-03 giữ index invoice/Merchant, payment/Event/attempt và tiến độ bàn giao trong PostgreSQL; EPIC-04 sở hữu tài liệu/canonical Receipt/CID mapping bền. Canonical Receipt có identity invoice đầy đủ, unique/not-null và thao tác nguyên tử/khóa bảo vệ khi đua; không chỉ if-exists RAM. Tên bảng/field, transaction/locking/lease và version/hosting DB TBD, không viết schema migration trong tài liệu này.

1. EPIC-03 nhận receipt/InvoicePaid, kiểm thành công, chain/gateway/log address/invoice, đọc historical fields và lưu bằng chứng/attempt/tiến độ.
2. Chuyển payment đã xác minh theo invoice identity cho EPIC-04; cơ chế xác thực nội bộ/endpoint/schema/version TBD, không coi payload browser là verified.
3. EPIC-04 lookup canonical identity và phối hợp chống đua; chỉ hoàn tất khi PDF tạo xong, mã hóa AES-256-GCM, upload thành công, CID/mapping lưu bền. Response completion có Receipt ID + invoice reference + CID.
4. EPIC-03 kiểm khớp identity/response rồi lưu tiến độ handoff hoàn tất. HTTP 200 hoặc “đã nhận request” không đủ làm ACK nghiệp vụ.
5. Mất response/ACK hoặc restart: EPIC-03 chủ trì lookup/retry **cùng identity**, EPIC-04 trả canonical result cũ nếu đã hoàn tất. Không tạo canonical record thứ hai; không hứa mỗi lần tạo PDF/upload vật lý đúng một lần. Cleanup/retry/timeout/lease chi tiết TBD.
6. Lỗi IPFS/PDF/mapping/ACK không đảo Paid/Withdrawn, không buộc Customer pay lại hoặc chặn withdraw hợp lệ. Ghi tiến độ phục hồi riêng; không mở Receipt lifecycle chi tiết đang On Hold.

Refresh chỉ đọc và trình bày trạng thái theo §8; việc EPIC-03 điều phối retry handoff khác tự ký/gửi lại giao dịch on-chain của người dùng.

## 10. SIWE, quyền theo resource và mã hóa

**Accepted — BPG-19/21/22/35; BPG-32:** EPIC-04 thực thi Document auth/RBAC/mã hóa/CID; EPIC-03 tích hợp UI và giao tiếp, không tự triển khai module Epic khác.

| Resource/action | Quyền Accepted |
|---|---|
| Checkout tối thiểu, Profile công khai | Đọc trước pay; subset public fields cụ thể TBD |
| Invoice riêng tư, Receipt đã tồn tại | Merchant sở hữu hoặc Customer thực tế đã trả đúng invoice; ví khác không có quyền |
| Profile riêng tư | Chỉ Merchant owner; Customer trả invoice không tự có quyền |
| Upload Invoice/Profile | Merchant SIWE đúng quyền tài nguyên; kiểm từng resource |
| Tạo Receipt chính thức | Backend từ payment đã xác minh; không cho client tự tạo bằng khai amount/status |
| Lịch sử tài liệu Customer | Ví đã xác thực thực tế thanh toán; không full transaction history |

SIWE (EIP/ERC-4361) challenge gắn ví/domain/URI/chain/thời gian và nonce dùng một lần có hết hạn. Backend kiểm nội dung/chữ ký/thời hạn/nonce và tiêu thụ tránh đua; phiên gắn ví; mỗi resource/request riêng tư kiểm quyền lại trước trả nội dung/giải mã. Đổi ví/logout/hết phiên không dùng phiên cũ như ví mới. CID/NFT/VIP/địa chỉ tự khai hoặc chỉ MetaMask connected không cấp quyền; ký auth khác approve/pay và không chứng minh Paid. TTL, library, cookie/token và wire challenge/session còn TBD, không áp 5/60 phút.

Tài liệu riêng tư mã hóa **AES-256-GCM tại backend trước IPFS**. Demo dùng một khóa bí mật 32 byte ổn định qua restart, có sao lưu riêng; mỗi mã hóa nonce mới, không reuse cùng key. Không đưa khóa vào Git/frontend/VITE_*/IPFS/API công khai hoặc minh chứng. Không tạo lại khóa mỗi startup thay khóa cũ; mất khóa không giải mã lại tài liệu cũ. Envelope/AAD, nạp/cấp/backup key cụ thể TBD với EPIC-04/BPG-32; rotation/KMS nâng cao On Hold. API chỉ trả plaintext sau auth/quyền hợp lệ, không dùng URL plaintext công khai làm đường tắt.

## 11. HTTP/lỗi, dependency và version

| Ngữ cảnh | Semantics Accepted từ BPG-17/18/22/31 |
|---|---|
| Thiếu/hết auth | 401 |
| Thiếu quyền resource | 403 |
| Đã xác định không tồn tại | 404 sau kiểm truy cập phù hợp; lỗi RPC không phải bằng chứng không tồn tại |
| Dependency tạm không phục vụ/RPC không sẵn sàng | 503 |
| Chờ upstream quá hạn | 504; timeout cụ thể TBD |
| Browser mất kết nối backend | Không có HTTP response, UI báo lỗi mạng |
| HTTP 200 khi đọc/nhận handoff | Không chứng minh Paid hoặc ACK hoàn tất |
| Receipt chưa tạo, tài nguyên không tồn tại, thiếu CID/file hoặc IPFS tải lỗi | Phân biệt thông báo; exact wire code/body/status cho “chưa tạo”/thiếu CID còn TBD; không gộp mọi trường hợp thành 404 |

Nguồn field + ownership nằm §8–10; dependency cụ thể và owner cần bàn giao nằm Q-register §7. ABI/token/NFT/deployment version do EPIC-01/02 bàn giao; API/adapter/Document schema version EPIC-03/04 phối hợp BPG-31; runtime/DB/secret setup BPG-32. Chưa có version thật, endpoint hoặc library cụ thể được Jira chốt; không lấy package scaffold hay version tài liệu làm bằng chứng compatibility/Verified.

## 12. Contract bổ sung D01–D07 cho EPIC-03

**Accepted về ngữ nghĩa — BPG-7/15–18, BPG-31/6** ([truy vết](../business-rules.md#9-baseline-d01d07-hiện-hành--04122026)). Bảng không là ABI/OpenAPI hoặc manifest schema tự đặt.

| Producer → consumer | Input / output và nguồn | Kiểu/quyền/lỗi/version / dependency |
|---|---|---|
| EPIC-01/02 + BPG-32 → UI/API: manifest chung | Version, chain/network, ABI và address khớp deployment; Gateway dùng chung MyUSD/Collection; đã cấp MINTER_ROLE trước dùng | Format/path/version/address/ABI/RPC thật TBD. Consumer giữ identity invoice, kiểm đúng network/version/ABI; không chọn lại gateway hiện tại cho invoice cũ hoặc coi manifest chỉ có địa chỉ là đủ |
| UI/API ↔ contract: tiền | MyUSD decimal string ↔ raw integer theo 100 raw/MyUSD; API ví dụ `"100.05"`, contract 10005; PostgreSQL scale 2 | JS BigInt/Python int/Decimal là implementation nội bộ, không JSON number/float. Tiền contract uint256; precision tổng DB/tên field/nullability/serialization raw riêng TBD. Không âm thầm round input >2 decimals |
| Collection → Customer Dashboard/Checkout | balanceOf hợp lệ, tier/BPS từ on-chain, tokenId/owner qua ERC721Enumerable; tokenURI JSON động + image URI IPFS | Ngưỡng/tên theo BR §9; custom getter/encoding của tier, enumeration mapping/ABI và UI layout TBD mục 6.6. Không có transfer/burn UI hoặc VIP NFT/tier state riêng; danh sách NFT khác full transaction history On Hold |
| Gateway quote → UI → pay | UI đọc quote/allowance mới và hiển thị; expectedPaidRaw là giá Customer xác nhận, Gateway tính lại lúc thực thi | Mismatch revert, đọc lại và yêu cầu xác nhận mới dù allowance vẫn đủ; không tự thay giá/gửi lại. ABI parameter order/type và error selector/code còn 6.6; approve thành công là tx riêng |
| Gateway/Collection → verifier | Payment/mint đủ điều kiện cùng tx thành công; receipt/log đúng chain/gateway/invoice; lấy historical original/discount/actual/Customer/Merchant/hash/block | Mint lỗi rollback tiền/trạng thái/Event/NFT mới của attempt; không Paid/handoff Receipt. Attempt thất bại không ghi đè payment hợp lệ khác. Nguồn field/Event schema/Payment Snapshot do EPIC-01/02 phối hợp, chưa tự đặt |
| Verifier → EPIC-04 | Historical verified payment, MyUSD decimal string và R snapshot invoice cho tài liệu | Không đọc tier/metadata/quote hiện tại để sửa lịch sử. Completion/ACK vẫn §9; ảnh NFT IPFS lỗi độc lập tài liệu private/Receipt và không đảo payment |

D07 thứ tự bàn giao: chuẩn bị ba NFT image CID → deploy MyUSD/Collection → Gateway → cấp role → phân phối demo → integration test → bàn giao ABI/address/tx hash/demo data/evidence. Đây là dependency triển khai chung, **không là công việc deploy thuộc EPIC-03 hoặc chứng minh đã chạy**; Epic test local độc lập, không tự pin version/địa chỉ/CID chưa có nguồn. Endpoint/API error envelope, RPC credentials, timeout/confirmation vẫn TBD; secret không nằm trong manifest công khai.
