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

deploy/sepolia.json là cấu hình local được ignore, file example dùng để bàn giao. Validator chỉ kiểm tra định dạng URI và các ràng buộc cấu hình; thành viên phụ trách cần xác nhận ảnh chính thức và khả năng tải ảnh trước deploy.

Script deploy dùng Ignition để lưu tiến trình và resume cùng deployment ID/version; không đổi version chỉ để chạy lại khi lỗi giữa chừng. Script triển khai cả MyUSD, NFT, Gateway mới, cấp role và cấp 10000 MyUSD cho mỗi ví demo. Nếu nhóm đã có token/NFT Sepolia muốn tái sử dụng, dừng và thống nhất manifest thay vì tạo collection thứ hai bằng script này.

Manifest có địa chỉ, ABI, chain, block triển khai và hash xác nhận: ignition/deployments/payments-11155111-VERSION.manifest.json. Thư mục này đang ignore; sau deploy, bàn giao bản public manifest qua thư mục tài liệu nhóm sau review, không kèm .env/journal/key. Manifest local không dùng thay manifest Sepolia.

## Bàn giao mục 6.6 cho Checkout, listener và Receipt

Ngày 08/12/2026, bản tích hợp `4665019` có ba ABI và mapping dưới đây để EPIC-01/02 cùng review. EPIC-03 sử dụng cùng phiên bản manifest cho Gateway, token và collection. Bản ghi thử hiện có thuộc Hardhat chain 31337. [Baseline BPG-6](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-6) · [Quyết định chung BPG-31](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-31)

| Bước | Interface và kết quả cần dùng |
|---|---|
| Nhận diện hóa đơn | Merchant gọi `createInvoice(string,uint256)`. Đọc `invoiceId` từ `InvoiceCreated` của Gateway trong receipt thành công hoặc từ `findInvoiceId(merchant, orderId)` (0 khi chưa có). Khóa liên Epic gồm `chain_id + gateway_address + invoice_id`. Giữ ID dưới dạng chuỗi số nguyên khi đưa ra JSON. |
| Hiển thị và xác nhận | `quoteInvoice(uint256,address)` trả `originalRaw, discountRaw, paidRaw, discountBps` cho invoice Unpaid và ví thực trả. Checkout hiển thị MyUSD với 100 raw/MyUSD. Khi thiếu allowance, Customer gọi MyUSD `approve(gateway, paidRaw)`, đợi receipt rồi đọc lại quote và allowance. Nếu giá đổi, hiển thị giá mới và lấy xác nhận mới. |
| Thu và thưởng | Customer gửi `payInvoice(invoiceId, expectedPaidRaw)`. Gateway kiểm lại số thực trả. Pay và mint đủ điều kiện cùng một tx. Đọc `rewardTokenId(gateway, invoiceId)` trên collection chung (0 nếu chưa thưởng) và `ownerOf(tokenId)` khi có thưởng. Việc tải ảnh huy hiệu độc lập với quote/pay. |
| Xác minh và lưu lịch sử | `InvoicePaid(uint256,address,address,uint256,uint256,uint256)` có ba trường indexed theo thứ tự `invoiceId, merchant, customer`. Phần data gồm `originalAmount, discountAmount, paidAmount`, đều là uint256 raw. Listener kiểm chain, Gateway phát log, receipt thành công, block và đúng invoice. Khóa event là `chain_id + tx_hash + log_index`. Thời điểm trả lấy từ block của payment. |
| Đối soát sau rút | `getInvoice(uint256)` trả tuple theo thứ tự `merchant, orderId, amount, status, customer, discountAmount, paidAmount`. Status 0/1/2 tương ứng Unpaid/Paid/Withdrawn. Sau `withdrawFunds(invoiceId)`, ba trường tiền vẫn khớp event lúc trả. EPIC-04 dùng snapshot đã xác minh, kể cả khi Customer đã đổi hạng. |

Chạy backend từ `backend/`. Cấu hình mẫu có sẵn chữ ký, mapping và decimals. Điền RPC, ba địa chỉ theo manifest cùng version và DSN PostgreSQL trong môi trường riêng. Listener bắt đầu ở `evidence.gatewayDeploymentBlock` của manifest Sepolia. [Cấu hình backend mẫu](../backend/.env.example)

Lệnh `npm run deploy:payments` ở trên tạo manifest local có `evidence.smoke.snapshot` và `evidence.discountedPayment.snapshot`. Mỗi snapshot chứa topics/data của log thật và các số tiền đọc từ getter sau khi rút. Trong hai hóa đơn giá 120.00, bộ ba gốc/giảm/trả lần lượt là **120.00 / 0.00 / 120.00** và **120.00 / 12.00 / 108.00**. Có thể chạy lại bộ giải mã Web3.py từ `backend/` bằng `python -m pytest -q tests/test_gateway_abi.py`. Test dùng log local của hóa đơn thứ hai và cấu hình mẫu. [Log và kết quả getter dùng đối soát](../backend/tests/fixtures/local-invoice-paid.json)

### Minh chứng theo story ngày 08/12/2026

| Story | Đã chạy trên Hardhat local | Minh chứng cần lấy trên Sepolia |
|---|---|---|
| BPG-11 | Deployer nhận 1 tỷ raw khi tạo token. Script xác nhận mỗi ví demo được cấp 1 triệu raw và ví đối chứng có số dư 0. | Địa chỉ MyUSD, hash deploy/cấp demo và số dư hai phía. |
| BPG-12 | Bộ test kiểm thu đúng, allowance dư/thiếu, quote cũ và rollback khi mint lỗi. Hai lượt approve/pay trong manifest có hash riêng. | EPIC-03 đối chiếu Checkout với quote sau approve, số dư/allowance trước–sau và log của Gateway. |
| BPG-13 | Các ca 9999/10000/10001 raw và hai Gateway cùng invoice ID đạt. Luồng hai hóa đơn trả thưởng tổng cộng hai NFT. | Collection và Gateway cùng manifest, hash cấp role, tokenId/owner, URI ảnh các hạng và kết quả khi ảnh lỗi tải. |
| BPG-14 | Các mốc 0/1/2/3/4/5 NFT và Half Up đạt. Hai snapshot sau withdraw khớp log, kể cả hóa đơn đầu sau khi ví lên Silver. | Đối chiếu số hiển thị, số thu và Receipt đã xác minh của chính invoice sau khi ví lên hạng. |

EPIC-01/02 xác nhận version và địa chỉ dùng chung. Khi bàn giao trên Jira, đính kèm invoice identity và hash thực tế theo mạng cho từng ca.

## Việc còn thiếu để nghiệm thu

Chưa deploy Sepolia do chưa có RPC, ví có gas, CID ảnh và cấu hình chính thức. Sau deploy cần chạy create/approve/pay/NFT/withdraw trên Sepolia, ghép frontend, listener/Supabase và PDF/IPFS để chứng minh toàn luồng. Chưa kiểm chứng UI hiện có đã gửi giao dịch; phần UI mới của nhóm là mock.
