import { usePayment } from '../../../app/providers/usePayment.js'
import { invoiceRoute } from '../../../app/routes/routes.js'
import { manifest } from '../../../integrations/web3/liveApi.js'
import { Button, Card, Heading, Status } from '../../../shared/ui/index.jsx'
import { useState } from 'react'
export default function InvoiceListPage() {
  const payment = usePayment()
  const pending = !!payment.reference || payment.unresolved.length > 0
  const [filter, setFilter] = useState('ALL')
  const rows = payment.invoices.filter(row => filter === 'ALL' || row.chain_observation.status === filter)
  return <div className="marketplace merchant-invoice-list">
    <Heading title="Danh sách hóa đơn" subtitle="Hóa đơn qua ứng dụng được đối soát với blockchain."><a className={`button button--neutral ${payment.busy || pending ? 'link-disabled' : ''}`} aria-disabled={payment.busy || pending} href="#/merchant/create" onClick={event => { if (payment.busy || pending) event.preventDefault() }}>Tạo hóa đơn thủ công</a></Heading>
    <div className="actions">{payment.issue?.activity === 'invoices' && <Button variant="neutral" disabled={payment.busy || !payment.authenticated} onClick={payment.readMerchant}>Thử tải danh sách lại</Button>}<a className="button button--subtle" href="#/merchant/detail">Tra cứu hóa đơn</a></div>
    <nav className="marketplace-filters" aria-label="Lọc hóa đơn">{['ALL', 'Unpaid', 'Paid', 'Withdrawn'].map(value => <Button key={value} variant={filter === value ? 'primary' : 'neutral'} aria-pressed={filter === value} onClick={() => setFilter(value)}>{value === 'ALL' ? 'Tất cả' : value}</Button>)}</nav>
    {payment.busy && !payment.merchantLoaded ? <Card aria-busy="true"><p role="status">Đang tải hóa đơn…</p><div className="skeleton" /></Card> : rows.length ? <Card className="invoice-table"><table><caption className="sr-only">Hóa đơn của Merchant trên deployment hiện tại</caption><thead><tr>{['Hóa đơn', 'Mã đơn trên hóa đơn', 'Giá gốc', 'Thực thu', 'Trạng thái', 'Thao tác'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead><tbody>
      {rows.map(row => <tr key={row.index.invoice_id}><td data-label="Hóa đơn">#{row.index.invoice_id}</td><td data-label="Order ID">{row.index.order_id}</td><td data-label="Giá gốc">{row.index.original_amount} MyUSD</td><td data-label="Thực thu">{row.invoice?.paidAmount ? `${row.invoice.paidAmount} MyUSD` : 'Chưa thanh toán'}</td><td data-label="Trạng thái"><Status value={row.chain_observation.status} /></td><td><a className="button button--subtle" href={invoiceRoute('merchant', manifest, row.index.invoice_id)}>Xem chi tiết</a></td></tr>)}
    </tbody></table></Card> : <Card className="empty-state"><h2>{payment.authenticated ? payment.invoices.length ? 'Không có hóa đơn ở trạng thái này' : 'Chưa có hóa đơn qua ứng dụng' : 'Đăng nhập để xem hóa đơn'}</h2><p>{payment.authenticated ? 'Danh sách tự cập nhật khi hóa đơn được xác minh.' : 'Hóa đơn riêng tư chỉ hiển thị sau khi ví được xác thực.'}</p>{!payment.authenticated && <a href="#/merchant/account">Mở tài khoản ví</a>}</Card>}
    <p className="marketplace-help">Paid: đã xác minh thanh toán. Withdrawn chỉ xuất hiện sau khi giao dịch rút được xác nhận.</p>
  </div>
}
