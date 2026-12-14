import { Button, Modal } from '../../shared/ui/index.jsx'

const titles = {
  account: 'Bạn đã đổi tài khoản ví', network: 'Bạn đã đổi mạng',
  disconnect: 'Ví đã ngắt kết nối', expired: 'Phiên đăng nhập đã hết hạn',
}

export default function WalletChangeNotice({ change, address, role, onDismiss }) {
  if (!change) return null
  const openAccount = () => {
    onDismiss()
    window.location.hash = `#/${role}/account`
  }
  return <Modal className="wallet-change-notice" title={titles[change.reason]} onClose={onDismiss}>
    <p>{change.reason === 'expired' ? 'Vui lòng đăng nhập lại để tiếp tục.'
      : change.reason === 'account' ? 'Vui lòng đăng nhập bằng ví hiện tại để tiếp tục.'
        : 'Kiểm tra mạng và tài khoản trong MetaMask, sau đó kết nối và ký đăng nhập.'}</p>
    {address && <p className="break-word">Ví hiện tại <strong>{address}</strong></p>}
    <Button onClick={openAccount}>Đến tài khoản</Button>
  </Modal>
}
