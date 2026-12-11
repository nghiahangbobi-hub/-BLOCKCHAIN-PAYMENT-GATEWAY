import { networkName } from '../../../integrations/web3/liveApi.js'
import { usePayment } from '../../../app/providers/usePayment.js'
import { Button, Card, Heading, KeyValue, Notice } from '../../../shared/ui/index.jsx'
export default function AccountPage({ role }) {
  const payment = usePayment()
  const merchant = role === 'merchant'
  return <>
    <Heading title={merchant ? 'Tài khoản ví người bán' : 'Tài khoản của tôi'} subtitle="Kết nối ví và xác thực quyền sở hữu để sử dụng các chức năng riêng tư." />
    <Card className="stack"><KeyValue label="Ví kết nối" value={payment.wallet?.address} /><KeyValue label="Mạng" value={networkName} /><KeyValue label="Xác thực tài khoản" value={payment.authenticated ? 'Đã xác thực với dịch vụ' : 'Chưa xác thực'} />
      {!payment.wallet ? <Button disabled={payment.busy} onClick={payment.connect}>Kết nối MetaMask</Button> : <div className="actions">
        {!payment.authenticated ? <Button disabled={payment.busy} onClick={payment.authenticate}>Ký đăng nhập</Button> : <Button disabled={payment.busy} onClick={payment.logout}>Đăng xuất</Button>}
        <Button variant="neutral" disabled={payment.busy} onClick={payment.checkSession}>Kiểm tra xác thực</Button>
        <Button variant="subtle" disabled={payment.busy} onClick={payment.clearLocalSession}>Ngắt kết nối giao diện</Button>
      </div>}
      {!payment.authenticated && <Notice title="Đăng nhập để sử dụng chức năng riêng tư">Kết nối MetaMask, sau đó ký thông điệp đăng nhập để xác nhận quyền sở hữu ví. Bước đăng nhập không phải giao dịch thanh toán.</Notice>}
      <p className="muted">Đổi ví trong MetaMask sẽ xóa dữ liệu riêng tư đang hiển thị. Ngắt kết nối giao diện không thu hồi phiên trên máy chủ.</p>
    </Card>
    <Card className="stack"><h2>{merchant ? 'Khu vực người bán' : 'Tiện ích tài khoản'}</h2>{merchant ? <><a href="#/merchant/invoices">Hóa đơn của tôi</a><a href="#/merchant/profile">Hồ sơ cửa hàng</a><a href="#/customer/home">Mở cửa hàng dành cho khách hàng</a></> : <><a href="#/customer/nft">NFT & VIP</a><a href="#/customer/history">Hóa đơn đã thanh toán</a><a href="#/merchant/invoices">Mở khu vực người bán</a></>}</Card>
  </>
}
