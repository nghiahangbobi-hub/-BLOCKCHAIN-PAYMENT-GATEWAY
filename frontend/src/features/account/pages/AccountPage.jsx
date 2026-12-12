import { networkName, manifest } from '../../../integrations/web3/liveApi.js'
import { useEffect } from 'react'
import { formatEther } from 'ethers'
import { rawToMyusd } from '../../../shared/lib/money.js'
import { merchantSummary } from '../../marketplace/model/merchantSummary.js'
import { usePayment } from '../../../app/providers/usePayment.js'
import { Button, Card, Heading, KeyValue, Notice } from '../../../shared/ui/index.jsx'
export default function AccountPage({ role }) {
  const payment = usePayment()
  const { authenticated, wallet, busy, assets, message, readAssets } = payment
  const merchant = role === 'merchant'
  useEffect(() => {
    if (authenticated && wallet && !busy && !assets && !message) void readAssets()
  }, [authenticated, wallet, busy, assets, message, readAssets])
  return <div className="marketplace account-page">
    <Heading title={merchant ? 'Tài khoản ví' : 'Tài khoản của tôi'} subtitle={merchant ? 'Thông tin ví người bán, tài sản và phiên xác thực.' : 'Quản lý số dư, quyền sử dụng MyUSD và phiên đăng nhập.'}><span className={`marketplace-status ${authenticated ? 'marketplace-status--paid' : ''}`}>{authenticated ? 'Đã xác thực' : 'Chưa xác thực'}</span></Heading>
    {payment.wallet && <><div className="account-balances"><Card className="stack"><h2>Số dư MyUSD</h2><p className="amount">{payment.assets ? rawToMyusd(BigInt(payment.assets.myusd)) : '—'} MyUSD</p></Card><Card className="stack"><h2>Số dư ETH</h2><p className="amount break-word">{payment.assets ? formatEther(payment.assets.ethWei) : '—'} ETH</p><p className="muted">Dùng để trả phí mạng</p></Card></div>
      {!merchant && <Card className="stack"><h2>Quản lý quyền thanh toán</h2><KeyValue label="Hợp đồng thanh toán" value={manifest.contracts.PaymentGateway.address} /><KeyValue label="Đã cho phép sử dụng" value={payment.assets ? `${rawToMyusd(BigInt(payment.assets.allowance))} MyUSD` : null} /><KeyValue label="NFT sở hữu" value={payment.assets?.nftCount} /><div className="marketplace-actions"><Button variant="neutral" disabled={payment.busy} onClick={payment.readAssets}>Đọc lại tài sản</Button><a className="button button--neutral" href="#/customer/orders">Chọn đơn hàng để thanh toán</a></div><p className="muted">Khi thanh toán, bạn xác nhận trong ví để cấp quyền sử dụng MyUSD theo số tiền trên hóa đơn.</p></Card>}
    </>}
    <Card className="stack"><h2>Thông tin ví & phiên đăng nhập</h2><KeyValue label="Ví kết nối" value={payment.wallet?.address} /><KeyValue label="Mạng" value={networkName} />{merchant && <KeyValue label="Gateway" value={manifest.contracts.PaymentGateway.address} />}
      {!payment.wallet ? <Button disabled={payment.busy} onClick={payment.connect}>Kết nối MetaMask</Button> : <div className="actions">
        {!payment.authenticated ? <Button disabled={payment.busy} onClick={payment.authenticate}>Ký đăng nhập</Button> : <Button className="button--danger" disabled={payment.busy} onClick={payment.logout}>Đăng xuất</Button>}
        {merchant && <Button variant="neutral" disabled={payment.busy} onClick={payment.readAssets}>Đọc lại tài sản</Button>}
        <Button variant="neutral" disabled={payment.busy} onClick={payment.checkSession}>Kiểm tra xác thực</Button>
        <Button variant="subtle" disabled={payment.busy} onClick={payment.clearLocalSession}>Ngắt kết nối giao diện</Button>
      </div>}
      {!payment.authenticated && <Notice title="Đăng nhập để sử dụng chức năng riêng tư">Kết nối MetaMask, sau đó ký thông điệp đăng nhập để xác nhận quyền sở hữu ví. Bước đăng nhập không phải giao dịch thanh toán.</Notice>}
      <p className="muted">Đổi ví trong MetaMask sẽ xóa dữ liệu riêng tư đang hiển thị. Ngắt kết nối giao diện không thu hồi phiên trên máy chủ.</p>
    </Card>
    {merchant && payment.wallet && <Card className="stack account-settlement"><h2>Số dư chờ quyết toán</h2><p className="amount">{payment.authenticated && payment.merchantLoaded && payment.invoices.every(row => row.invoice) ? merchantSummary([], payment.invoices).withdrawable : '—'} MyUSD</p><p className="muted">Khoản thực thu nằm trong Gateway, chưa nằm trong ví Merchant.</p><div className="marketplace-actions"><Button variant="neutral" disabled={payment.busy || !payment.authenticated} onClick={payment.readMerchant}>Đồng bộ hóa đơn</Button><a className="button button--primary" href="#/merchant/invoices">Xem hóa đơn</a></div></Card>}
    <nav className="marketplace-actions" aria-label={merchant ? 'Tiện ích người bán' : 'Tiện ích tài khoản'}>{merchant ? <><a className="button button--neutral" href="#/merchant/invoices">Hóa đơn của tôi</a><a className="button button--neutral" href="#/merchant/profile">Hồ sơ cửa hàng</a></> : <><a className="button button--neutral" href="#/customer/orders">Đơn hàng của tôi</a><a className="button button--neutral" href="#/customer/nft">NFT & VIP</a><a className="button button--neutral" href="#/customer/history">Lịch sử thanh toán</a></>}</nav>
  </div>
}
