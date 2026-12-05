# [US-09] Merchant Dashboard & Payment Link/QR – Trang người bán

## 1. User Story

Là Merchant, tôi muốn quản lý hóa đơn, tạo QR hoặc đường dẫn thanh toán để gửi cho Customer.

## 2. Mô tả chức năng

Xây dựng Merchant Dashboard hiển thị hóa đơn và trạng thái; Merchant nhập mã đơn hàng và danh sách mặt hàng để tính tổng tiền, tạo hóa đơn bằng createInvoice() và chia sẻ link/QR dẫn đến đúng invoiceId. Chức năng rút tiền chỉ dành cho Merchant sở hữu hóa đơn đã Paid và chưa rút.

## 3. Flow

1. Merchant kết nối ví và mở Dashboard.
2. Nhập mã đơn hàng, mặt hàng, số lượng và đơn giá; kiểm tra tổng giá trị mặt hàng khớp số tiền hóa đơn rồi ký giao dịch tạo hóa đơn.
3. Sau giao dịch thành công, Dashboard hiển thị invoiceId, trạng thái Unpaid, link hoặc mã QR tương ứng.
4. Merchant xem hóa đơn của mình và rút tiền nếu đủ điều kiện theo BR của EPIC-01.

## 4. Acceptance Criteria

* **AC01:** Merchant tạo được hóa đơn qua Dashboard và gửi giao dịch on-chain; tổng giá trị các mặt hàng (số lượng × đơn giá) phải khớp số tiền hóa đơn.
* **AC02:** Link/QR chứa đúng tham chiếu hóa đơn và mở được Checkout tương ứng.
* **AC03:** Dashboard đọc, hiển thị chính xác trạng thái và số tiền từ contract.
* **AC04:** Chỉ ví Merchant hợp lệ được thực hiện rút tiền qua UI; sai quyền được xử lý rõ ràng.

