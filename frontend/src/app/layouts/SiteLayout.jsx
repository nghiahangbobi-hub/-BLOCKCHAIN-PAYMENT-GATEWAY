import StatusPanel from '../../shared/ui/StatusPanel.jsx'
import { networkName } from '../../integrations/web3/liveApi.js'
import { useState } from 'react'
import { Button, Modal, Notice } from '../../shared/ui/index.jsx'
import { menus } from '../routes/routes.js'
import { usePayment } from '../providers/usePayment.js'
import WalletChangeNotice from './WalletChangeNotice.jsx'
import WorkflowDialog from '../../shared/ui/WorkflowDialog.jsx'

function CustomerFeedback({ payment, route }) {
  const { issue, message, busy, connect } = payment
  if (!message || (payment.workflow && !payment.workflowHidden)) return null
  if (['session_expired', 'session_mismatch', 'auth_required'].includes(issue?.code)
    && !payment.authenticated) return null
  if (payment.reference && issue?.activity === 'recovery') return null
  if (issue?.activity === 'loyalty' && payment.wallet) return null
  if (route.page === 'checkout' && issue?.invoiceId && issue.invoiceId === route.invoiceId
      && (payment.authenticated || !new URLSearchParams(route.hash.split('?')[1]).has('order'))) return null
  const titles = {
    wallet_changed: 'Ví hoặc mạng đã thay đổi', network_mismatch: `Chuyển sang ${networkName}`,
    wallet_rpc_unavailable: 'Không thể kết nối mạng', missing_wallet: 'Chưa tìm thấy MetaMask',
    wallet_connection_failed: 'Chưa kết nối được ví', wallet_request_pending: 'Đang chờ MetaMask',
    wallet_connection_rejected: 'Bạn đã từ chối kết nối', ACTION_REJECTED: 'Bạn đã từ chối ký',
    auth_required: 'Cần xác thực lại ví', session_expired: 'Phiên đăng nhập đã hết hạn',
    session_mismatch: 'Phiên đăng nhập không khớp với ví',
  }
  const title = Object.hasOwn(titles, issue?.code) && titles[issue.code]
  if (!title) return <Notice tone={issue ? 'error' : 'info'} title={message} />
  const body = {
    wallet_changed: 'Kết nối lại để xem dữ liệu của ví hiện tại.',
    missing_wallet: 'Cài đặt hoặc mở tiện ích MetaMask trong trình duyệt rồi kết nối lại.',
    network_mismatch: `Mở MetaMask, chọn mạng ${networkName} rồi kết nối lại.`,
    session_expired: 'Ký đăng nhập lại để tiếp tục xem dữ liệu riêng tư.',
    ACTION_REJECTED: 'Bạn có thể kiểm tra lại ví và đăng nhập khi sẵn sàng.',
  }[issue.code] ?? message
  return <StatusPanel className="wallet-feedback" inline label="Ví" title={title} tone="warning"
    actions={payment.wallet && issue.code === 'network_mismatch'
      ? <Button disabled={busy} onClick={connect}>Kết nối lại</Button>
      : payment.wallet && !payment.authenticated && !['account', 'checkout'].includes(route.page) && <a href="#/customer/account">Mở tài khoản ví</a>}>{body}</StatusPanel>
}

export default function SiteLayout({ route, children }) {
  const payment = usePayment()
  const [menuOpen, setMenuOpen] = useState(false)
  const merchant = route.role === 'merchant'
  const home = merchant ? '/merchant/invoices' : '/customer/home'
  const label = merchant ? 'người bán' : 'khách hàng'
  const links = menus[route.role].map(item => <a key={item.path} href={`#${item.path}`} aria-current={route.page === item.page || (item.page === 'home' && ['catalog', 'product'].includes(route.page))
    || (item.page === 'orders' && (route.page === 'order-detail' || (!merchant && ['request-detail', 'requests'].includes(route.page))))
    || (item.page === 'requests' && route.page === 'request-detail') || (item.page === 'invoices' && route.page === 'detail') ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{item.label}</a>)
  return <div className={`application ${merchant ? 'merchant-app merchant-area' : 'customer-app customer-area'}`}>
    <a className="skip-link" href="#workspace" onClick={event => { event.preventDefault(); document.getElementById('workspace')?.focus() }}>Bỏ qua điều hướng</a>
    <header className="site-header">
      <Button variant="neutral" className="menu-toggle" aria-label={`Mở menu ${label}`} aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><span aria-hidden="true">☰</span></Button>
      <a className="site-brand" href={`#${home}`}>GameVault<span>{merchant ? 'Người bán' : 'Cửa hàng'}</span></a>
      <span className="network">{networkName}</span>
      <div className="header-account">{payment.wallet ? <a href={`#/${route.role}/account`} className="account-link">Tài khoản của tôi<span>{payment.wallet.address.slice(0, 6)}…{payment.wallet.address.slice(-4)}</span></a>
        : (merchant || route.page !== 'account') && <Button disabled={payment.busy} onClick={payment.connect}>Kết nối MetaMask</Button>}</div>
    </header>
    <div className="site-workspace">
      {merchant && <aside className="workspace-sidebar"><nav aria-label="Điều hướng người bán">{links}</nav></aside>}
      <main id="workspace" tabIndex="-1" aria-busy={payment.busy} className="workspace-content">
        <nav className="workspace-breadcrumb" aria-label="Đường dẫn"><a href={`#${home}`}>{merchant ? 'Người bán' : 'Cửa hàng'}</a><span aria-hidden="true">/</span><span aria-current="page">{route.title}</span></nav>
        {merchant ? payment.message && !(payment.workflow && !payment.workflowHidden) && !['session_expired', 'session_mismatch', 'auth_required'].includes(payment.issue?.code)
          && !(payment.reference && payment.issue?.activity === 'recovery')
          && <Notice tone={payment.issue ? 'error' : 'info'} title={payment.message} /> : <CustomerFeedback payment={payment} route={route} />}
        {payment.busy && !payment.workflow && (merchant || !['loyalty', 'recovery'].includes(payment.activity)) && <Notice title="Đang tải dữ liệu">Hãy chờ dữ liệu được cập nhật.</Notice>}
        {children}
      </main>
    </div>
    <footer className="site-footer"><span>GameVault · Thanh toán MyUSD trên {networkName}</span><span>Phí mạng bằng ETH</span></footer>
    {payment.sessionNotice && <WalletChangeNotice key={payment.sessionNotice.id} change={payment.sessionNotice}
      address={payment.wallet?.address} role={route.role} onDismiss={payment.dismissSessionNotice} />}
    {menuOpen && <Modal title={`Menu ${label}`} className="navigation-drawer" onClose={() => setMenuOpen(false)}><nav aria-label={`Menu ${label}`}>{links}</nav></Modal>}
    <WorkflowDialog payment={payment} role={route.role} />
  </div>
}
