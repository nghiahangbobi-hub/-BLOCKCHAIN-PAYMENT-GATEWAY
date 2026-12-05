# Phase 3 — System Architecture

| Thuộc tính | Giá trị |
|---|---|
| Document ID / loại | P3-ARCH / Kiến trúc EPIC-03 và ranh giới tích hợp |
| Version / trạng thái / ngày | 0.4 / Review; baseline D01–D07 Accepted, implementation chưa Verified / 2026-12-04 |
| Owner | Vai trò kiến trúc EPIC-03; cá nhân TBD |
| Nguồn / upstream | [Jira source register hiện hành](../business-rules.md#9-baseline-d01d07-hiện-hành--04122026), D01–D07 của Trần Hồng Phúc; P2-P5 phần không bị thay thế, snapshot cũ giữ lịch sử |
| Change log | 0.1: baseline; 0.2: stack Accepted, PostgreSQL, gateway/trust boundary, SIWE/AES và recovery; 0.3: làm rõ VIP BPG-6/13/14 [EPIC03-P2-P5][VIP], không đổi luật mint hoặc tự chốt tier |

Accepted/Proposed/TBD/On Hold/Implemented/Verified theo [quy ước](../business-rules.md#1-căn-cứ-và-cách-đọc). Đây là kiến trúc thiết kế, không chứng minh hệ thống đang chạy. BPG-31/32 chốt công nghệ/setup theo người chốt, không xác nhận DoD/review liên thành viên/runtime đã hoàn tất.

0.4 đồng bộ D01–D07 mới từ Jira; [Business Rules §9](../business-rules.md#9-baseline-d01d07-hiện-hành--04122026) giữ quyết định/truy vết, [Integration §12](integration-contracts.md#12-contract-bổ-sung-d01d07-cho-epic-03) giữ handoff. Không sửa thành phần Epic khác.

## 1. Tech Stack

| Thành phần | Accepted theo Jira BPG-31/32 | Bằng chứng hiện trạng local / giới hạn | Chưa thống nhất / TBD |
|---|---|---|---|
| Network / contract | Solidity/Hardhat/OpenZeppelin; Sepolia; MyUSD ERC-20/Loyalty ERC-721 | Hardhat config và Counter mẫu; không thấy PaymentGateway/token/NFT bàn giao | Version artifact/ABI/addresses/RPC thực |
| Frontend / ví | React/Vite/ethers.js, MetaMask | React/Vite scaffold; ethers.js chưa trong frontend package.json đọc được | Versions bàn giao, cấu hình/URL deployment |
| Payment backend | Python/FastAPI/Web3.py | main.py chỉ /health; dependencies Web3.py, không chứng minh reader/listener chạy | Library versions/RPC/hosting |
| Storage backend | PostgreSQL cho index/payment/Event/attempt/progress và documents/CID | Chưa có schema/DB integration trong code đã đọc | DB version/hosting/schema/locking/lease |
| Documents / bảo mật | IPFS/Pinata, SIWE, AES-256-GCM backend | Dependencies PDF/cryptography không chứng minh đã có Receipt/auth/encryption | PDF tooling, SIWE library/session/TTL, encryption envelope/AAD, secrets/backup |
| Tiền / NFT | D01–D06: MyUSD 2 decimals, API decimal string/DB scale 2; tier theo count, Collection Soulbound/Enumerable, dynamic tokenURI | Core offline chưa chứng minh tích hợp contract | R cụ thể, ABI/Snapshot/artifact/3 image CID và wire mapping |

D01 đã xác nhận 2 decimals/100 raw mỗi MyUSD, không dựa vào suy diễn input. D02 chốt supply/cấp demo (BR §9), chưa chứng minh đã deploy/cấp ví; 18 decimals không còn áp dụng. PostgreSQL/SIWE/AES giữ Accepted; không tự thêm queue/thread count/hosting.

## 2. Kiến trúc logic

Sơ đồ thể hiện thiết kế **Accepted**, không phải deployment/current runtime. Giao thức nội bộ/API/schema chi tiết TBD. Storefront GTA/TFT chỉ là màn hình/dữ liệu giả lập trong UI; wallet/payment Sepolia vẫn là luồng thực, không có giao account game thật.

```mermaid
flowchart LR
  M[Merchant] --> UI
  C[Customer] --> UI
  subgraph E3[EPIC-03 - BPG-7]
    UI[Dashboard / Checkout]
    API[Web3.py Payment API]
    L[InvoicePaid Listener / verifier]
    REC[Recovery coordinator]
    IDX[PostgreSQL - index / payment / Event / attempt / progress]
  end
  W[MetaMask]
  R[Sepolia RPC - provider TBD]
  subgraph CH[Sepolia]
    P[PaymentGateway - EPIC-01]
    T[MyUSD ERC-20 - EPIC-02]
    N[Loyalty NFT - EPIC-02]
  end
  MF[Deployment Manifest chung - version / chain / ABI / address]
  NI[IPFS - 3 NFT image URI]
  subgraph E4[EPIC-04 - BPG-8]
    D[Document Interface / SIWE / RBAC / AES-256-GCM]
    PDF[Receipt PDF]
    MAP[PostgreSQL - documents / canonical Receipt / CID mapping]
    I[IPFS]
  end
  UI -->|yeu cau ky| W
  W -->|gui giao dich qua provider| R
  UI -->|doc truc tiep - BPG-16 AC01| R
  UI -->|doc invoice / trang thai| API
  API -->|doc on-chain| R
  L -->|receipt / logs| R
  R --> P
  P -->|transferFrom| T
  P -->|kiem tra NFT / mint| N
  MF -->|cau hinh tin cay| UI
  MF -->|cau hinh tin cay| API
  MF -->|cau hinh tin cay| L
  UI -->|count / tier / enumerate / dynamic tokenURI| N
  UI -.->|tai anh - loi khong chan payment| NI
  UI -->|Invoice / Profile / xem tai theo quyen| D
  L -->|bang chung / tien do| IDX
  API --> IDX
  REC --> IDX
  L -->|payment da xac minh| REC
  REC -->|handoff / lookup / retry cung identity| D
  D -->|completion sau mapping ben| REC
  PDF --> D
  D --> MAP
  D -->|tao PDF| PDF
  D -->|upload / retrieve| I
```

UI giữ direct read theo BPG-16 AC01; Payment API đọc/xác minh chain và giữ index/progress. Hai đường tạm lệch thì báo đồng bộ và đọc lại cùng identity/mốc block khi có; DB/cache không ghi đè bằng chứng chain. Đây là **Accepted** theo BPG-16/17 P2-P5; polling/mốc đối chiếu cụ thể TBD. Các ô PostgreSQL là hai phạm vi sở hữu dữ liệu logic, không tự quyết định hai DB server/cluster hay topology vật lý.

## 3. Vai trò và ranh giới

Theo D03–D06, EPIC-02 sở hữu tier/BPS theo count, một Collection hệ thống Soulbound/Enumerable và dynamic tokenURI; EPIC-01/02 phối hợp quote guard/payment-mint nguyên tử. EPIC-03 đọc và hiển thị count/tier/NFT list/metadata, không triển khai mint hoặc lưu tier state riêng. Ngưỡng/tên bậc/cơ chế metadata đã chốt tại BR §9; ABI/custom getter/field mapping còn 6.6. Không mint NFT hạng mới hoặc tx sửa từng NFT; tăng hạng theo count chỉ ảnh hưởng quote lần sau.

| Thành phần / owner | Trách nhiệm Confirmed | Ranh giới |
|---|---|---|
| Dashboard, Checkout / EPIC-03 | Nhập/tính tổng mặt hàng, link/QR, wallet, approve/pay/withdraw, trạng thái/lỗi, tích hợp tài liệu; BPG-15/16/18 | Không tự quyết định discount, Paid hoặc quyền tài liệu |
| MetaMask / ví người dùng | Ký giao dịch; ký chứng minh quyền ví khi truy xuất tài liệu; EPIC-03 BR01, BPG-22 | EPIC-03 không thu khóa/seed; ký thông điệp không đồng nghĩa thanh toán |
| PaymentGateway / EPIC-01 | Vòng đời hóa đơn, quyền rút, thu đúng tiền, trả dữ liệu và InvoicePaid; BPG-2–5 | Contract thực thi invariant; UI chỉ phản ánh |
| MyUSD, Loyalty / EPIC-02 phối hợp EPIC-01 | Balance/allowance, transferFrom, ưu đãi và mint; BPG-11–14 | Frontend đọc/approve, không mint hoặc tự tính số thu thay contract |
| Payment API, verifier/listener, recovery / EPIC-03 | Xác minh chain/gateway/invoice/receipt/Event, PostgreSQL index/attempt/progress, handoff kiểm ACK và phục hồi; BPG-17/33/34/36 | Không sở hữu PDF/khóa/CID; DB index không thay chain xác nhận Paid |
| Document Interface / EPIC-04 | SIWE/RBAC từng resource, Invoice/Profile/Receipt, AES/IPFS, canonical Receipt và CID mapping bền; BPG-19–22/34/35 | Chỉ completion sau PDF/encryption/upload/mapping; private Profile chỉ Merchant owner, không quyết định Paid |
| EPIC-05 / BPG-9 | Kiểm thử tích hợp, bảo mật và bằng chứng BPG-23–26 | Không thay đổi BR/AC để đáp ứng thiết kế |
| EPIC-06 / BPG-10 | Báo cáo, slide, demo và minh chứng BPG-27–30 | BPG-31 là thiết kế đầu dự án, không thay báo cáo US-21 |

## 4. Dependencies và trust boundaries

| Quan hệ | Đầu vào cần bàn giao | Ảnh hưởng khi thiếu |
|---|---|---|
| EPIC-01 → 03 | ABI/Event/create lookup/historical Snapshot, quote guard; BPG-2–5, D06.6/D07 manifest | Chưa tích hợp contract thực |
| EPIC-02 → 01/03 | Token/NFT ABI/address qua manifest, count/tier/BPS/enumeration/tokenURI; BPG-11–14 | Quy tắc units/tier đã chốt; thiếu artifact/ABI/mapping để tích hợp |
| EPIC-03 → 04 | Invoice data và payment đã xác minh; BPG-15/17 | Chưa tạo/link tài liệu và Receipt đúng |
| EPIC-04 → 03 | Document API/schema, ma trận quyền, ký ví/CID; BPG-19–22 | Chưa tích hợp xem/tải/lịch sử tài liệu |
| EPIC-03 → 05/06 | DApp/API và bằng chứng hash/trạng thái/lỗi | Chưa kiểm thử/demo thực tế |
| BPG-31 / BPG-32 → các Epic | Stack và DB/security principle đã Accepted, đã đọc mô tả/comment Jira môi trường | Topology/version/schema/RPC/URLs/secret procedure chưa bàn giao/Verified |

Browser/request/cache là đầu vào chưa xác minh. Gateway được chọn từ cấu hình tin cậy tối thiểu một, gateway_id ánh xạ chain/address; giữ nguyên gateway của invoice qua create/read/approve/pay/withdraw/refresh, không dùng địa chỉ client tự khai làm gateway tin cậy. Contract thực thi tiền/quyền rút; Web3.py xác minh receipt/log đúng chain/address/identity trước dữ liệu payment. Không coi số gateway là số thread hoặc mở đa chain/cân bằng tải/deploy thêm contract.

D07: nguồn cấu hình là manifest chung versioned, ABI từ source biên dịch tương ứng deployment; producer EPIC-01/02 phối hợp BPG-32, EPIC-03 chỉ tiêu thụ/đối chiếu. Gateway dùng chung MyUSD/Collection và phải được cấp MINTER_ROLE trước dùng. Quy trình/evidence tại Integration §12; chưa nhận manifest thực không tự điền artifact hoặc địa chỉ. NFT image IPFS không nằm trên đường payment; tokenURI/tier on-chain không phụ thuộc ảnh tải thành công. Khác với mã hóa/quyền tài liệu private của EPIC-04.

SIWE xác thực ví/domain/URI/chain/time/nonce một lần, consume tránh đua; phiên gắn ví và kiểm quan hệ từng resource trước giải mã. Đổi ví/logout/hết phiên không kế thừa quyền ví cũ; auth signature không phải payment. Backend EPIC-04 mã hóa tài liệu riêng tư AES-256-GCM trước IPFS, key 32 byte ổn định qua restart/sao lưu riêng và nonce mới mỗi lần; không lộ key qua frontend/Git/IPFS/API công khai. CID/NFT không chứng minh quyền. EPIC-03 chỉ tích hợp UI/Document API. Ma trận quyền và lifecycle key canonical ở [Integration §10](integration-contracts.md#10-siwe-quyền-theo-resource-và-mã-hóa), secret procedure/TTL/library/envelope vẫn TBD.

## 5. Chất lượng, vận hành và quyết định còn mở

| Yêu cầu nguồn | Thành phần đáp ứng trong thiết kế | Giới hạn |
|---|---|---|
| BPG-17 AC03–04; BPG-33/34 | Verifier + PostgreSQL; identity/Event key riêng; canonical Receipt unique/not-null/atomic hoặc khóa và ACK sau mapping bền | Schema/locking/lease/retry cụ thể TBD Q-06; không hứa upload physical exactly-once |
| BPG-18 AC01–04 | UI tách trạng thái, hash/explorer, đọc lại khi refresh | Chưa chốt lỗi wire/API hoặc tx lookup Q-04/07 |
| BPG-22/35 | SIWE/chống replay, quyền từng resource, AES key ổn định có backup | Matrix và nguyên tắc key Accepted; fields/TTL/session/envelope/secret procedure TBD Q-08 |
| EPIC-04 BR02; BPG-34 | EPIC-03 chủ trì lookup/retry cùng identity, EPIC-04 canonical result; payment không phụ thuộc IPFS | Exact retry/timeout/cleanup TBD; không bắt buộc retry 3 lần |
| EPIC-05 mục hoàn thành | Bằng chứng testnet và demo mục tiêu 0 lỗi, rubric tối đa 1 | Đây không phải SLA production; không có NFR throughput/latency/SLA trong nguồn |

**Accepted design:** stack/DB/security, hai đường đọc, identity/handoff/recovery đã có nguồn; không để lại dưới nhãn Proposed cũ. **TBD execution:** xem [integration §7](integration-contracts.md#7-review-validation-và-các-vấn-đề-cần-xác-nhận). PostgreSQL là kho index/progress và mapping, không source of truth cho Paid. ACK muộn sau durable mapping làm tăng dependency/khôi phục khi mất response nhưng bảo vệ một Receipt chính thức. Key backend ổn định cho phép đọc tài liệu qua restart; mất key mất khả năng giải mã. Không tuyên bố SLA production hoặc runtime đã đạt.

Hosting/version/topology vật lý/process listener, config RPC/DB/secrets và artifact version vẫn TBD. BPG-32 cần hướng dẫn DB tái lập và secret/backup placeholder nhưng lần này không sửa config hoặc setup. Read-only code inspection: FastAPI /health, React/Vite scaffold, Hardhat Counter; chưa thấy integration PostgreSQL/SIWE/Receipt/PaymentGateway trong code đã đọc. Không cài dependency/test/deploy trong lần cập nhật tài liệu.
