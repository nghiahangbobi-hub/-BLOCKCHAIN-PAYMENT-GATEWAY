import { networkName } from '../../integrations/web3/liveApi.js'
import { useState } from 'react'
import { Button, Modal, Notice } from '../../shared/ui/index.jsx'
import { menus } from '../routes/routes.js'
import { usePayment } from '../providers/usePayment.js'

export default function SiteLayout({ route, children }) {
  const payment = usePayment()
  const [menuOpen, setMenuOpen] = useState(false)
  const merchant = route.role === 'merchant'
  const home = merchant ? '/merchant/invoices' : '/customer/home'
  const label = merchant ? 'người bán' : 'khách hàng'
  const links = menus[route.role].map(item => <a key={item.path} href={`#${item.path}`} aria-current={route.page === item.page || (item.page === 'home' && ['catalog', 'product'].includes(route.page)) ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{item.label}</a>)
  return <div className={`application ${merchant ? 'merchant-app merchant-area' : 'customer-app customer-area'}`}>
    <a className="skip-link" href="#workspace" onClick={event => { event.preventDefault(); document.getElementById('workspace')?.focus() }}>Bỏ qua điều hướng</a>
    <header className="site-header">
      <Button variant="neutral" className="menu-toggle" aria-label={`Mở menu ${label}`} aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><span aria-hidden="true">☰</span></Button>
      <a className="site-brand" href={`#${home}`}>GameVault<span>{merchant ? 'Người bán' : 'Cửa hàng'}</span></a>
      <span className="network">{networkName}</span>
      <div className="header-account">{payment.wallet ? <a href={`#/${route.role}/account`} className="account-link">Tài khoản của tôi<span>{payment.wallet.address.slice(0, 6)}…{payment.wallet.address.slice(-4)}</span></a>
        : <Button disabled={payment.busy} onClick={payment.connect}>Kết nối MetaMask</Button>}</div>
    </header>
    <div className="site-workspace">
      {merchant && <aside className="workspace-sidebar"><nav aria-label="Điều hướng người bán">{links}</nav></aside>}
      <main id="workspace" tabIndex="-1" aria-busy={payment.busy} className="workspace-content">
        <nav className="workspace-breadcrumb" aria-label="Đường dẫn"><a href={`#${home}`}>{merchant ? 'Người bán' : 'Cửa hàng'}</a><span aria-hidden="true">/</span><span aria-current="page">{route.title}</span></nav>
        {payment.message && <Notice tone="error" title={payment.message} />}
        {payment.busy && <Notice title={payment.activity === 'transaction' ? 'Đang xử lý giao dịch' : payment.activity === 'wallet' ? 'Đang kết nối ví' : 'Đang tải dữ liệu'}>Hãy chờ kết quả. Chỉ xác nhận yêu cầu bạn đã kiểm tra trong MetaMask.</Notice>}
        {children}
      </main>
    </div>
    <footer className="site-footer"><span>GameVault · Thanh toán MyUSD trên {networkName}</span><span>Phí mạng bằng ETH</span></footer>
    {menuOpen && <Modal title={`Menu ${label}`} className="navigation-drawer" onClose={() => setMenuOpen(false)}><nav aria-label={`Menu ${label}`}>{links}</nav></Modal>}
  </div>
}
