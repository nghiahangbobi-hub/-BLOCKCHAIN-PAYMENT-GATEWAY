# Demo API trên EVM cục bộ

Chạy từ thư mục backend:

```powershell
python -m pip install -r demo/requirements.txt
python -m demo.local_api --port 8012
```

Mở http://127.0.0.1:8012/docs để gọi thử API hoặc http://127.0.0.1:8012/demo/results để xem kết quả đã thực thi.

Demo tự triển khai contract mẫu chỉ xử lý invoice 7, đọc trạng thái từ storage và tạo một giao dịch phát InvoicePaid. API đọc được trạng thái Unpaid trước giao dịch và Paid sau giao dịch. Sự kiện mẫu ghi giá gốc 120 MyUSD, giảm 12 MyUSD, số thực trả 108 MyUSD, với 2 decimals. Các con số này là dữ liệu fixture để kiểm thử đường đọc lịch sử, chưa chứng minh logic giảm giá NFT của nhóm.

Contract mẫu không chuyển token và không triển khai createInvoice/withdrawFunds. Dùng contract Sepolia của nhóm để nghiệm thu các nghiệp vụ đó. Demo override các dependency trong một tiến trình riêng. Entry point production tiếp tục là app.main:app với cấu hình Sepolia.

Để kiểm tra cả PostgreSQL, đặt BPG_DEMO_DATABASE_URL thành DSN của database test có quyền tạo schema trước khi chạy lệnh. Mỗi lần chạy tạo schema bpg_demo_* riêng, giữ bằng chứng demo trong database đó. Kết quả báo first_insert_count=1 và replayed_insert_count=0, cùng các giá trị NUMERIC đã đọc lại từ DB là 120.00, 12.00 và 108.00. Khi không đặt DSN, phần PostgreSQL được bỏ qua.

Có thể thêm --check-only để kiểm tra rồi thoát, hoặc --evidence DUONG_DAN.json để lưu kết quả. Đường dẫn thư mục output cần tồn tại. Cài package demo chỉ cần cho EVM cục bộ.

Ngày 04/12/2026 đã chạy 20 ca backend với PostgreSQL thật. Demo EVM và các request qua Swagger xác minh hóa đơn 7 thành công, invoice 8 dùng cùng hash trả HTTP 422 và đọc lại sự kiện vào DB không tạo bản ghi mới.
