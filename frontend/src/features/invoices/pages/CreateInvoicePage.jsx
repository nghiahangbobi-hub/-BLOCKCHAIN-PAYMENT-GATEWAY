import { useState } from 'react'
import { usePayment } from '../../../app/providers/usePayment.js'
import { invoiceRoute, resolveRoute } from '../../../app/routes/routes.js'
import { manifest, networkName } from '../../../integrations/web3/liveApi.js'
import { draftTotal } from '../model/draft.js'
import { Button, Card, Field, Heading, KeyValue, Product, AmountSummary, Notice } from '../../../shared/ui/index.jsx'

export default function CreateInvoicePage({ route }) {
  const payment = usePayment()
  const [review, setReview] = useState(null)
  const draft = payment.draft
  const data = review ?? draft
  const amount = draftTotal(data.items)
  const unresolved = !!payment.reference || payment.unresolved.length > 0
  const disabled = payment.busy || unresolved
  const editingDisabled = disabled || !!draft.draftId
  function updateItem(id, field, value) {
    payment.updateDraft(current => ({ ...current, items: current.items.map(item => item.id === id ? { ...item, [field]: value } : item) }))
  }
  async function sign() {
    const result = await payment.transact('create', { ...review, total: amount })
    if (result?.status === 'Success' && result.invoice_id && resolveRoute(window.location.hash).key === route.key) {
      window.location.hash = invoiceRoute('merchant', manifest, result.invoice_id)
    }
  }
  return <>
    <Heading title={review ? 'Kiểm tra yêu cầu thanh toán' : 'Tạo yêu cầu thanh toán'} subtitle="Lập hóa đơn trước, sau đó gửi liên kết cho khách hàng thanh toán." />
    {unresolved && <Notice title="Có giao dịch chưa rõ kết quả">Kiểm tra trạng thái giao dịch bên dưới trước khi tạo yêu cầu mới.</Notice>}
    <div className="two-columns">
      {review ? <Card className="stack"><h2>Nội dung hóa đơn</h2><KeyValue label="Order ID" value={data.orderId} /><KeyValue label="Ví người bán" value={payment.wallet?.address} /><Product items={data.items} />
        <details><summary>Mạng và hợp đồng thanh toán</summary><KeyValue label="Mạng" value={networkName} /><KeyValue label="Gateway" value={manifest.contracts.PaymentGateway.address} /></details>
      </Card> : <Card className="stack"><h2>Thông tin hóa đơn</h2>{draft.draftId && <Notice title="Bản nháp đã lưu">Giữ nguyên nội dung đã lưu để tạo lại sau khi hủy lần ký trước.</Notice>}
        <Field label="Order ID" value={draft.orderId} disabled={editingDisabled} onChange={event => payment.updateDraft({ ...draft, orderId: event.target.value })} />
        {draft.items.map(item => <div className="invoice-item-editor" key={item.id}>
          <Field label="Mặt hàng" value={item.name} disabled={editingDisabled} onChange={event => updateItem(item.id, 'name', event.target.value)} />
          <Field label="Đơn giá MyUSD" inputMode="decimal" value={item.unitPrice} disabled={editingDisabled} onChange={event => updateItem(item.id, 'unitPrice', event.target.value)} />
          <p className="muted">Số lượng: 1 acc / dòng</p>
          {draft.items.length > 1 && <Button variant="subtle" disabled={editingDisabled} onClick={() => payment.updateDraft({ ...draft, items: draft.items.filter(row => row.id !== item.id) })}>Xóa dòng</Button>}
        </div>)}
        <Button variant="neutral" disabled={editingDisabled} onClick={() => payment.updateDraft({ ...draft, items: [...draft.items, { id: crypto.randomUUID(), name: '', quantity: '1', unitPrice: '' }] })}>Thêm mặt hàng</Button>
        {amount === null && draft.items.some(item => item.unitPrice) && <Notice tone="error" title="Kiểm tra số tiền">Đơn giá phải lớn hơn 0 và có tối đa hai chữ số thập phân.</Notice>}
      </Card>}
      <AmountSummary amount={amount}>
        {!review ? <Button disabled={disabled || !amount || !draft.orderId.trim() || draft.items.some(item => !item.name.trim())} onClick={() => setReview(structuredClone(draft))}>Kiểm tra hóa đơn</Button>
          : <><Button disabled={disabled || !payment.authenticated} onClick={sign}>Ký tạo hóa đơn</Button><Button variant="neutral" disabled={disabled} onClick={() => setReview(null)}>Quay lại chỉnh sửa</Button></>}
        {!payment.authenticated && <p className="muted"><a href="#/merchant/account">Kết nối và xác thực tài khoản</a> để ký tạo hóa đơn.</p>}
        <p className="muted">Sau khi tạo thành công, hóa đơn có mã và liên kết thanh toán riêng. Hóa đơn đã tạo không thể chỉnh sửa.</p>
      </AmountSummary>
    </div>
  </>
}
