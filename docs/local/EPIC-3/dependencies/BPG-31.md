# [TASK] Define Tech Stack & System Architecture – Thống nhất công nghệ và kiến trúc

## Mục tiêu

Thống nhất công nghệ và hợp đồng giao tiếp giữa 4 thành phần trước khi các thành viên phát triển song song. Task độc lập, phục vụ EPIC-01 đến EPIC-04.

## Công việc cần thực hiện

* Chốt tech stack phù hợp đề tài: Solidity/Hardhat/OpenZeppelin; React/Vite/ethers.js; Python/FastAPI/Web3.py; IPFS/Pinata; Ethereum Sepolia (đây là stack đề xuất, cần cả nhóm thống nhất).
* Vẽ sơ đồ kiến trúc: Merchant/Customer → Frontend/MetaMask → PaymentGateway/Token/NFT; backend Event Listener → Receipt PDF/IPFS.
* Định nghĩa interfaces và dữ liệu chung: `invoiceId`, số tiền/decimals, ABI & contract addresses, `createInvoice()`, `payInvoice()`, `withdrawFunds()`, `InvoicePaid`, JSON hóa đơn/receipt, CID và API.
* Đồng bộ quy tắc nghiệp vụ với 17 BR tại các Epic và 100 AC tại Story; sử dụng BR/AC hiện hành làm chuẩn, không đưa yêu cầu On Hold vào phạm vi MVP.
* Thống nhất trách nhiệm tích hợp của từng thành viên, cách lưu tài liệu và cập nhật thay đổi.

## Acceptance / Definition of Done

* **DoD01:** Có danh sách stack đã được 4 thành viên đồng ý.
* **DoD02:** Có sơ đồ kiến trúc và luồng thanh toán tổng quan trong repository/tài liệu nhóm.
* **DoD03:** Có bản mô tả contract interface, event, API, schema và quy tắc quan trọng đủ để các phần phát triển độc lập.
* **DoD04:** Các thành viên đã review, thống nhất phiên bản giao diện chung và biết đầu mối hỗ trợ.

**Phân biệt:** Đây là tài liệu thiết kế đầu dự án, không thay thế US-21 (báo cáo kiến trúc cuối kỳ).

## Quy ước tích hợp MVP

* **Smart Contract (BPG-1):** Sepolia; Invoice ID duy nhất, Order ID duy nhất theo Merchant, số tiền > 0, Merchant cố định; Unpaid → Paid → Withdrawn. Không sửa/xóa/hủy hoặc thanh toán trùng. Chỉ Merchant sở hữu được rút toàn bộ tiền thực thu một lần, phí dịch vụ 0%, gas bằng ETH do người gửi trả.
* **Token/NFT (BPG-6):** MyUSD ERC-20 thử nghiệm; balance và allowance phải đủ, transferFrom đúng số tiền phải trả, không thu allowance dư. Giảm 10% nếu đã sở hữu NFT trước thanh toán, không cộng dồn; Round Half Up đến 2 chữ số thập phân. Mint một NFT cho mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD.
* **Frontend/Web3.py (BPG-7):** MetaMask ký giao dịch; không thu private key/seed phrase. Dashboard tạo hóa đơn có tổng mặt hàng khớp số tiền, link/QR dẫn đến Checkout. Blockchain là nguồn chính; Web3.py xác minh giao dịch thành công trước khi ứng dụng cập nhật Paid; phân biệt trạng thái giao dịch và hóa đơn.
* **IPFS/RBAC (BPG-8):** Invoice JSON, Merchant Profile, Receipt PDF liên kết đúng CID. Backend tự động tạo một biên lai chính thức sau thanh toán thành công, có giá gốc, chiết khấu, số thực trả, transaction hash; mã hóa trước upload. Lỗi IPFS không đảo ngược thanh toán. Checkout được đọc dữ liệu công khai cần thiết; tài liệu riêng tư yêu cầu xác minh chữ ký ví và quyền theo tài nguyên.
* **Giao tiếp giữa các module cần thống nhất:** ABI, contract addresses, hàm createInvoice/payInvoice/withdrawFunds, dữ liệu đọc hóa đơn và số phải trả, event InvoicePaid, schema Invoice/Receipt/Profile, CID mapping, API xác thực và truy xuất tài liệu. Thiết kế interface chi tiết do nhóm thống nhất, không phát sinh chức năng ngoài BR/AC.
* **Mặc định kỹ thuật đề xuất, chưa xác nhận cả nhóm:** Solidity/Hardhat/OpenZeppelin, React/Vite/ethers.js, FastAPI/Web3.py, Pinata, AES-256-GCM; MyUSD 18 decimals, nguồn cung ban đầu 10 triệu, cấp thử nghiệm 10.000 MYUSD mỗi ví Customer. Các thông số này không phải AC mới.
* **On Hold:** Tham chiếu mục On Hold tại BPG-1, BPG-6, BPG-7, BPG-8, BPG-9, BPG-10; không bắt buộc triển khai hoặc nghiệm thu trong MVP. BPG-32 tiếp tục phụ trách môi trường.

Lưu ý: Các quy tắc nghiệp vụ đã chốt; việc cả 4 thành viên thống nhất stack, interface và hoàn thành DoD vẫn cần được xác nhận thực tế.
