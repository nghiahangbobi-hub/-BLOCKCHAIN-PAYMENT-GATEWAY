# EPIC-01 — Lõi hóa đơn có thể làm độc lập

**Cập nhật 07/12:** Gateway thanh toán đầy đủ và token/NFT của EPIC-02 đã có, đã ghép và kiểm chứng local. Đọc [Gateway và Sepolia](SEPOLIA.md) để dùng ABI hiện tại và bộ deploy. Các mục "chờ ghép" bên dưới giữ làm lịch sử giai đoạn 05/12, không mô tả tiến độ mới nhất.

Phần này đã được ghép vào nhánh dùng chung codex/bpg-backend. Nhánh triển khai cũ codex/bpg-epic01-core đã hoàn thành vai trò và không còn dùng; từ đây chỉ làm việc/push trên codex/bpg-backend. Phục vụ BPG-2 và chuẩn bị kiểm tra vòng đời/quyền cho BPG-3/4. Chạy được mà chưa cần MyUSD/NFT của EPIC-02.

## Đã có

- PaymentGatewayCore.sol là abstract contract lưu invoice, trạng thái và historical payment.
- InvoiceRegistry.sol là contract triển khai được để tạo/đọc hóa đơn local.
- createInvoice(orderId, amount) nhận MyUSD raw, 100 raw = 1 MyUSD. Số tiền >0, Order ID khác rỗng, không trùng trong cùng Merchant. So sánh Order ID theo đúng chuỗi nhận vào, gồm cả khoảng trắng và hoa/thường.
- getInvoice(invoiceId) trả struct. Invoice không tồn tại revert InvoiceNotFound.
- findInvoiceId(merchant, orderId) trả ID, hoặc 0 nếu chưa có. InvoiceCreated mang ID thực vừa tạo để lấy từ receipt.
- Core giữ Merchant và giá gốc bất biến, vòng đời Unpaid → Paid → Withdrawn, payment snapshot gồm Customer/discount/paid.
- Hàm internal _recordPayment kiểm tiền phải trả bằng giá gốc trừ discount, >0 và chỉ ghi một lần.
- Hàm internal _recordWithdrawal kiểm msg.sender là Merchant, invoice Paid và chưa rút. Sau ghi nhận rút, withdrawableAmount bằng 0.
- Event InvoicePaid chứa Merchant, Customer và tiền gốc/giảm/thực trả. FundsWithdrawn chứa số thực thu được ghi nhận rút.

## Phần chờ ghép với EPIC-02

InvoiceRegistry chỉ công khai create/read. payInvoice và withdrawFunds có chuyển token sẽ được viết trong contract PaymentGateway dẫn xuất sau khi nhận interface MyUSD/NFT. _recordPayment và _recordWithdrawal hiện là phần kiểm tra/sổ trạng thái có thể tái sử dụng. Bộ test dùng GatewayCoreHarness để gọi chúng. Harness chỉ dùng trong test và cố ý không kiểm tra chuyển token, không dùng làm contract thanh toán.

Khi ghép, PaymentGateway cần SafeERC20 và ReentrancyGuard, approve/transferFrom, kiểm balance/allowance và nhận đúng số token. quote/expectedPaidRaw và discount/NFT phải theo interface chính thức. Mint đủ điều kiện và transfer/state cùng nguyên tử. withdrawFunds gọi _recordWithdrawal trước chuyển token, lỗi transfer revert toàn transaction.

Quyết định Jira ngày 04/12 cần áp dụng khi ghép: MyUSD 2 decimals, VIP theo số NFT trước pay (0/0%, 1–2/10%, 3–4/15%, từ 5/20%), NFT thưởng khi thực trả >10000 raw, Soulbound, manifest chung và cấp role mint trước vận hành. ABI hiện tại là của registry độc lập. ABI cuối của PaymentGateway sẽ sinh sau khi hoàn thiện các hàm tích hợp.

Nguồn [BPG-1](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-1), [BPG-6](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-6), [BPG-31](https://10a1tranhongphuc2021.atlassian.net/browse/BPG-31).

## Cài và chạy

Trong thư mục contracts, dùng Node.js hỗ trợ Hardhat 3 và npm:

```powershell
npm ci
npm run build
npm test
npm run typecheck
npm run demo:invoice
```

Nếu chưa có npm trên PATH, có thể dùng pnpm của runtime máy để cài dependencies. package-lock.json là lockfile của repo. Bộ test Solidity cần forge-std đã khai báo trong package.json.

Demo dùng hardhatMainnet là mạng mô phỏng cục bộ. Tự deploy InvoiceRegistry, tạo invoice, kiểm tra mã trùng và cùng Order ID ở Merchant khác, in kết quả rồi xuất abi/InvoiceRegistry.json từ artifact đã biên dịch. Địa chỉ và hash demo chỉ dùng trong mạng local vừa tạo. Demo không cần private key, RPC hay gas Sepolia.

## Bàn giao ABI registry cho frontend/backend

abi/InvoiceRegistry.json chứa stage, contractName, sourceName và abi. Getter getInvoice(uint256) trả tuple theo thứ tự:

| Index | Field | Ý nghĩa |
|---|---|---|
| 0 | merchant | Ví người tạo |
| 1 | orderId | Mã đơn dạng string |
| 2 | amount | Giá gốc uint256, raw |
| 3 | status | 0 Unpaid, 1 Paid, 2 Withdrawn |
| 4 | customer | Ví trả tiền khi đã Paid |
| 5 | discountAmount | Số giảm lịch sử, raw |
| 6 | paidAmount | Số thực thu lịch sử, raw |

Backend đọc registry local có thể dùng INVOICE_GETTER_SIGNATURE=getInvoice(uint256), INVOICE_GETTER_FIELDS={"merchant":0,"order_id":1,"amount":2,"status":3}, INVOICE_STATUS_MAP={"0":"unpaid","1":"paid","2":"withdrawn"}, MYUSD_DECIMALS=2. Để chạy qua Web3.py cần node RPC tồn tại và địa chỉ được deploy trên node đó. Script demo hiện chạy mạng trong tiến trình nên địa chỉ không tự dùng được với RPC khác.

## Kiểm chứng và giới hạn nghiệm thu

Ngày 05/12/2026 đã biên dịch Solidity 0.8.34, chạy thành công 17 test (15 Solidity, 2 Mocha), kiểm tra TypeScript và demo tạo hóa đơn. Trong đó có 12 test mới cho core; 5 test còn lại là mẫu Counter có sẵn. Bộ test riêng bao gồm tạo/read/lookup, order trùng, số tiền/khách hàng sai, quyền Merchant, pay/rút lặp, snapshot bất biến, nội dung event và rollback khi bước sau bị revert. Fuzz test thử 256 cặp giá gốc/discount ngẫu nhiên. Đây là kiểm thử trạng thái qua harness, chưa kiểm chứng chuyển token hay mint thực tế.

BPG-3/4 còn phần chuyển tiền thật. BPG-5 còn triển khai và bằng chứng Sepolia. Reentrancy và tương tác MyUSD/NFT sẽ cần test lại trên Gateway hoàn chỉnh.

## Việc tiếp theo khi tích hợp

1. Đối chiếu interface/ABI và deployment manifest EPIC-02 với các quyết định Jira; giữ rõ ABI registry hiện tại và ABI Gateway cuối.
2. Viết PaymentGateway dẫn xuất: quote, kiểm expectedPaidRaw, approve/transferFrom và thưởng NFT nguyên tử; thêm bảo vệ reentrancy cho các thao tác chuyển tiền.
3. Nối withdrawFunds với chuyển MyUSD về Merchant. Kiểm thử thiếu allowance/balance, quote thay đổi, mint lỗi, transfer lỗi và rút lặp trên contract hoàn chỉnh.
4. Deploy Sepolia, cấp MINTER_ROLE cho Gateway, xuất ABI/manifest và lưu transaction hash làm bằng chứng cho BPG-5.

Các thành viên có thể chạy demo và dùng ABI để chuẩn bị phần tạo/đọc hóa đơn ngay. Chưa dùng registry này làm địa chỉ thanh toán trên checkout.
