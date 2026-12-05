# EPIC-02 | ERC-20 Token & Loyalty NFT

## Mục tiêu

Tạo token thanh toán MyUSD và NFT khách hàng thân thiết, tích hợp thanh toán và chiết khấu ngay trong Smart Contract.

## Mô tả

Epic tập hợp các chức năng cần triển khai cho Blockchain Payment Gateway theo phạm vi được phân chia; chi tiết và Acceptance Criteria nằm trong các User Stories liên kết.

## Phạm vi (4 User Stories)

* US-05: Create MyUSD ERC-20 Token
* US-06: ERC-20 Approve & TransferFrom Payment
* US-07: Mint Loyalty NFT
* US-08: Apply Loyalty NFT Discount

## Hoàn thành khi

Deploy token và NFT contract trên Sepolia; demo approve/transferFrom, mint một NFT cho mỗi hóa đơn có số tiền thực trả trên 100 MYUSD và chiết khấu cố định 10% cho ví đã sở hữu NFT hợp lệ; có giao dịch minh chứng.

Nguồn yêu cầu: Bài tập 14 trong `Danh sách bài tập lớn.docx`; `Rubik.xlsx` – Tiêu chí 4 (10 điểm); kết nối với nghiệp vụ thanh toán ở Tiêu chí 1.

## Business Rules

* **BR01:** Sử dụng MyUSD ERC-20 thử nghiệm, không đại diện cho tiền thật.
* **BR02:** Customer sở hữu Loyalty NFT hợp lệ trước khi thanh toán được giảm 10%. Không cộng dồn chiết khấu khi sở hữu nhiều NFT.
* **BR03:** Tự động Mint một NFT cho mỗi hóa đơn thanh toán thành công có số tiền thực trả lớn hơn 100 MYUSD.
* **BR04:** Smart Contract quyết định số tiền thực trả. Áp dụng Round Half Up đến hai chữ số thập phân.

## Output / Deliverables

### A. Sản phẩm bàn giao theo User Story

* **US-05 / BPG-11 – Create MyUSD:** Source code MyUSD ERC-20, ABI, Contract Address trên Sepolia; thông số token (tên, ký hiệu, decimals, nguồn cung đã thống nhất); ví thử nghiệm được cấp token; minh chứng balanceOf/transfer/approve/transferFrom. MyUSD là token thử nghiệm, không bảo đảm bằng tiền thật.
* **US-06 / BPG-12 – Approve & TransferFrom:** Interface ERC-20 cho PaymentGateway; balance, allowance, số tiền cần thanh toán, kết quả chuyển token và số dư/allowance trước–sau. Minh chứng chỉ thu đúng số tiền phải trả; thiếu balance/allowance hoặc thanh toán lặp không được ghi nhận Paid.
* **US-07 / BPG-13 – Mint Loyalty NFT:** Source code Loyalty NFT ERC-721, ABI, Contract Address trên Sepolia; dữ liệu tokenId và owner address truy vấn được. Minh chứng mint đúng một NFT cho mỗi hóa đơn thanh toán thành công có số thực trả >100 MYUSD; không mint tại ngưỡng bằng/dưới 100 hoặc giao dịch thất bại.
* **US-08 / BPG-14 – NFT Discount:** Interface kiểm tra NFT hợp lệ và logic tính giá gốc, chiết khấu, số tiền phải trả; giảm cố định 10% một lần cho ví đã có NFT trước thanh toán, Round Half Up đến hai chữ số thập phân, không cộng dồn. Minh chứng có/không có NFT và Checkout khớp kết quả Smart Contract.

### B. Output cung cấp cho Epic khác

* **Cho EPIC-01 (BPG-1):** MyUSD và Loyalty NFT ABI/Contract Address; interface balanceOf, allowance, transferFrom, kiểm tra quyền sở hữu NFT và mint; quy ước decimals, tính chiết khấu, số tiền thực trả và điều kiện thưởng. Logic tích hợp trong PaymentGateway do EPIC-01/02 phối hợp, không tính giảm giá hai lần.
* **Cho EPIC-03 (BPG-7):** Token/NFT ABI và địa chỉ contract; interface đọc balance, allowance, sở hữu NFT; quy ước approve cho PaymentGateway, cách hiển thị số tiền phải trả do Smart Contract xác định và thông tin NFT nhận được.
* **Cho EPIC-04 (BPG-8), qua dữ liệu thanh toán đã xác minh của EPIC-01/03:** Giá trị chiết khấu và số tiền thực trả dùng trên Receipt; không lấy số tiền từ dữ liệu hiển thị chưa xác nhận.
* **Cho EPIC-05/06:** Địa chỉ contract, ví/token thử nghiệm, kết quả test ERC-20, NFT và discount, Transaction Hash minh chứng.

### C. Bàn giao sớm và xác nhận

Bàn giao trước interface ERC-20/NFT, thông số token và quy ước tính tiền theo BPG-31; cung cấp ABI, địa chỉ Sepolia và dữ liệu ví thử nghiệm sau deploy. Không gửi Private Key/Seed Phrase. Tên hàm mint và interface chi tiết thống nhất với EPIC-01; không bổ sung chức năng Faucet, Burn hoặc ưu đãi ngoài BR/AC.

## On Hold – Yêu cầu tạm hoãn

Các nội dung đã xem xét nhưng chưa triển khai/kiểm thử bắt buộc trong MVP. Giữ lại để xem xét sau; không thay đổi BR/AC hiện hành và không tạo ticket mới.

* BPG-11: Faucet, burn token, quản lý nguồn cung nâng cao.
* BPG-13: Soulbound NFT (cấm chuyển nhượng), khôi phục NFT khi mất ví, NFT marketplace.
* BPG-14: Nhiều chương trình ưu đãi hoặc tỷ lệ chiết khấu tùy chỉnh.

