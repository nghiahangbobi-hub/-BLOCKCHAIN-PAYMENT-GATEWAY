# [US-11] Web3.py Payment API & Event Listener – API và sự kiện

## 1. User Story

Là Developer, tôi muốn Web3.py kết nối PaymentGateway và theo dõi InvoicePaid để đồng bộ kết quả on-chain với ứng dụng.

## 2. Mô tả chức năng

Xây dựng API đọc thông tin hóa đơn/trạng thái và Event Listener đọc transaction receipt hoặc logs của Smart Contract. Backend chỉ đánh dấu thanh toán sau khi xác nhận giao dịch thành công.

## 3. Flow

1. Frontend yêu cầu dữ liệu hóa đơn từ Payment API.
2. Web3.py đọc contract qua Ethereum RPC.
3. Sau khi Customer gửi giao dịch, listener lấy receipt/log InvoicePaid.
4. Backend kiểm tra đúng contract, invoiceId và giao dịch thành công.
5. API trả trạng thái để Dashboard/Checkout cập nhật.

## 4. Acceptance Criteria

* **AC01:** API đọc được thông tin hóa đơn và trạng thái từ blockchain.
* **AC02:** Listener nhận, phân tích đúng Event InvoicePaid của contract đã triển khai.
* **AC03:** Không ghi nhận Paid đối với giao dịch pending, failed hoặc không thuộc contract.
* **AC04:** Xử lý lại một Event không tạo biên lai/hành động trùng (idempotency).

