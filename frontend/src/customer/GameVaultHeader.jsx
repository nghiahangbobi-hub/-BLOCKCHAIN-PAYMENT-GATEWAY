import './storefront.css'

export default function GameVaultHeader({ children, home = false }) {
  return <header className="storefront-header">
    <a className="storefront-brand" href="/">
      <span className="storefront-mark" aria-hidden="true" />
      GameVault
    </a>
    <span className="storefront-network">Ethereum Sepolia</span>
    <nav aria-label="Điều hướng GameVault">
      <a href="/" aria-current={home ? 'page' : undefined}>Trang chủ</a>
      <a href="/#/customer/history">Hóa đơn đã thanh toán</a>
    </nav>
    <div className="storefront-account">{children}</div>
  </header>
}
