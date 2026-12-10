import { useState } from 'react'
import { Button, Card, Field, KeyValue, Notice } from '../merchant/components.jsx'
import { manifest } from './liveApi.js'
import { documentRequest, invoiceDocumentPath, receiptUrl } from './documents.js'

export function WalletControl({ payment }) {
  const action = payment.wallet && !payment.authenticated ? payment.signIn : payment.connect
  const label = !payment.wallet ? 'Kết nối MetaMask' : payment.authenticated ? 'Kiểm tra phiên ví' : 'Ký đăng nhập'
  return <Button disabled={payment.busy} onClick={action}>{label}</Button>
}

function useDocumentAction() {
  const [value, setValue] = useState(null)
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)
  async function run(action) {
    setBusy(true)
    setValue(null)
    setMessage(null)
    try { setValue(await action()) }
    catch (error) {
      setMessage({ error: true, text: error.status === 403 ? 'Ví này không có quyền xem tài liệu.'
        : error.status === 404 ? 'Tài liệu chưa có hoặc chưa sẵn sàng.'
          : error.status === 401 ? 'Ký đăng nhập lại để dùng tài liệu.' : 'Không đọc hoặc lưu được tài liệu. Thử lại sau.' })
    } finally {
      setBusy(false)
    }
  }
  return { value, message, busy, run }
}

function Feedback({ state }) {
  return state.message && <Notice title={state.message.text} tone="error" />
}

export function InvoiceDocuments({ invoiceId, canUpload, paid, authenticated }) {
  const state = useDocumentAction()
  if (!authenticated || !invoiceId) return <p>Ký đăng nhập bằng ví có quyền để xem chứng từ.</p>
  const path = invoiceDocumentPath(manifest, invoiceId)
  return <div className="stack">
    <Feedback state={state} />
    <div className="actions">
      {canUpload && <Button disabled={state.busy} onClick={() => state.run(() =>
        documentRequest(`documents/invoices/${encodeURIComponent(invoiceId)}/from-index`, {}))}>Lưu tài liệu hóa đơn</Button>}
      <Button variant="neutral" disabled={state.busy}
        onClick={() => state.run(() => documentRequest(path + '?include_private=true'))}>Xem hóa đơn riêng tư</Button>
      {paid && <a className="button button--neutral" href={receiptUrl(manifest, invoiceId)} target="_blank" rel="noreferrer">Mở biên nhận PDF</a>}
    </div>
    {state.value?.cid && <p role="status">Hóa đơn đã được lưu trên IPFS.</p>}
    {state.value?.private_document && <pre style={{ overflow: 'auto' }}>{JSON.stringify(state.value.private_document, null, 2)}</pre>}
  </div>
}

export function PublicMerchantProfile({ address }) {
  const state = useDocumentAction()
  const gateway = manifest.contracts.PaymentGateway.address
  return <div className="stack">
    <Button variant="subtle" disabled={state.busy} onClick={() => state.run(() =>
      documentRequest(`documents/merchant-profiles/${manifest.chainId}/${gateway}/${encodeURIComponent(address)}`))}>
      Xem hồ sơ Merchant công khai
    </Button>
    <Feedback state={state} />
    {state.value && <KeyValue label="Chính sách hoàn tiền" value={state.value.public_fields.refund_policy} />}
  </div>
}

export function ReceiptHistory({ authenticated }) {
  const state = useDocumentAction()
  return <Card className="stack">
    {!authenticated ? <p>Ký đăng nhập bằng ví đã thanh toán để xem hóa đơn và biên nhận.</p> : <>
      <div><Button disabled={state.busy} onClick={() => state.run(() => documentRequest('documents/history'))}>Tải lịch sử của ví này</Button></div>
      <Feedback state={state} />
      {state.value?.length === 0 && <p>Ví này chưa có thanh toán được xác minh.</p>}
      {state.value?.map(entry => <div className="document-row" key={entry.identity.invoice_id}>
        <a href={`/?invoice=${encodeURIComponent(entry.identity.invoice_id)}`}>Hóa đơn {entry.identity.invoice_id}</a>
        {entry.receipt_available ? <a href={receiptUrl(manifest, entry.identity.invoice_id)} target="_blank" rel="noreferrer">Mở PDF</a>
          : <span>Biên nhận đang chờ xử lý</span>}
      </div>)}
    </>}
  </Card>
}

export function MerchantDocuments({ address, invoiceId, authenticated, owned }) {
  const state = useDocumentAction()
  const [name, setName] = useState('')
  const [policy, setPolicy] = useState('')
  if (!authenticated || !owned || !address || !invoiceId) return <Card><p>Ký đăng nhập và chọn hóa đơn của ví để quản lý hồ sơ.</p></Card>
  const gateway = manifest.contracts.PaymentGateway.address
  return <Card className="stack">
    <KeyValue label="Ví Merchant" value={address} />
    <Field label="Tên cửa hàng (riêng tư)" value={name} onChange={e => setName(e.target.value)} />
    <Field label="Chính sách hoàn tiền (công khai)" value={policy} onChange={e => setPolicy(e.target.value)} />
    <Feedback state={state} />
    <div className="actions">
      <Button disabled={state.busy || !name.trim() || !policy.trim()} onClick={() => state.run(() =>
        documentRequest('documents/merchant-profiles', {
          merchant_proof_identity: { chain_id: manifest.chainId, gateway_address: gateway, invoice_id: invoiceId },
          public_fields: { merchant_address: address, refund_policy: policy.trim() },
          identification_info: { details: { store_name: name.trim() } },
        }))}>Lưu hồ sơ Merchant</Button>
      <Button variant="neutral" disabled={state.busy} onClick={() => state.run(() =>
        documentRequest(`documents/merchant-profiles/${manifest.chainId}/${gateway}/${address}?include_private=true`))}>Xem hồ sơ riêng tư</Button>
    </div>
    {state.value?.cid && <p role="status">Hồ sơ đã được lưu trên IPFS.</p>}
    {state.value?.public_fields && <KeyValue label="Chính sách hoàn tiền" value={state.value.public_fields.refund_policy} />}
    {state.value?.identification_info?.details?.store_name && <KeyValue label="Tên cửa hàng" value={state.value.identification_info.details.store_name} />}
  </Card>
}
