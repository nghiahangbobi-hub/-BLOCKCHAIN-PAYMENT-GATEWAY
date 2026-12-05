# EPIC-03 | Frontend DApp & Web3 Integration

## Mục tiêu

Xây dựng Merchant Dashboard và Customer Checkout, kết nối ví và đồng bộ trạng thái thanh toán từ Blockchain.

## Mô tả

Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.

## Phạm vi (4 User Stories)

* US-09: Merchant Dashboard & Payment Link/QR
* US-10: Checkout Page & MetaMask
* US-11: Web3.py Payment API & Event Listener
* US-12: Transaction Status & Error Handling

## Hoàn thành khi

Giao diện demo ba nghiệp vụ on-chain createInvoice, payInvoice, withdrawFunds, đọc dữ liệu và hiển thị trạng thái. Ứng dụng chỉ xác nhận Paid sau khi xác minh giao dịch thành công; luồng demo ổn định, bảo vệ dữ liệu nhạy cảm nếu phát sinh.

Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 2 (10 điểm).

## Business Rules

* **BR01:** Người dùng kết nối và ký giao dịch bằng MetaMask. Không thu thập Private Key hoặc Seed Phrase.
* **BR02:** Blockchain là nguồn dữ liệu chính. Web3.py đồng bộ trạng thái dựa trên giao dịch đã được xác minh thành công.

## Output / Deliverables

### A. Sản phẩm bàn giao theo User Story

* **US-09 / BPG-15 – Merchant Dashboard:** Giao diện kết nối ví, nhập Order ID và danh sách mặt hàng (số lượng, đơn giá), tính tổng tiền, tạo hóa đơn on-chain; hiển thị invoiceId, số tiền/trạng thái, Payment Link hoặc QR dẫn đúng Checkout; chức năng rút tiền cho Merchant có quyền.
* **US-10 / BPG-16 – Checkout & MetaMask:** Trang Checkout đọc đúng hóa đơn, giá gốc, chiết khấu, số tiền phải trả và trạng thái; kết nối MetaMask, approve khi cần và ký payInvoice; thông báo lỗi rõ ràng. Không thu thập Private Key/Seed Phrase.
* **US-11 / BPG-17 – Web3.py Payment API & Event Listener:** Source code Payment API đọc hóa đơn/trạng thái từ Sepolia; listener xử lý receipt/log InvoicePaid của đúng contract, xác minh invoiceId và giao dịch thành công; dữ liệu thanh toán đã xác minh cho các module khác; xử lý Event lặp không tạo hành động/biên lai trùng.
* **US-12 / BPG-18 – Transaction Status & Error Handling:** Giao diện trạng thái hóa đơn Unpaid/Paid/Withdrawn tách khỏi trạng thái giao dịch Pending/thành công/thất bại; Transaction Hash khi có, liên kết explorer, thông báo lỗi và đồng bộ lại khi refresh.

### B. Output cung cấp cho Epic khác

* **Cho EPIC-01 (BPG-1):** Luồng UI gọi createInvoice/payInvoice/withdrawFunds theo ABI đã thống nhất; dữ liệu đầu vào tạo hóa đơn gồm Order ID, tổng tiền hợp lệ và ví ký giao dịch. Kết quả được đọc lại từ Blockchain, không tự gán Paid.
* **Cho EPIC-02 (BPG-6):** Luồng kết nối ví, đọc balance/allowance và trạng thái sở hữu NFT, approve cho đúng PaymentGateway và thanh toán theo số tiền Smart Contract xác định.
* **Cho EPIC-04 (BPG-8):** Dữ liệu Digital Invoice gồm Order ID, danh sách mặt hàng, số lượng, đơn giá, tổng tiền và tham chiếu invoiceId/Merchant để liên kết CID; luồng truyền tham chiếu hóa đơn và ví cho truy xuất tài liệu. Sau khi xác minh thanh toán, chuyển dữ liệu invoiceId, Merchant, Customer, giá gốc, chiết khấu, số thực trả và Transaction Hash từ Blockchain cho module Receipt; chỉ kích hoạt tạo biên lai khi giao dịch hợp lệ. Phối hợp EPIC-04 về giao diện lịch sử, xem/tải tài liệu và xác thực chữ ký ví.
* **Cho EPIC-05/06:** DApp chạy được, luồng demo Merchant/Customer, API và minh chứng giao dịch/trạng thái/lỗi.

### C. Bàn giao sớm và xác nhận

Bàn giao trước API contract (request, response, lỗi và cấu trúc dữ liệu thanh toán đã xác minh), schema Digital Invoice và quy ước tích hợp listener/Receipt theo BPG-31. Có thể phát triển UI bằng mock ABI/API rồi thay bằng ABI, địa chỉ và API thực khi EPIC-01/02/04 bàn giao. Tên endpoint và schema chi tiết do nhóm thống nhất, không phải AC mới. EPIC-03 phụ trách xác minh/dữ liệu thanh toán; EPIC-04 phụ trách tạo, bảo vệ và truy xuất tài liệu.

## On Hold – Yêu cầu tạm hoãn

Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.

* BPG-15: Search, filter, pagination, tải QR PNG, dashboard thống kê nâng cao.
* BPG-16: Tối ưu Checkout và trải nghiệm nâng cao.
* BPG-17: Bắt buộc đúng 2 confirmations, checkpoint/backfill và xử lý reorg nâng cao.
* BPG-18: Lịch sử giao dịch chi tiết, hiển thị phí gas, xử lý giao dịch dropped/replaced nâng cao.

