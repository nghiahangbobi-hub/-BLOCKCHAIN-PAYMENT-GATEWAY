# Phạm vi làm việc

Người dùng phụ trách EPIC-01 Smart Contract & Payment Core, các ticket BPG-2 đến BPG-5. Nhánh này triển khai phần độc lập của lõi hóa đơn và chuẩn bị tích hợp MyUSD/NFT từ EPIC-02. Đọc contracts/EPIC01.md và contracts/AGENTS.md trước khi sửa contract.

Giữ rõ ranh giới giữa InvoiceRegistry tạo/đọc, PaymentGatewayCore abstract và test harness. Không triển khai test harness như Gateway thật. Các thao tác chuyển token, quote/expectedPaidRaw, mint và reentrancy cần ghép/test khi có interface EPIC-02. Kết quả local không tự chứng minh nghiệm thu Sepolia. Không mở rộng sang giao diện.
