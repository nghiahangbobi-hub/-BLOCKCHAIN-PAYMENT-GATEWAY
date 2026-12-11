import { Button, Card, Heading, KeyValue, Modal } from '../merchant/components.jsx'
import { customerMock } from './mockData.js'

export function PaymentStatePage({ design, invoice, go, onAction, children }) {
  return <>
    <div className="customer-state-breadcrumb"><Button variant="subtle" onClick={() => go('checkout')}>Thanh toán</Button><span>{invoice.displayId}</span></div>
    <Heading title="Thanh toán hóa đơn" />
    {children}
    <div className="customer-columns payment-state-columns" data-figma-node={design.node}>
      <Card className="payment-state-information">
        <span className={`customer-tag customer-tag--${design.tone}`}>{design.label}</span>
        <div className="customer-status-panel"><h2>{design.title}</h2><p>{design.body.replace('{amount}', invoice.actualPaid)}</p></div>
        <KeyValue label="Hóa đơn" value={design.invoiceStatus ?? 'Đọc từ contract'} />
        <KeyValue label="Mã hóa đơn" value={invoice.displayId} />
        <KeyValue label="Mạng / Gateway" value="Sepolia / Gateway 01" />
        <KeyValue label="Transaction hash" value="Hiển thị khi có dữ liệu thực" />
        <Button variant="subtle" onClick={() => go('transaction')}>Thông tin giao dịch</Button>
      </Card>
      <Card className="payment-state-actions"><p className="amount">{invoice.actualPaid} MyUSD</p><p className="muted">Chưa có tỷ giá quy đổi</p>
        <Button onClick={onAction}>{design.action}</Button>
        {design.blocked && <Button variant="neutral" disabled>Đang khóa gửi lại</Button>}
        <Button variant="subtle" onClick={() => go('home')}>Về trang chủ</Button>
      </Card>
    </div>
  </>
}

export function DocumentStatePage({ design, invoice, status, go, onAction }) {
  return <>
    <div className="customer-state-breadcrumb"><Button variant="subtle" onClick={() => go('documents')}>Quay lại</Button></div>
    <Heading title={design.heading} />
    <Card className="customer-document-state" data-figma-node={design.node}>
      <span className={`customer-tag customer-tag--${design.tone}`}>{design.label}</span>
      <h2>{design.title}</h2><p className="state-body">{design.body}</p><Button onClick={onAction}>{design.action}</Button>
      {design.payment && <p className={`document-payment-state ${status === 'Unpaid' ? 'document-payment-state--unpaid' : ''}`}>Hóa đơn: {status} · {invoice.displayId}</p>}
    </Card>
  </>
}

export function WalletDialog({ stage, amount, onContinue, onClose, onReject }) {
  const transaction = ['approve', 'pay'].includes(stage)
  const confirm = stage === 'confirm'
  const title = transaction ? 'Đang chờ xác nhận trong ví' : confirm ? 'Xác nhận đăng nhập' : stage === 'connect' ? 'Đăng nhập bằng ví' : 'Ký thông điệp đăng nhập'
  return <Modal title={title} className={`customer-dialog ${transaction ? 'customer-dialog--transaction' : ''}`} onClose={onClose}>
    {transaction ? <>
      <p className="wallet-description">{stage === 'approve' ? 'Cho phép Gateway sử dụng đúng số MyUSD cần trả. Thao tác này chưa thanh toán.' : 'Kiểm tra hóa đơn và số phải trả trong MetaMask trước khi ký thanh toán.'}</p>
      <p className="amount">{amount} MyUSD</p><p className="muted">Sepolia · Gateway của hóa đơn</p><p className="muted">Phí mạng ETH được hiển thị trong MetaMask.</p>
      <Button onClick={onContinue}>Kiểm tra lại trạng thái</Button><Button variant="subtle" onClick={onClose}>Quay lại Checkout</Button>
    </> : confirm ? <>
      <p className="wallet-description">Mở MetaMask và ký thông điệp đăng nhập cho GameVault.</p>
      <KeyValue label="Ví" value={customerMock.context.customer} /><KeyValue label="Mục đích" value="Xác thực chủ ví" />
      <p className="muted">Chữ ký đăng nhập không phải giao dịch thanh toán.</p>
      <Button onClick={onContinue}>Ký thông điệp đăng nhập</Button><Button variant="neutral" onClick={onReject}>Từ chối</Button>
    </> : <>
      <p className="wallet-description">Kết nối MetaMask, sau đó ký thông điệp để xác minh chủ ví.</p>
      <div className="wallet-login-steps"><strong>1. Kết nối ví</strong><strong>2. Ký thông điệp đăng nhập</strong><p className="muted">Không gửi token và không mất phí mạng.</p></div>
      <Button onClick={onContinue}>{stage === 'connect' ? 'Kết nối MetaMask' : 'Ký thông điệp'}</Button><Button variant="subtle" onClick={onReject}>Để sau</Button>
    </>}
  </Modal>
}
