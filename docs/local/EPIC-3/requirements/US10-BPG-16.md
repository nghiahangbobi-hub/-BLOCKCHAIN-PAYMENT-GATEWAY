# [US-10] Checkout Page & MetaMask – Trang thanh toán

## 1. User Story

Là Customer, tôi muốn mở trang Checkout, xem hóa đơn và ký thanh toán qua MetaMask để trả tiền cho Merchant.

## 2. Mô tả chức năng

Trang Checkout hiển thị mã đơn, Merchant, số tiền, giảm giá nếu có và trạng thái hóa đơn. Kết nối MetaMask để thực hiện approve (ERC-20) và payInvoice.

## 3. Flow

1. Customer mở link/QR hóa đơn.
2. Trang tải thông tin hóa đơn từ contract và kiểm tra trạng thái; chỉ hóa đơn tồn tại, Unpaid được thanh toán.
3. Customer kết nối MetaMask, xem số tiền phải trả sau chiết khấu theo Smart Contract và cấp quyền MyUSD nếu allowance chưa đủ.
4. Customer nhấn Pay Now và ký giao dịch.
5. Trang theo dõi kết quả; chỉ xác nhận Paid khi giao dịch thành công.

## 4. Acceptance Criteria

* **AC01:** Checkout đọc được dữ liệu hóa đơn trực tiếp từ blockchain.
* **AC02:** Chỉ cho phép thanh toán hóa đơn tồn tại và có trạng thái Unpaid; hiển thị đúng số tiền phải trả sau chiết khấu theo Smart Contract.
* **AC03:** MetaMask xác nhận giao dịch, frontend không thu thập private key hoặc seed phrase.
* **AC04:** Nếu từ chối ký, sai mạng hoặc không đủ số dư, trang báo lỗi rõ ràng mà không đánh dấu Paid.

