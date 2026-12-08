# EPIC-01: Gateway và triển khai Sepolia

Cập nhật 07/12/2026. Code EPIC-02 từ main (648ede4) đã được ghép vào codex/bpg-backend. PaymentGateway hiện có chuyển MyUSD, quote, thưởng NFT và withdraw, thay cho giai đoạn registry-only trong tài liệu ngày 05/12. Chỉ push nhánh codex/bpg-backend.

## Kết quả review và local

Gateway dùng SafeERC20 và nonReentrant, chỉ Merchant sở hữu được withdraw. quote kiểm NFT trước pay; expectedPaidRaw chặn giá thay đổi. Chuyển token, ghi Paid và mint đủ điều kiện trong cùng transaction; lỗi mint revert payment. Withdraw chuyển số thực trả; lỗi chuyển tiền không làm mất quyền thử lại. Đây là review và kiểm thử theo phạm vi code hiện có, không phải audit bảo mật độc lập.

MyUSD 2 decimals, 100 raw = 1 MyUSD. VIP 0/10/15/20%; mint khi thực trả >10000 raw. InvoicePaid giữ tiền gốc/giảm/thực trả. Gateway giữ token sau Paid; Merchant gọi withdrawFunds để nhận về ví. Không có bước xác nhận đã giao hàng trong code hiện tại.

```powershell
cd contracts
npm ci
npm run build
npm run typecheck
npm test
npm run export:abi
npm run deploy:payments
```

Demo local triển khai cả 3 contract, cấp MINTER_ROLE, cấp token demo và thực hiện 2 invoice: lần đầu trả 120 MyUSD, nhận NFT; lần sau giảm 10% còn 108 MyUSD, nhận NFT thứ hai. Merchant rút tổng 228 MyUSD, Gateway còn 0. Đây là token thật trên EVM mô phỏng, không có giá trị tiền thật và chưa phải Sepolia.

ABI hiện tại: abi/PaymentGateway.json, abi/MyUSD.json, abi/MyUSDLoyaltyNFT.json. Xuất lại ABI sau khi sửa Solidity. Registry ABI cũ vẫn dùng cho registry, không dùng thay Gateway.

## Chuẩn bị một lần cho Sepolia

1. Tạo ví testnet riêng do thành viên giữ; chọn Sepolia, xin ETH testnet từ faucet. Deployer cần gas cho deploy/grantRole/cấp MyUSD; ví Customer và Merchant cũng cần ETH để approve/pay/create/withdraw. [Ethereum: networks và faucets](https://ethereum.org/developers/docs/networks/).
2. Lấy HTTPS RPC Sepolia từ nhà cung cấp RPC của nhóm. Không dùng RPC mainnet. Preflight kiểm chainId 11155111.
3. Nhận 3 ảnh Silver/Gold/Diamond đã pin IPFS; kiểm tra tải được và giữ pin. Thay các URI placeholder bằng URI thật. Bộ kiểm tra chỉ xác minh cấu trúc URI, không chứng minh nội dung đã pin/tải được.
4. Sao chép .env.example thành .env nếu chưa có; điền RPC và private key ngay trên máy, không gửi key vào chat/Git. File .env trong contracts được Hardhat tự nạp. Không dùng private key của ví chứa tài sản thật.
5. Sao chép deploy/sepolia.example.json thành deploy/sepolia.json. Điền version, 3 URI ảnh và địa chỉ ví demo (Customer), không dùng deployer làm ví demo. Deployer là admin NFT và nhận phần MyUSD còn lại; cần lưu quyền quản trị đó.

```powershell
npm run check:sepolia
npm run deploy:payments -- --network sepolia --build-profile production
```

Preflight chỉ đọc cấu hình/chain/số dư, không gửi transaction. ETH >0 là điều kiện ban đầu, không bảo đảm đủ toàn bộ gas. Ước tính ngân sách theo gas thực tế trước khi deploy. Không chạy deploy trước khi thay toàn bộ placeholder và review địa chỉ/ảnh.

Validator dùng chung cho preflight và deploy chặn phần CID mẫu bắt đầu bằng REPLACE_, PLACEHOLDER hoặc local-test-, không xét tên file sau CID. Kiểm tra này không chứng minh CID tồn tại hoặc nội dung đã pin; vẫn phải kiểm tra tải ảnh trước deploy. deploy/sepolia.json là cấu hình local được ignore, file example dùng để bàn giao.

Script deploy dùng Ignition để lưu tiến trình và resume cùng deployment ID/version; không đổi version chỉ để chạy lại khi lỗi giữa chừng. Script triển khai cả MyUSD, NFT, Gateway mới, cấp role và cấp 10000 MyUSD cho mỗi ví demo. Nếu nhóm đã có token/NFT Sepolia muốn tái sử dụng, dừng và thống nhất manifest thay vì tạo collection thứ hai bằng script này.

Manifest có địa chỉ, ABI, chain, block triển khai và hash xác nhận: ignition/deployments/payments-11155111-VERSION.manifest.json. Thư mục này đang ignore; sau deploy, bàn giao bản public manifest qua thư mục tài liệu nhóm sau review, không kèm .env/journal/key. Manifest local không dùng thay manifest Sepolia.

## Ghép backend và frontend

Backend đọc ABI dạng envelope {abi:[...]}. Chạy từ backend, cấu hình:

```dotenv
PAYMENT_GATEWAY_ABI_PATH=../contracts/abi/PaymentGateway.json
PAYMENT_EVENT_SIGNATURE=InvoicePaid(uint256,address,address,uint256,uint256,uint256)
PAYMENT_EVENT_INVOICE_FIELD=invoiceId
PAYMENT_EVENT_HISTORY_FIELDS={"merchant":"merchant","customer":"customer","original_base_units":"originalAmount","discount_base_units":"discountAmount","paid_base_units":"paidAmount"}
INVOICE_GETTER_SIGNATURE=getInvoice(uint256)
INVOICE_GETTER_FIELDS={"merchant":0,"order_id":1,"amount":2,"status":3}
INVOICE_STATUS_MAP={"0":"unpaid","1":"paid","2":"withdrawn"}
MYUSD_DECIMALS=2
```

Điền thêm RPC, địa chỉ Gateway/MyUSD/NFT theo cùng manifest Sepolia; giữ PAYMENT_DATABASE_URL Supabase trong .env riêng. Listener phải quét từ block triển khai. Đã có DB không đồng nghĩa đã có dữ liệu thanh toán Sepolia.

Frontend dùng quoteInvoice(id,customer), approve đúng Gateway và paidRaw, rồi payInvoice(id,paidRaw). Lấy invoiceId từ InvoiceCreated/receipt hoặc findInvoiceId, không đoán counter. Merchant gọi withdrawFunds(id). Kiểm lịch sử qua getInvoice sau Paid/Withdrawn, không lấy quote hiện tại để tính lại giao dịch cũ.

## Việc còn thiếu để nghiệm thu

Chưa deploy Sepolia do chưa có RPC, ví có gas, CID ảnh và cấu hình chính thức. Sau deploy cần chạy create/approve/pay/NFT/withdraw trên Sepolia, ghép frontend, listener/Supabase và PDF/IPFS để chứng minh toàn luồng. Chưa kiểm chứng UI hiện có đã gửi giao dịch; phần UI mới của nhóm là mock.
