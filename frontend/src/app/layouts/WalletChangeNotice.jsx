import StatusPanel from '../../shared/ui/StatusPanel.jsx'

const titles = { account: 'Đã đổi ví', network: 'Đã đổi mạng', disconnect: 'Ví đã ngắt kết nối' }

export default function WalletChangeNotice({ change, address }) {
  if (!change) return null
  return <StatusPanel inline className="wallet-feedback wallet-change-notice" label="Phiên đăng nhập" tone="info" title={titles[change.reason]}>
    {change.hadSession && 'Phiên đăng nhập trước đã kết thúc. '}
    {address ? <>Ký đăng nhập để tiếp tục với ví <strong className="break-word">{address}</strong>.</>
      : 'Kiểm tra mạng và tài khoản trong MetaMask, sau đó kết nối và ký đăng nhập.'}
  </StatusPanel>
}
