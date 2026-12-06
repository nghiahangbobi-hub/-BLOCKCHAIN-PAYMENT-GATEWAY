# Yêu cầu backend Payment Gateway

Cập nhật 05/12/2026 theo các mô tả Jira đã đọc trực tiếp trong Chrome. Mục [EPIC02-D01-D07 | 04/12/2026] của Trần Hồng Phúc thay phần khác biệt về tiền và VIP trong tài liệu lịch sử ngày 30/11 và 01/12. Tài liệu này dùng để ghép backend với contract, giao diện và module chứng từ.

## Quyết định nghiệp vụ hiện hành

| Nội dung | Quy tắc |
|---|---|
| Tiền MyUSD | ERC-20 có 2 decimals. 1 MyUSD = 100 raw. Contract dùng số nguyên. API biểu diễn tiền MyUSD bằng chuỗi có hai số sau dấu chấm. PostgreSQL dùng NUMERIC scale 2 |
| Tính tiền | Giá nhập lớn hơn 0, tối đa hai số lẻ. Round Half Up trên số thực trả cuối. Contract quyết định giá. ETH dùng trả gas, VND là tham khảo |
| VIP trước payment | Standard 0 NFT/0%, Silver 1–2/10%, Gold 3–4/15%, Diamond từ 5/20%. Không cộng dồn |
| NFT thưởng | Một NFT/invoice thành công khi thực trả >100 MyUSD, tức >10000 raw. NFT mới ảnh hưởng lần thanh toán sau |
| NFT Soulbound | Cấm transfer/burn trong contract. Metadata động theo chủ sở hữu và số NFT hiện tại, ba ảnh IPFS Silver/Gold/Diamond |
| Thực thi payment | So khớp expectedPaidRaw với quote tính lại tại pay. Payment và mint đủ điều kiện nguyên tử. Lỗi mint phải revert cả payment |
| Nhận diện hóa đơn | chain_id + gateway_address + invoice_id. Event key là chain_id + tx_hash + log_index |
| Biên lai | Dùng historical original/discount/paid của payment đã xác minh. Lỗi PDF/IPFS không đảo kết quả thanh toán |
| Bàn giao deployment | Manifest dùng chung có version, network/chain, ABI và địa chỉ. Chữ ký/schema chính thức phối hợp EPIC-01/02 theo mục 6.6 |

Nguồn quyết định [BPG-31](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-31), [BPG-6](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-6), [BPG-1](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-1), [BPG-7](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-7), [BPG-8](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-8). VIP 15%/20%, Soulbound và metadata động là phần mở rộng dự án cần mô tả rõ khi đối chiếu rubric gốc 5–10%.

## Phần backend đã có

| Jira | Triển khai và kiểm chứng |
|---|---|
| BPG-17 AC01 | GET /invoices đọc getter theo ABI từ Gateway tin cậy. Trả tiền dạng decimal string và giữ field raw cho đối chiếu |
| BPG-17 AC02/03 | GET /payments/verify kiểm receipt thành công, chain, Gateway, invoice và log trong block hiện hành |
| BPG-17 AC04, BPG-33 | Listener ghi evidence với hai khóa unique trong PostgreSQL, giao dịch DB nguyên tử, kiểm mâu thuẫn khi replay/ghi đồng thời |
| BPG-17, phối hợp BPG-20/34 | Historical payment chứa giá gốc, giảm, thực trả dạng raw string và decimal string khi Event có đủ trường mapping |
| BPG-33 | Migration bổ sung payment_decimals và ba cột tiền NUMERIC(78,2). Dữ liệu lịch sử thiếu decimals giữ tiền cột mới ở NULL cho đến khi tái xác minh nguồn cùng đơn vị |
| EPIC-05 | Test API, cấu hình sai decimals, tiền rất lớn, upgrade DB cũ, replay, race và rollback. Demo local EVM đọc Unpaid/Paid, verify và PostgreSQL |

NUMERIC(78,2) là lựa chọn kỹ thuật để giữ đủ toàn bộ miền uint256 sau chia 100. Migration thêm cột theo hướng mở rộng. Không tự backfill số tiền cũ vì fixture trước 05/12 có dữ liệu 6 decimals.

## Phần đang chờ tích hợp

- Deployment Sepolia thật và schema ABI/Event/Payment Snapshot theo mục 6.6.
- Tự động đọc manifest chung sau khi nhóm bàn giao cấu trúc file. Hiện backend cấu hình ABI/address từ manifest qua biến môi trường.
- Handoff nội bộ của BPG-34, ACK có invoice reference + Receipt ID + CID và phục hồi khi mất ACK.
- BPG-33/36 còn draft, index Merchant và attempt bền cho create/approve/pay/withdraw.
- SIWE, RBAC, AES, PDF/IPFS và lịch sử chứng từ do EPIC-04 triển khai, backend phối hợp giao tiếp.
- Quote, approve/pay/withdraw và kiểm expectedPaidRaw cần code contract cùng giao diện. Backend hiện cung cấp đường đọc/xác minh.

Ghi nhận trên Jira ngày 05/12: 26 mục sprint ở In Progress, 0 Done. Bộ code local và test không tự đóng AC hay chứng minh nghiệm thu Sepolia.
