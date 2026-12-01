# [US-12] Transaction Status & Error Handling – Trạng thái giao dịch

## 1. User Story

Là người dùng, tôi muốn thấy trạng thái và lỗi giao dịch rõ ràng để biết hóa đơn đã thanh toán thành công hay chưa.

## 2. Mô tả chức năng

Frontend hiển thị riêng trạng thái hóa đơn (Unpaid, Paid, Withdrawn) và trạng thái giao dịch (Pending, thành công, thất bại/từ chối). Dữ liệu đồng bộ từ contract/Web3.py, hiển thị Transaction Hash khi có và cho phép tra cứu lại.

## 3. Flow

1. Người dùng gửi yêu cầu tạo/thanh toán/rút tiền.
2. Giao diện hiển thị Pending khi chờ xác nhận.
3. Listener hoặc truy vấn receipt xác minh kết quả giao dịch và đọc trạng thái hóa đơn từ Blockchain; Pending không đồng nghĩa Paid.
4. Người dùng xem thông báo thành công/thất bại và liên kết explorer.

## 4. Acceptance Criteria

* **AC01:** Trạng thái hiển thị không đánh đồng Pending với Paid.
* **AC02:** Giao dịch thành công có Transaction Hash và trạng thái khớp blockchain.
* **AC03:** Các lỗi revert, từ chối ví, sai mạng và RPC được thông báo dễ hiểu.
* **AC04:** Refresh trang vẫn lấy lại trạng thái on-chain đúng, không thanh toán lặp.

