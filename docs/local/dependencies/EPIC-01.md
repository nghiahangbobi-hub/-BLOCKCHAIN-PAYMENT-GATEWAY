# EPIC-01 | Smart Contract & Payment Core

## Mục tiêu

Xây dựng và triển khai Smart Contract Solidity xử lý vòng đời hóa đơn và dòng tiền cho Blockchain Payment Gateway.

## Mô tả

Hệ thống cho phép Merchant tạo hóa đơn (`createInvoice()`), Customer thanh toán hóa đơn (`payInvoice()`), và Merchant rút khoản tiền đã nhận (`withdrawFunds()`). Smart Contract phải thực thi ít nhất hai ràng buộc cốt lõi: số dư và allowance MyUSD đủ để thanh toán số tiền phải trả sau chiết khấu (chỉ thu đúng số tiền phải trả) và chỉ Merchant sở hữu hóa đơn mới được rút tiền.

## Phạm vi (4 User Stories)

* US-01: Create Invoice – Tạo hóa đơn.
* US-02: Pay Invoice – Thanh toán hóa đơn.
* US-03: Withdraw Funds – Rút tiền.
* US-04: Deploy & Test Smart Contract – Triển khai và kiểm thử trên Ethereum testnet.

## Hoàn thành khi

Ba nghiệp vụ được kiểm thử thành công trên testnet; hai ràng buộc logic được chứng minh bằng test case; có địa chỉ hợp đồng, transaction hash và minh họa chức năng phục vụ báo cáo.

Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`, Tiêu chí 1; `Rubik.xlsx`, tiêu chí Xây dựng & Triển khai Hợp đồng thông minh (10 điểm).

## Business Rules

* **BR01:** Hệ thống hoạt động trên Ethereum Sepolia Testnet.
* **BR02:** Hóa đơn có Invoice ID duy nhất, Order ID không trùng trong cùng Merchant, số tiền lớn hơn 0 và địa chỉ Merchant không thay đổi sau khi tạo.
* **BR03:** Vòng đời hóa đơn là Unpaid → Paid → Withdrawn. Không chỉnh sửa, xóa, hủy hoặc thanh toán trùng hóa đơn.
* **BR04:** Phí dịch vụ 0%. Người thực hiện giao dịch chịu phí gas bằng ETH.
* **BR05:** Chỉ Merchant sở hữu hóa đơn được rút toàn bộ số tiền thực thu một lần sau khi thanh toán thành công.

## Output / Deliverables

### A. Sản phẩm bàn giao theo User Story

* **US-01 / BPG-2 – Create Invoice:** Chức năng createInvoice(); dữ liệu hóa đơn truy vấn được gồm invoiceId duy nhất, Order ID, địa chỉ ví Merchant, số tiền gốc, trạng thái Unpaid; bằng chứng tạo hóa đơn thành công qua dữ liệu hoặc Event.
* **US-02 / BPG-3 – Pay Invoice:** Chức năng payInvoice(); dữ liệu thanh toán gồm invoiceId, địa chỉ Customer, số tiền thực thu sau chiết khấu, trạng thái Paid, Event InvoicePaid và Transaction Hash để đối chiếu. Không thu allowance dư.
* **US-03 / BPG-4 – Withdraw Funds:** Chức năng withdrawFunds(); Merchant nhận toàn bộ MyUSD thực thu một lần, phí dịch vụ 0%; trạng thái Withdrawn, số tiền còn được rút bằng 0 và Event hoặc Transaction Hash xác minh.
* **US-04 / BPG-5 – Deploy & Test:** Source code PaymentGateway, ABI, Contract Address trên Sepolia, kết quả kiểm thử thành công/thất bại, minh chứng ba nghiệp vụ chính và giải thích các ràng buộc trong Smart Contract.

### B. Output cung cấp cho Epic khác

* **Cho EPIC-02 (BPG-6):** Interface PaymentGateway, dữ liệu invoiceId, Customer, giá gốc và số tiền phải trả/thực thu; điểm tích hợp transferFrom, kiểm tra ưu đãi và mint NFT theo kết quả thanh toán. Thống nhất cùng EPIC-02 trước khi triển khai tích hợp.
* **Cho EPIC-03 (BPG-7):** ABI, Contract Address, network Sepolia; chữ ký hàm createInvoice/payInvoice/withdrawFunds, interface đọc hóa đơn và số tiền phải trả, cấu trúc trạng thái, Event InvoicePaid và cách nhận biết giao dịch thành công/thất bại.
* **Cho EPIC-04 (BPG-8), qua EPIC-03:** Dữ liệu hóa đơn và thanh toán có thể xác minh từ Blockchain: invoiceId, Merchant, Customer thực tế thanh toán, giá gốc, chiết khấu, số tiền thực trả, trạng thái và Transaction Hash. Đủ để tạo biên lai và đối chiếu quyền truy cập; trường nào không có trong Event được đọc từ dữ liệu on-chain tương ứng.
* **Cho EPIC-05/06:** Contract Address, Transaction Hash, kết quả test và giải thích logic để kiểm thử tích hợp, demo và báo cáo.

### C. Bàn giao sớm và xác nhận

Bàn giao trước interface, schema hóa đơn/trạng thái và Event InvoicePaid theo BPG-31 để EPIC-02/03/04 phát triển với dữ liệu mock. Sau deploy, cập nhật ABI và địa chỉ contract thực tế trên Sepolia, kèm hướng dẫn gọi và minh chứng. Output hoàn thành được đối chiếu với BR/AC hiện hành; không bắt buộc thêm Event/hàm có tên cụ thể ngoài yêu cầu đã chốt nếu interface tương đương đáp ứng được nhu cầu tích hợp.

## On Hold – Yêu cầu tạm hoãn

Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.

* BPG-2: Giới hạn Order ID 1–50 ký tự, tập ký tự cho phép, số tiền hóa đơn từ 0,01 đến 1.000.000 MYUSD và giới hạn độ chính xác đầu vào.
* BPG-3: Cấm Merchant tự thanh toán, kiểm soát gian lận đa ví.
* BPG-4: Rút từng phần/hàng loạt, phí tùy chỉnh, hoàn tiền và tranh chấp, escrow có điều kiện.
* BPG-5: Verify source code trên Etherscan, yêu cầu cố định 21 test case.
* Toàn dự án: Mainnet, tiền thật, tích hợp fiat/exchange.

