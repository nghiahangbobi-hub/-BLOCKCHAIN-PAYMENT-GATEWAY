# React + Vite

## EPIC-03 — BPG-16 checkout policy

`src/services/checkoutPolicy.js` có hàm thuần `assessCheckout` cho phần kiểm tra
trước thanh toán, chưa nối UI/MetaMask/contract/API. Kết quả chỉ gợi ý bước
connect/blocked/approve-required/preflight-ready, không tự gửi hoặc xác nhận Paid.
Tên field/step là nội bộ, không chốt wire contract.

Caller phải đọc invoice trực tiếp chain, đối chiếu cùng identity/customer/token/
gateway và cung cấp quote, balance, allowance mới nhất bằng BigInt cùng raw unit.
Module không xác minh nguồn/freshness, không chuyển decimals, tính discount/VIP
hoặc dùng R hiện tại. Sau approve phải đọc lại allowance/quote và chạy kiểm tra
lại trước pay; hàm không tự thực hiện các lần đọc đó. Pending/Unknown chặn gửi lại.
`paymentPending=false` chỉ dùng khi đã xác định không có attempt chưa rõ kết quả.
Preflight-ready vẫn cần thao tác chủ động của người dùng, lưu attempt theo contract
đã chốt và kiểm contract/wallet cuối cùng; không là bằng chứng tích hợp thật.

Kiểm tra local không cài framework/dependency: `node --test tests/checkoutPolicy.test.mjs`.
Chạy thêm `npm run lint` và `npm run build`. Chưa có UI, ethers adapter, gửi approve/
pay hoặc nghiệm thu BPG-16 AC01–04. ABI/token units/deployment và persistence vẫn
chờ bàn giao; không giả lập chúng bằng giá trị mặc định.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
