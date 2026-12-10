import { useEffect, useId, useRef } from 'react'
import { merchantMock } from './mockData.js'

export function Button({ children, variant = 'primary', className = '', ...props }) {
  return <button type="button" className={`button button--${variant} ${className}`} {...props}>{children}</button>
}

export function Card({ children, className = '', ...props }) {
  return <section className={`card ${className}`} {...props}>{children}</section>
}

export function Heading({ title, subtitle, children }) {
  return <div className="page-heading"><div><h1>{title}</h1>{subtitle && <p className="muted">{subtitle}</p>}</div>{children}</div>
}

export function Notice({ title, children, tone = 'info' }) {
  return <div className={`notice notice--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
    <strong>{title}</strong>{children && <p>{children}</p>}
  </div>
}

export function Field({ label, children, multiline = false, ...props }) {
  const id = useId()
  const Input = multiline ? 'textarea' : 'input'
  if (children) return <label className="field" htmlFor={id}><span>{label}</span>{children}</label>
  return <div className="field"><label htmlFor={id}>{label}</label><Input id={id} {...props} /></div>
}

export function KeyValue({ label, value }) {
  return <div className="key-value"><span className="muted">{label}</span><span>{value ?? 'Chưa có dữ liệu'}</span></div>
}

export function Status({ value, compact = false }) {
  const labels = { Unpaid: 'Chưa thanh toán', Paid: 'Đã thanh toán', Withdrawn: 'Đã rút tiền' }
  return <span className={`status status--${value.toLowerCase()} ${compact ? 'status--compact' : ''}`}>
    {labels[value]}{compact ? <><br />{value}</> : ` · ${value}`}
  </span>
}

export function Product({ items = [merchantMock.product] }) {
  return items.map((item, index) => <div className="product" key={item.id ?? index}>
    <img src={merchantMock.product.artwork} width="128" height="80" alt="Acc TFT Cánh cụt hoàng gia — hình minh họa" />
    <div><h2>{item.name}</h2><p className="muted">{merchantMock.product.code} · Số lượng {item.quantity}</p></div>
  </div>)
}

export function InvoiceIdentity({ status, invoice = merchantMock.invoice, context = merchantMock.context }) {
  return <Card className="identity"><div className="identity-heading"><h2>{invoice.displayId}</h2><Status value={status} /></div>
    <div className="identity-values"><span>ID gốc: {invoice.id}</span><span>{invoice.orderId}</span>
      <span>{context.network} · {context.gateway}</span><span>{context.merchant}</span></div>
  </Card>
}

export function AmountSummary({ title = 'Tổng hóa đơn', amount = merchantMock.invoice.original, children, compact = false, showNetworkFee = true, vnd }) {
  return <Card className={`amount-summary ${compact ? 'amount-summary--compact' : ''}`}><h2>{title}</h2><p className="amount">{amount} MyUSD</p>
    <p className="muted">{vnd ? `${vnd} VND · tham khảo theo snapshot` : 'Chưa có tỷ giá quy đổi'}</p>{showNetworkFee && <p className="muted">Phí mạng thanh toán bằng ETH.</p>}{children}</Card>
}

export function Breadcrumb({ go }) {
  return <div className="breadcrumb"><Button variant="subtle" onClick={() => go('M01')}>Về danh sách</Button><span className="muted">Hóa đơn Merchant</span></div>
}

export function Modal({ title, children, onClose, className = '' }) {
  const ref = useRef(null)
  const id = useId()
  useEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement
    dialog.showModal()
    return () => { dialog.close(); previous?.focus() }
  }, [])
  return <dialog ref={ref} className={className} aria-labelledby={id} onCancel={event => { event.preventDefault(); onClose() }}>
    <div className="modal-content"><h2 id={id}>{title}</h2>{children}</div>
  </dialog>
}
