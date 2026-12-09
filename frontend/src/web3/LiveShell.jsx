import IntegrationPage from './IntegrationPage.jsx'
import '../customer/customer.css'
import manifest from '../../../contracts/ignition/deployments/payments-11155111-sepolia-v1.manifest.json'
import { matchesDeployment } from './liveContext.js'

export default function LiveShell({ role }) {
  const merchant = role === 'merchant'
  return <div className={merchant ? 'merchant-app' : 'customer-app'}>
    <header className={merchant ? 'merchant-header' : 'customer-header'}>
      <a className="brand" href={merchant ? '#/merchant/live' : '#/customer/live'}>GameVault</a>
      <span>Sepolia · {merchant ? 'Merchant' : 'Customer'}</span>
      <nav aria-label="Điều hướng Sepolia"><a href="#/merchant/live">Merchant</a> · <a href="#/customer/live">Customer Checkout</a> · <a href={merchant ? '#/merchant' : '#/customer/home'}>Giao diện mẫu</a></nav>
    </header>
    <main>{matchesDeployment(manifest, window.location.hash) ? <IntegrationPage role={role} />
      : <p role="alert">Link invoice thuộc chain/gateway khác manifest. Không đọc hoặc ký giao dịch.</p>}</main>
    <footer className={merchant ? 'merchant-footer' : 'customer-footer'}>GameVault · Giao dịch testnet · Ví kết nối khác phiên SIWE</footer>
  </div>
}
