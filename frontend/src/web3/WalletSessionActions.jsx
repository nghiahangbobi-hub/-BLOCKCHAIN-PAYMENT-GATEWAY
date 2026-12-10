import { Button } from '../merchant/components.jsx'

export default function WalletSessionActions({ payment }) {
  if (!payment.wallet) {
    return <Button disabled={payment.busy} variant="subtle" onClick={payment.connect}>Kết nối MetaMask</Button>
  }
  if (!payment.authenticated) {
    return <Button disabled={payment.busy} variant="subtle" onClick={payment.authenticate}>Ký đăng nhập</Button>
  }
  return <Button disabled={payment.busy} variant="subtle" onClick={payment.logout}>Đăng xuất</Button>
}
