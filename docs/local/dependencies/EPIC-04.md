# EPIC-04 | IPFS Storage & Access Control

## Mục tiêu

Lưu và truy xuất hóa đơn/biên lai/tài liệu người bán bằng IPFS, đồng thời áp dụng RBAC bảo vệ quyền xem tài nguyên.

## Mô tả

Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.

## Phạm vi (4 User Stories)

* US-13: Upload Digital Invoice & Merchant Profile
* US-14: Generate & Upload Payment Receipt PDF
* US-15: Retrieve Invoice & Receipt From IPFS
* US-16: Role-Based Access & Sensitive Data Protection

## Hoàn thành khi

IPFS chứa đủ ba loại dữ liệu: Invoice JSON, Receipt PDF, Merchant Profile; demo upload và retrieve; có kiểm soát quyền theo vai trò và mã hóa dữ liệu nhạy cảm trước khi đưa lên IPFS.

Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 3 (10 điểm).

## Business Rules

* **BR01:** Digital Invoice, Payment Receipt và Merchant Profile phải liên kết đúng tài nguyên thông qua CID.
* **BR02:** Mỗi hóa đơn thanh toán thành công có một biên lai chính thức. Lỗi IPFS không làm thay đổi kết quả thanh toán Blockchain.
* **BR03:** Dữ liệu nhạy cảm phải được mã hóa trước khi lưu lên IPFS. Không công khai khóa giải mã.
* **BR04:** Quyền truy cập tài nguyên riêng tư được xác định dựa trên quyền sở hữu ví, vai trò và quan hệ với tài nguyên.

## Output / Deliverables

### A. Sản phẩm bàn giao theo User Story

* **US-13 / BPG-19 – Upload Digital Invoice & Merchant Profile:** Digital Invoice JSON chứa mặt hàng, số lượng, đơn giá; Merchant Profile chứa thông tin nhận diện và chính sách hoàn tiền. Chức năng upload IPFS, CID hợp lệ và mapping CID đúng invoiceId/Merchant; truy xuất đúng nội dung, không lưu dữ liệu cá nhân nhạy cảm dưới dạng plaintext.
* **US-14 / BPG-20 – Generate & Upload Receipt:** Module tự động tạo Payment Receipt PDF từ giao dịch đã xác minh thành công, chứa tối thiểu invoiceId, giá gốc, chiết khấu, số thực trả và Transaction Hash. PDF được mã hóa trước upload, có Receipt CID và mapping đúng hóa đơn. Mỗi hóa đơn thanh toán thành công có một biên lai chính thức; Event lặp không tạo bản sao; lỗi IPFS không đảo ngược thanh toán.
* **US-15 / BPG-21 – Retrieve Documents:** Chức năng/API đọc đúng CID, truy xuất Invoice JSON, Receipt PDF, Merchant Profile; giải mã khi có quyền, hỗ trợ xem/tải PDF và lịch sử hóa đơn của Customer thực tế đã thanh toán; thông báo lỗi thiếu CID/file hoặc tải thất bại.
* **US-16 / BPG-22 – RBAC & Sensitive Data Protection:** Ma trận quyền Merchant/Customer theo từng tài nguyên; cơ chế xác minh chữ ký sở hữu ví, kiểm tra quan hệ với hóa đơn, mã hóa/giải mã và từ chối truy cập trái phép. Có minh chứng truy cập được phép/bị từ chối và không thể đọc plaintext nhạy cảm chỉ bằng CID; không công khai khóa giải mã.

### B. Output cung cấp cho Epic khác

* **Cho EPIC-03 (BPG-7):** Document API/Interface cho upload Invoice/Profile, truy xuất thông tin được phép công khai trước thanh toán, xem lịch sử và tải biên lai theo quyền; CID hoặc tham chiếu tài nguyên, kết quả truy xuất, trạng thái có/không có biên lai và thông báo lỗi. Quy ước request/response, xác thực chữ ký ví, permission denied và dữ liệu tài liệu đã giải mã chỉ cung cấp cho người có quyền.
* **Phối hợp EPIC-01/03:** Quy ước mapping invoiceId/Merchant với Invoice CID, Receipt CID và Profile CID. Nhận dữ liệu on-chain đã xác minh để tạo Receipt, đối chiếu Merchant sở hữu và Customer đã thanh toán. Không yêu cầu PaymentGateway chờ upload IPFS mới được Paid hoặc Withdrawn.
* **Cho EPIC-05/06:** Ba loại tài liệu mẫu, CID và minh chứng upload/retrieve, PDF mở được có Transaction Hash, kết quả kiểm thử mã hóa/RBAC, xử lý Event lặp và lỗi IPFS; không đưa secret hoặc khóa giải mã vào minh chứng.

### C. Bàn giao sớm và xác nhận

Bàn giao trước schema Invoice/Profile/Receipt, quy ước CID mapping, ma trận quyền và Document API contract để EPIC-03 tích hợp với mock data. Sau khi triển khai, cung cấp API hoạt động và CID mẫu trên IPFS cùng hướng dẫn kiểm thử theo quyền. Vị trí lưu mapping, tên endpoint và kỹ thuật triển khai cụ thể thống nhất theo BPG-31; không bổ sung nghiệp vụ ngoài BR/AC.

## On Hold – Yêu cầu tạm hoãn

Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.

* BPG-19: Ràng buộc độ dài từng trường dữ liệu và quản lý phiên bản hồ sơ nâng cao.
* BPG-20: Retry tự động đúng 3 lần, trạng thái Receipt chi tiết.
* BPG-21: Search/filter/pagination lịch sử.
* BPG-22: Thời hạn nonce 5 phút/session 60 phút cố định, quản lý và xoay vòng khóa nâng cao. Xác thực quyền sở hữu ví, chống phát lại chữ ký, bảo vệ khóa và RBAC cơ bản vẫn thuộc MVP.

