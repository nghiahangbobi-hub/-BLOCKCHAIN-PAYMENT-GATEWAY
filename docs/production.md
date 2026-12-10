# GameVault production local

Trang chủ mở cửa hàng. Link hóa đơn mở Customer. Merchant và Customer tái sử dụng luồng thanh toán và phục hồi giao dịch trên GitHub main. Phiên SIWE dùng chung giữa Operations và Document API.

1. Trong frontend, chạy npm ci và npm run build.
2. Điền backend/.env từ mẫu cài đặt và một manifest Sepolia đã đối soát. Đặt APP origin qua AUTH_DOMAIN và AUTH_URI, cấu hình PostgreSQL, Pinata và khóa AES. INVOICE_VND_RATE là tỷ giá tham khảo mà backend chụp lúc chuẩn bị ký.
3. Nếu bản local cũ đã có bảng bpg_invoice_drafts với cấu trúc khác, tạo schema PostgreSQL riêng trước khi khởi tạo. Chạy python -m app.payment_store, python -m app.check_production --rpc, rồi python -m app.production từ backend.
4. Trong hai tiến trình riêng, dùng cùng cấu hình để chạy python -m app.watch_payments --from-block với block Gateway trong manifest, và python -m app.document_receipts.

Merchant kiểm tra dữ liệu trước khi ký. Theo quy tắc trên GitHub, mỗi dòng tài khoản game có số lượng 1 và hóa đơn có thể có nhiều dòng. Sau khi xác minh giao dịch tạo, hệ thống lấy snapshot từ dữ liệu Operations để mã hóa và lưu Invoice. Nếu IPFS lỗi, bấm Lưu tài liệu hóa đơn để thử lại cùng ID. Customer có thể mở PDF từ lịch sử khi worker đã xử lý. Chỉ ký khi dùng đúng địa chỉ localhost đã cấu hình và ví đang trên Sepolia.
