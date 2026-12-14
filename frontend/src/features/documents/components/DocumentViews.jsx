import StatusPanel from '../../../shared/ui/StatusPanel.jsx'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button, Card, Field, KeyValue, Notice } from '../../../shared/ui/index.jsx'
import { getDocument, getPublicMerchantProfile, invoiceDocumentPath, putDocument } from '../../../integrations/api/documentApi.js'
import { createMarketplaceApi } from '../../../integrations/api/marketplaceApi.js'
import { useMarketplace } from '../../marketplace/model/useMarketplace.js'
import ReceiptStatus from './ReceiptStatus.jsx'
import { usePayment } from '../../../app/providers/usePayment.js'
import { useVisibleRefresh } from '../../../shared/lib/useVisibleRefresh.js'

function errorText(error, missing) {
  if (error.status === 403) return 'Ví hiện tại không có quyền xem tài liệu này. Hãy đăng nhập lại bằng đúng ví.'
  if (error.status === 404) return missing
  if (error.code === 'document_block_missing') return 'Tệp đã được lưu nhưng hiện chưa thể tải về.'
  if (error.status === 504) return 'Dịch vụ tài liệu phản hồi quá chậm. Hãy thử lại.'
  if (error.status === 503) return 'Dịch vụ tài liệu tạm thời không khả dụng. Hãy thử lại.'
  return 'Không tải được dữ liệu. Hãy kiểm tra kết nối rồi thử lại.'
}

function useDocument(readPrivate, path) {
  const { documentRevision = 0 } = usePayment()
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState(null)
  const requestKey = `${path}@${revision}`
  const reload = useCallback(() => setRevision(value => value + 1), [])
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    readPrivate(wallet => getDocument(path, wallet, signal)).then(data => {
      if (!signal.aborted && data !== undefined) setResult({ requestKey, data })
    }).catch(error => {
      if (!signal.aborted) setResult({ requestKey, error })
    })
    return () => controller.abort()
  }, [path, readPrivate, requestKey, documentRevision])
  return { result: result?.requestKey === requestKey ? result : null, reload }
}

export function PublicMerchantProfile({ merchant }) {
  const [storeName, setStoreName] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    getPublicMerchantProfile(merchant, controller.signal).then(name => {
      if (!controller.signal.aborted) setStoreName(name)
    }).catch(() => {
      // Public profile is optional. Checkout retains the verified wallet address.
    })
    return () => controller.abort()
  }, [merchant])

  return storeName && <KeyValue label="Tên cửa hàng" value={storeName}/>
}

export function InvoiceDocuments({ invoice, readPrivate, canUpload = false, autoUpload = false, compact = false }) {
  const { perform, invoicePublication } = usePayment()
  const path = invoiceDocumentPath(invoice)
  const { result, reload } = useDocument(readPrivate, path)
  useVisibleRefresh(reload, result?.error?.status === 404)
  const [uploadRevision, setUploadRevision] = useState(autoUpload ? 1 : 0)
  const [uploadResult, setUploadResult] = useState(null)
  useEffect(() => {
    if (!canUpload || !uploadRevision) return
    const controller = new AbortController()
    const { signal } = controller
    const upload = () => readPrivate(wallet => putDocument(path, wallet, signal))
    const request = perform && uploadRevision > (autoUpload ? 1 : 0)
      ? perform(upload, { label: 'Đang lưu hóa đơn điện tử' }) : upload()
    request.then(data => {
      if (signal.aborted) return
      if (!data) {
        setUploadResult({ revision: uploadRevision, error: { code: 'workflow_busy' } })
        return
      }
      setUploadResult({ revision: uploadRevision, data })
      reload()
    }).catch(error => {
      if (!signal.aborted) setUploadResult({ revision: uploadRevision, error })
    })
    return () => controller.abort()
  }, [canUpload, path, readPrivate, reload, uploadRevision, autoUpload, perform])

  const latestUpload = uploadResult?.revision === uploadRevision ? uploadResult : null
  const uploading = canUpload && uploadRevision > 0 && !latestUpload
  const mayUpload = canUpload && !uploading && (latestUpload?.error || (!latestUpload?.data && result?.error?.status === 404))
  const savedInvoice = result?.data?.document
  return <Card className={`stack document-card ${compact ? 'document-card--compact' : ''}`}>
    <h2>{compact ? 'Chứng từ' : `Chứng từ hóa đơn #${invoice.invoice_id}`}</h2>
    <ReceiptStatus key={path} compact={compact} invoice={invoice} readPrivate={readPrivate} />
    <section className="stack" aria-label="Hóa đơn điện tử JSON">
      <h3>Hóa đơn điện tử (JSON)</h3>
      {uploading && <p role="status">Đang tải hóa đơn JSON lên IPFS…</p>}
      {latestUpload?.data && <p role="status">Đã lưu hóa đơn JSON.</p>}
      {canUpload && invoicePublication?.invoiceId === invoice.invoice_id && invoicePublication.status === 'error' && !latestUpload?.data &&
        <Notice tone="error" title="Chưa xuất bản được hóa đơn JSON">Kiểm tra dịch vụ lưu trữ và chọn tải lên hóa đơn JSON. Hóa đơn trên blockchain vẫn giữ nguyên.</Notice>}
      {latestUpload?.error && <Notice tone="error" title="Chưa tải được hóa đơn JSON lên IPFS.">
        Hóa đơn đã được xác minh. Lần thử lại chỉ gửi tài liệu.
      </Notice>}
      {!result && !uploading && <p role="status">Đang tải hóa đơn…</p>}
      {result?.error && !uploading && !latestUpload?.error &&
        <StatusPanel inline label="Hóa đơn điện tử" tone={result.error.status === 404 ? 'pending' : 'error'}
          title={errorText(result.error, 'Hóa đơn điện tử chưa sẵn sàng.')} />}
      {savedInvoice && <details open={!compact}>
        <summary>Xem nội dung hóa đơn</summary>
        <KeyValue label="Order ID" value={savedInvoice.order_id}/>
        <KeyValue label="Tổng hóa đơn" value={`${savedInvoice.total_myusd} MyUSD`}/>
        <KeyValue label="Tỷ giá tham khảo" value={`${savedInvoice.vnd_per_myusd} VND/MyUSD`}/>
        <ul className="document-items">
          {savedInvoice.items.map((item, index) => <li key={index}>
            {item.name} · Số lượng {item.quantity} · {item.unit_price} MyUSD
          </li>)}
        </ul>
      </details>}
      <div className="actions">
        {mayUpload && <Button onClick={() => setUploadRevision(value => value + 1)}>
          {latestUpload?.error ? 'Thử tải lên lại' : 'Tải lên hóa đơn JSON'}
        </Button>}
        {result?.error && <Button variant="neutral" disabled={uploading} onClick={reload}>Thử đọc hóa đơn lại</Button>}
      </div>
    </section>
  </Card>
}

function historyKey(row) {
  return `${row.chain_id}/${row.gateway_address.toLowerCase()}/${row.invoice_id}`
}

const marketplace = createMarketplaceApi()

export function PaidInvoiceHistory({ readPrivate }) {
  const products = useRef(null)
  const read = useCallback(async (wallet, signal) => {
    const rows = await getDocument('history', wallet, signal)
    if (signal.aborted) return
    if (!rows.length) { products.current = null; return rows }
    const invoiceKeys = JSON.stringify(rows.map(historyKey).sort())
    if (products.current?.invoiceKeys !== invoiceKeys) {
      // Product labels are optional; a temporary order lookup failure must leave the history usable.
      const orders = await marketplace.orders({ signal }).catch(() => null)
      if (orders && !signal.aborted) {
        const owner = wallet.toLowerCase()
        const byInvoice = new Map(orders.filter(row => row.customer_wallet.toLowerCase() === owner && row.status === 'PAID')
          .map(row => [historyKey(row), row.product_snapshot]))
        products.current = { invoiceKeys, byInvoice }
      }
    }
    const byInvoice = products.current?.invoiceKeys === invoiceKeys ? products.current.byInvoice : null
    return rows.map(row => ({ ...row, product: byInvoice?.get(historyKey(row)) }))
  }, [])
  const { data, error, status, reload } = useMarketplace('paid-invoice-history', read)
  const [selected, setSelected] = useState(null)
  const rows = data ?? []
  const refresh = () => { products.current = null; void reload() }
  return <div className="stack">
    {error && <div className="actions"><Button variant="neutral" onClick={refresh}>Thử tải lịch sử lại</Button></div>}
    {status === 'loading' && <Card><p role="status">Đang tải lịch sử…</p></Card>}
    {error && <StatusPanel label="Lịch sử" title="Chưa tải được lịch sử hóa đơn">
      {errorText(error, 'Không tìm thấy lịch sử hóa đơn.')}
    </StatusPanel>}
    {status === 'ready' && rows.length === 0 && <StatusPanel label="Lịch sử" tone="empty" title="Chưa có hóa đơn đã thanh toán"
      actions={<a className="button button--primary" href="#/customer/catalog">Khám phá cửa hàng</a>}>
      Hóa đơn sẽ xuất hiện tại đây sau khi thanh toán được xác minh.
    </StatusPanel>}
    {rows.map(row => {
      const key = historyKey(row)
      return <div key={key} className="stack"><Card className="stack document-card">
        <h2>Hóa đơn #{row.invoice_id}</h2>
        {row.product && <KeyValue label="Tài khoản game"
          value={[row.product.name, row.product.code].filter(Boolean).join(' · ')}/>}
        <KeyValue label="Merchant" value={row.merchant_address}/>
        <KeyValue label="Đã trả" value={row.paid_amount === null ? 'Chưa có số tiền lịch sử' : `${row.paid_amount} MyUSD`}/>
        {row.paid_at && <KeyValue label="Thời gian thanh toán" value={new Intl.DateTimeFormat('vi-VN', {
          dateStyle: 'medium', timeStyle: 'short',
        }).format(new Date(row.paid_at))}/>}
        <p className="muted">{row.invoice_available ? 'Có hóa đơn JSON' : 'Chưa có hóa đơn JSON'} · {row.receipt_available ? 'Có biên lai PDF' : 'Chưa có biên lai PDF'}</p>
        <div className="actions"><Button variant="neutral" aria-expanded={selected === key}
          onClick={() => setSelected(selected === key ? null : key)}>
          {selected === key ? 'Đóng chứng từ' : 'Xem chứng từ'}
        </Button></div>
      </Card>{selected === key && <InvoiceDocuments invoice={row} readPrivate={readPrivate}/>}</div>
    })}
  </div>
}

function MerchantProfileForm({ wallet, path, record, withSession }) {
  const { perform } = usePayment()
  const [form, setForm] = useState(() => ({
    store_name: record?.document.store_name ?? '',
    identification: record?.document.identification ?? '',
    refund_policy: record?.document.refund_policy ?? '',
    publish_store_name: record?.publish_store_name ?? false,
  }))
  const [saved, setSaved] = useState(record ?? null)
  const [status, setStatus] = useState(null)
  const pending = useRef(null)
  useEffect(() => () => pending.current?.abort(), [])

  const valid = [form.store_name, form.identification, form.refund_policy].every(value => value.trim())
  function change(event) {
    const { name, type, value, checked } = event.target
    setForm(current => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    setStatus(null)
  }
  async function submit(event) {
    event.preventDefault()
    if (!valid || pending.current) return
    const controller = new AbortController()
    pending.current = controller
    setStatus({ busy: true })
    try {
      const save = () => withSession(address => putDocument(path, address, controller.signal, form))
      const response = await (perform ? perform(save, { label: 'Đang lưu hồ sơ cửa hàng' }) : save())
      if (!controller.signal.aborted && response) {
        setSaved(response)
        setStatus({ ok: true })
      }
    } catch (error) {
      if (!controller.signal.aborted) setStatus({ error })
    } finally {
      pending.current = null
      if (!controller.signal.aborted) setStatus(current => current?.busy ? null : current)
    }
  }

  const busy = status?.busy
  return <form className="stack" onSubmit={submit}>
    <KeyValue label="Ví Merchant" value={wallet}/>
    <Field label="Tên cửa hàng" name="store_name" value={form.store_name} onChange={change} required disabled={busy}/>
    <Field label="Thông tin nhận diện" name="identification" value={form.identification} onChange={change}
      multiline rows={3} required disabled={busy}/>
    <Field label="Chính sách hoàn tiền" name="refund_policy" value={form.refund_policy} onChange={change}
      multiline rows={3} required disabled={busy}/>
    <label className="profile-public-option">
      <input type="checkbox" name="publish_store_name" checked={form.publish_store_name} onChange={change} disabled={busy}/>
      Công khai tên cửa hàng
    </label>
    <div className="actions">
      <Button type="submit" disabled={!valid || busy}>{busy ? 'Đang lưu…' : saved ? 'Lưu cập nhật' : 'Tạo hồ sơ'}</Button>
    </div>
    {status?.ok && <p role="status">Đã lưu hồ sơ Merchant.</p>}
    {status?.error && <Notice tone="error" title="Chưa lưu được hồ sơ Merchant.">
      {errorText(status.error, 'Hồ sơ chưa sẵn sàng.')}
    </Notice>}
  </form>
}

export function MerchantProfileDocument({ wallet, withSession }) {
  const path = `merchant-profiles/${encodeURIComponent(wallet)}`
  const { result, reload } = useDocument(withSession, path)
  const canEdit = result?.data || result?.error?.status === 404
  return <Card className="stack">
    {!result && <p role="status">Đang tải hồ sơ…</p>}
    {canEdit && <MerchantProfileForm key={result.requestKey} wallet={wallet} path={path} record={result.data} withSession={withSession}/>}
    {result?.error && !canEdit && <>
      <Notice tone="error" title={errorText(result.error, 'Hồ sơ Merchant chưa có CID.')}/>
      <div className="actions"><Button variant="neutral" onClick={reload}>Đọc lại hồ sơ</Button></div>
    </>}
  </Card>
}
