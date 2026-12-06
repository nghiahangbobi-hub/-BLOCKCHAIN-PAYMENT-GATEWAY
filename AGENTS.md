# Repository Guidelines

## Phạm vi hiện tại của người dùng: EPIC-01

Theo yêu cầu người dùng, chỉ làm việc và push lên codex/bpg-backend. Không tự tạo/push nhánh phụ cho các phần triển khai tiếp theo. Nhánh codex/bpg-epic01-core đã được ghép đầy đủ và không còn dùng.

Người dùng phụ trách EPIC-01 Smart Contract & Payment Core, BPG-2 đến BPG-5. Đã cho phép đưa lõi hóa đơn vào codex/bpg-backend. Các mục EPIC-03 bên dưới là hướng dẫn phần backend đã có, không đổi ownership của người dùng sang EPIC-03. Không mở rộng sang giao diện.

Đọc contracts/EPIC01.md và contracts/AGENTS.md trước khi sửa contract. Giữ rõ InvoiceRegistry tạo/đọc, PaymentGatewayCore abstract và test harness. Không triển khai harness làm Gateway thật. Chuyển token, quote/expectedPaidRaw, mint và reentrancy cần tích hợp/test với interface EPIC-02. Kết quả local không chứng minh nghiệm thu Sepolia.

## Quyết định hiện hành đọc ngày 05/12/2026

Mục [EPIC02-D01-D07 | 04/12/2026] trong BPG-31/6/1/7/8/17 của Trần Hồng Phúc thay các điểm khác biệt ở tài liệu lịch sử bên dưới. MyUSD có 2 decimals, API decimal string, DB NUMERIC scale 2. Hạng theo balanceOf trước payment: 0 NFT/0%, 1–2/10%, 3–4/15%, từ 5/20%. Soulbound cấm transfer/burn. NFT mint khi thực trả >10000 raw, dùng lần sau. expectedPaidRaw và payment/mint nguyên tử, manifest chung và ABI/schema mục 6.6 còn cần bàn giao. Xem requirement.md và TEAMWORK.md để làm việc với nhánh backend. Giữ snapshot cũ để truy vết. Các khẳng định TBD về decimals, điều kiện hạng và soulbound ở phần lịch sử cần đọc theo quyết định mới này.

## Vai trò và phạm vi EPIC-03

Làm việc trong vai trò Software Architect, Blockchain Developer và System Analyst cho EPIC-03/BPG-7:

- **BPG-15:** Merchant Dashboard, createInvoice, link hoặc QR, withdraw.
- **BPG-16:** Checkout, MetaMask, approve khi cần và payInvoice.
- **BPG-17:** Web3.py Payment API, InvoicePaid listener, xác minh và chống trùng.
- **BPG-18:** trạng thái, hash/explorer, lỗi và đồng bộ sau refresh.

Chỉ sửa phần phục vụ task được giao. Không sửa thành phần Epic khác khi chưa được cho phép: PaymentGateway thuộc EPIC-01; Token/NFT thuộc EPIC-02; Receipt/IPFS/mã hóa/RBAC thuộc EPIC-04. `backend/` dùng chung không đồng nghĩa toàn bộ backend thuộc EPIC-03. Khi gặp dependency ngoài phạm vi, nêu đầu mối và điểm cần xác nhận.

## Tài liệu phải đọc trước task

Đọc [EPIC-03](docs/local/requirements/EPIC-03.md) và AC01–AC04 của cả bốn Story: [BPG-15](docs/local/requirements/US09-BPG-15.md), [BPG-16](docs/local/requirements/US10-BPG-16.md), [BPG-17](docs/local/requirements/US11-BPG-17.md), [BPG-18](docs/local/requirements/US12-BPG-18.md).

Đọc [Business Rules](docs/local/business-rules.md), [Architecture](docs/local/architecture/system-architecture.md), [Integration Contracts](docs/local/architecture/integration-contracts.md), [Payment Workflow](docs/local/architecture/payment-workflow.md) và [BPG-31](docs/local/dependencies/BPG-31.md). Đối chiếu dependencies [EPIC-01](docs/local/dependencies/EPIC-01.md), [EPIC-02](docs/local/dependencies/EPIC-02.md), [EPIC-04](docs/local/dependencies/EPIC-04.md), [EPIC-05](docs/local/dependencies/EPIC-05.md), [EPIC-06](docs/local/dependencies/EPIC-06.md).

BR/AC Jira hiện hành là căn cứ. Theo [source register](docs/local/business-rules.md#6-bảng-truy-vết-jira--quyết-định--tài-liệu), [EPIC03-P2-P5] của Trần Hồng Phúc thay phần khác biệt P1; requirements/dependencies local giữ lịch sử. Không tự thêm yêu cầu, sửa snapshot Phase 1–2 hoặc triển khai **On Hold**. Nguồn mới mâu thuẫn thì ghi cả nguồn, chặn riêng phần phụ thuộc và làm rõ; không âm thầm chọn. Accepted/In Progress không chứng minh Implemented/Verified hoặc DoD review hoàn tất.

## Cấu trúc, stack và tích hợp

- `frontend/src/`: scaffold React/Vite; assets tại `src/assets/`, static tại `public/`.
- `backend/app/main.py`: scaffold FastAPI hiện chỉ có `/health`; dependencies gồm Web3.py/pytest.
- `contracts/`: scaffold Hardhat/Solidity/TypeScript, test Counter tại `test/` và `contracts/*.t.sol`; xem `contracts/AGENTS.md` nếu được phép sửa.

Có scaffold không chứng minh nghiệp vụ đã chạy. BPG-31/32 đã chốt Solidity/Hardhat/OpenZeppelin, React/Vite/ethers.js, Python/FastAPI/Web3.py, Sepolia/MetaMask, IPFS/Pinata, PostgreSQL, SIWE và AES-256-GCM backend. Version/hosting, ABI/addresses/RPC, endpoint/schema/types, R cụ thể/decimals/units, điều kiện hạng NFT và thông số vận hành chưa chốt vẫn **TBD**; không dùng mặc định cũ. Tra Q-01–Q-10 trong Integration Contracts, không đóng Q-10 thiếu bằng chứng. Mock không là minh chứng tích hợp thật.

## BR/AC bắt buộc

Tuân thủ đầy đủ nguồn, đặc biệt:

- Tổng mặt hàng khớp invoice; link/QR đúng invoice; chỉ Merchant sở hữu rút theo điều kiện contract (BPG-15).
- Checkout đọc trực tiếp blockchain; chỉ invoice tồn tại/Unpaid được trả; approve đúng Gateway, tiền và discount theo contract (BPG-16; EPIC-02 BR01–04).
- Chỉ công nhận Paid sau xác minh thành công, đúng contract/invoiceId; Event lặp không tạo hành động/Receipt trùng (BPG-17).
- Tách Unpaid/Paid/Withdrawn khỏi trạng thái tx; báo lỗi rõ, có hash/explorer khi có và refresh không trả lặp (BPG-18).
- Receipt chỉ nhận payment đã xác minh; IPFS lỗi không đảo payment hoặc chặn withdraw (EPIC-04 BR01–04).

Cập nhật Accepted tại [Business Rules §7](docs/local/business-rules.md#7-nghiệp-vụphạm-vi-cập-nhật-accepted) và [Integration §8–11](docs/local/architecture/integration-contracts.md#8-identity-adapter-và-nguồn-field): input MyUSD hai chữ số/R snapshot, final rounding/historical; 10%/15%/20% không cộng dồn nhưng điều kiện hạng TBD; identity chain/gateway/invoice; PostgreSQL attempt/progress, canonical Receipt/ACK bền; SIWE/quyền từng resource/AES key ổn định; refresh không tự gửi bốn thao tác. BPG-33/36 thuộc phần EPIC-03; BPG-34/35 không chuyển ownership tài liệu/auth khỏi EPIC-04. Storefront GTA/TFT chỉ giả lập màn hình/dữ liệu, payment testnet vẫn thực.

## Coding, bảo mật và kiểm thử

VIP theo [Business Rules §8](docs/local/business-rules.md#8-làm-rõ-mô-hình-vip-ba-bậc-và-huy-hiệu), Jira BPG-6/13/14 `[EPIC03-P2-P5][VIP]`: mô hình ba bậc/huy hiệu, mức giảm 10%/15%/20% không cộng dồn; phần VIP mới tạm chỉ huy hiệu, không thêm quyền lợi. Một NFT/invoice thành công thực trả >100 MyUSD không tự tăng bậc/thay NFT. Điều kiện lên/chọn hạng, tên bậc, quan hệ NFT–VIP và biểu diễn NFT/metadata/UI vẫn TBD; không tự đặt field/ABI/quy tắc.

Theo style lân cận: JavaScript hai spaces, single quotes, không semicolon; Python bốn spaces. Dùng PascalCase cho component, camelCase cho JS, snake_case cho Python. Frontend dùng ESLint; chưa có formatter chung.

Không thu/log/commit private key, seed, token dịch vụ hoặc khóa giải mã. Dùng `.env.example`; `VITE_*` là công khai. Tích hợp xác thực ví/quyền tài liệu theo EPIC-04, không coi CID là quyền truy cập.

Chạy trong module tương ứng: frontend `npm run dev`, `npm run lint`, `npm run build`; backend `python -m uvicorn app.main:app --reload`, `python -m pytest`. Frontend chưa có test script; backend chưa có suite; không tự đặt coverage bắt buộc. Khi thay đổi hành vi, kiểm thử AC liên quan, gồm lỗi ví/mạng/RPC/revert, Event lặp và refresh. Phân biệt kết quả mock với minh chứng Sepolia; báo checks đã chạy và giới hạn. PR tham chiếu Jira, mô tả thay đổi, checks và TBD còn lại.
