import { usePayment } from '../../../app/providers/usePayment.js'
import { invoiceRoute } from '../../../app/routes/routes.js'
import { manifest } from '../../../integrations/web3/liveApi.js'
import { Button, Card, Heading, Status } from '../../../shared/ui/index.jsx'
export default function InvoiceListPage() {
  const payment = usePayment()
  const pending = !!payment.reference || payment.unresolved.length > 0
  return <>
    <Heading title="Hóa đơn" subtitle="Các yêu cầu thanh toán được tạo qua cửa hàng của bạn."><a className={`button button--primary ${payment.busy || pending ? 'link-disabled' : ''}`} aria-disabled={payment.busy || pending} href="#/merchant/create" onClick={event => { if (payment.busy || pending) event.preventDefault() }}>Tạo yêu cầu thanh toán</a></Heading>
    <div className="actions"><Button variant="neutral" disabled={payment.busy || !payment.authenticated} onClick={payment.readMerchant}>Tải lại danh sách</Button><a className="button button--subtle" href="#/merchant/detail">Tra cứu hóa đơn</a></div>
    {payment.invoices.length ? <Card className="invoice-table"><table><thead><tr>{['Hóa đơn', 'Order ID', 'Giá gốc', 'Trạng thái', 'Thao tác'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead><tbody>
      {payment.invoices.map(row => <tr key={row.index.invoice_id}><td data-label="Hóa đơn">#{row.index.invoice_id}</td><td data-label="Order ID">{row.index.order_id}</td><td data-label="Giá gốc">{row.index.original_amount} MyUSD</td><td data-label="Trạng thái"><Status value={row.chain_observation.status} /></td><td><a className="button button--subtle" href={invoiceRoute('merchant', manifest, row.index.invoice_id)}>Xem chi tiết</a></td></tr>)}
    </tbody></table></Card> : <Card className="empty-state"><h2>{payment.authenticated ? 'Chưa có hóa đơn qua ứng dụng' : 'Đăng nhập để xem hóa đơn'}</h2><p>{payment.authenticated ? 'Tạo yêu cầu thanh toán đầu tiên và gửi liên kết cho khách hàng.' : 'Hóa đơn riêng tư chỉ hiển thị sau khi ví được xác thực.'}</p>{!payment.authenticated && <a href="#/merchant/account">Mở tài khoản ví</a>}</Card>}
  </>
}
