import { useEffect, useId, useRef } from 'react'

export function Button({ children, variant = 'primary', className = '', ...props }) {
  return <button type="button" className={`button button--${variant} ${className}`} {...props}>{children}</button>
}
export function Card({ children, className = '', ...props }) {
  return <section className={`card ${className}`} {...props}>{children}</section>
}
export function Heading({ title, subtitle, children, level = 1 }) {
  const Tag = level === 2 ? 'h2' : 'h1'
  return <div className="page-heading"><div><Tag>{title}</Tag>{subtitle && <p className="muted">{subtitle}</p>}</div>{children}</div>
}
export function Notice({ title, children, tone = 'info' }) {
  return <div className={`notice notice--${tone}`} role={tone === 'error' ? 'alert' : 'status'}><strong>{title}</strong>{children && <p>{children}</p>}</div>
}
export function Field({ label, children, multiline = false, ...props }) {
  const id = useId()
  const Input = multiline ? 'textarea' : 'input'
  return <label className="field" htmlFor={id}><span>{label}</span>{children ?? <Input id={id} {...props} />}</label>
}
export function KeyValue({ label, value }) {
  return <div className="key-value"><span className="muted">{label}</span><span>{value ?? 'Chưa có dữ liệu'}</span></div>
}
export function Status({ value, compact = false, showCode = true }) {
  const labels = { Unpaid: 'Chưa thanh toán', Paid: 'Đã thanh toán', Withdrawn: 'Đã rút tiền' }
  return <span className={`status status--${value?.toLowerCase() ?? 'unknown'} ${compact ? 'status--compact' : ''}`}>{labels[value] ?? 'Chưa xác định'}{showCode && labels[value] && (compact ? <><br />{value}</> : ` · ${value}`)}</span>
}
export function Product({ items = [] }) {
  return items.map((item, index) => <div className="product" key={item.id ?? index}>
    {item.artwork && <img src={item.artwork} width="128" height="80" alt={item.name} />}
    <div><h2>{item.name}</h2><p className="muted">{item.code && <>{item.code} · </>}Số lượng {item.quantity}</p></div>
  </div>)
}
export function InvoiceIdentity({ status, invoice, context }) {
  return <Card className="identity"><div className="identity-heading"><h2>Hóa đơn #{invoice.id}</h2><Status value={status} /></div>
    <div className="identity-values"><span>{invoice.orderId}</span><span>{context.network}</span><span>{context.merchant}</span></div>
    <details><summary>Thông tin xác minh</summary><KeyValue label="Invoice ID" value={invoice.id} /><KeyValue label="Gateway" value={context.gateway} /></details>
  </Card>
}
export function AmountSummary({ title = 'Tổng hóa đơn', amount, children, compact = false, showNetworkFee = true, vnd }) {
  return <Card className={`amount-summary ${compact ? 'amount-summary--compact' : ''}`}><h2>{title}</h2>{amount == null ? <p className="muted">Chưa có dữ liệu số tiền</p> : <p className="amount">{amount} MyUSD</p>}
    <p className="muted">{vnd ? `${vnd} VND · tham khảo theo hóa đơn` : 'Chưa có giá trị VND tham khảo'}</p>{showNetworkFee && <p className="muted">Phí mạng thanh toán bằng ETH.</p>}{children}</Card>
}
export function Modal({ title, children, onClose, className = '' }) {
  const ref = useRef(null)
  const id = useId()
  useEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement
    dialog.showModal()
    return () => { dialog.close(); if (previous?.isConnected) previous.focus(); else document.getElementById('workspace')?.focus() }
  }, [])
  return <dialog ref={ref} className={className} aria-labelledby={id} onCancel={event => { event.preventDefault(); onClose() }}>
    <div className="modal-content"><div className="dialog-heading"><h2 id={id}>{title}</h2><Button variant="subtle" aria-label="Đóng" onClick={onClose}>×</Button></div>{children}</div>
  </dialog>
}
