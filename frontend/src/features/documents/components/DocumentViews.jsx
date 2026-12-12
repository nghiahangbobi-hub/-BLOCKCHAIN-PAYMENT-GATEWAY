import StatusPanel from '../../../shared/ui/StatusPanel.jsx'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button, Card, Field, KeyValue, Modal, Notice } from '../../../shared/ui/index.jsx'
import { getDocument, getPublicMerchantProfile, invoiceDocumentPath, putDocument } from '../../../integrations/api/documentApi.js'
import ReceiptStatus from './ReceiptStatus.jsx'

function errorText(error, missing) {
  if (error.status === 403) return 'Ví hiện tại không có quyền xem tài liệu này. Hãy đăng nhập lại bằng đúng ví.'
  if (error.status === 404) return missing
  if (error.code === 'document_block_missing') return 'Tệp đã được lưu nhưng hiện chưa thể tải về.'
  if (error.status === 504) return 'Dịch vụ tài liệu phản hồi quá chậm. Hãy thử lại.'
  if (error.status === 503) return 'Dịch vụ tài liệu tạm thời không khả dụng. Hãy thử lại.'
  return 'Không tải được dữ liệu. Hãy kiểm tra kết nối rồi thử lại.'
}

function useDocument(readPrivate, path) {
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
  }, [path, readPrivate, requestKey])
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
  const path = invoiceDocumentPath(invoice)
  const { result, reload } = useDocument(readPrivate, path)
  const [uploadRevision, setUploadRevision] = useState(autoUpload ? 1 : 0)
  const [uploadResult, setUploadResult] = useState(null)
  const [pdfRequest, setPdfRequest] = useState({ action: null, error: null })
  const [preview, setPreview] = useState(null)
  const pendingPdf = useRef(null)
  useEffect(() => () => pendingPdf.current?.abort(), [])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  const filename = `receipt-${invoice.invoice_id}.pdf`

  useEffect(() => {
    if (!canUpload || !uploadRevision) return
    const controller = new AbortController()
    const { signal } = controller
    readPrivate(wallet => putDocument(path, wallet, signal)).then(data => {
      if (signal.aborted || !data) return
      setUploadResult({ revision: uploadRevision, data })
      reload()
    }).catch(error => {
      if (!signal.aborted) setUploadResult({ revision: uploadRevision, error })
    })
    return () => controller.abort()
  }, [canUpload, path, readPrivate, reload, uploadRevision])

  async function openReceipt(action) {
    if (pendingPdf.current) return
    const controller = new AbortController()
    pendingPdf.current = controller
    setPdfRequest({ action, error: null })
    try {
      const receipt = invoiceDocumentPath(invoice, 'receipts')
      const blob = await readPrivate(wallet => getDocument(`${receipt}/pdf`, wallet, controller.signal, { pdf: true }))
      if (!blob || controller.signal.aborted) return
      // A receipt can become available after the first invoice read while the listener catches up.
      // Refresh through the same authenticated path; never override a permission result locally.
      reload()
      const url = URL.createObjectURL(blob)
      if (action === 'preview') {
        setPreview(url)
        return
      }
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) {
      if (!controller.signal.aborted) setPdfRequest({ action: null, error })
    } finally {
      pendingPdf.current = null
      if (!controller.signal.aborted) setPdfRequest(state => ({ ...state, action: null }))
    }
  }

  const latestUpload = uploadResult?.revision === uploadRevision ? uploadResult : null
  const uploading = canUpload && uploadRevision > 0 && !latestUpload
  const mayUpload = canUpload && !uploading && (latestUpload?.error || (!latestUpload?.data && result?.error?.status === 404))
  const savedInvoice = result?.data?.document
  return <Card className={`stack document-card ${compact ? 'document-card--compact' : ''}`}>
    <h2>{compact ? 'Chứng từ' : `Chứng từ hóa đơn #${invoice.invoice_id}`}</h2>
    <ReceiptStatus compact={compact} invoice={invoice} readPrivate={readPrivate} />
    {uploading && <p role="status">Đang tải hóa đơn JSON lên IPFS…</p>}
    {latestUpload?.data && <p role="status">Đã lưu hóa đơn JSON.</p>}
    {latestUpload?.error && <Notice tone="error" title="Chưa tải được hóa đơn JSON lên IPFS.">
      Hóa đơn đã được xác minh. Lần thử lại chỉ gửi tài liệu.
    </Notice>}
    {!result && !uploading && <p role="status">Đang tải hóa đơn…</p>}
    {result?.error && !uploading && !latestUpload?.error &&
      <StatusPanel inline label="Hóa đơn điện tử" tone={result.error.status === 404 ? 'pending' : 'error'}
        title={errorText(result.error, 'Hóa đơn điện tử chưa sẵn sàng.')} />}
    {savedInvoice && <details open={!compact}>
      <summary>Digital Invoice JSON · Xem nội dung</summary>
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
      <Button variant="neutral" disabled={!result || uploading} onClick={reload}>Đọc lại hóa đơn JSON</Button>
      <Button variant="neutral" disabled={!!pdfRequest.action} onClick={() => openReceipt('preview')}>
        {pdfRequest.action === 'preview' ? 'Đang mở PDF…' : 'Xem biên lai PDF'}
      </Button>
      <Button disabled={!!pdfRequest.action} onClick={() => openReceipt('download')}>
        {pdfRequest.action === 'download' ? 'Đang tải PDF…' : 'Tải biên lai PDF'}
      </Button>
    </div>
    {pdfRequest.error && <Notice tone="error" title={errorText(pdfRequest.error, 'Biên lai chưa sẵn sàng.')}/>}
    {preview && <Modal className="receipt-preview" title={`Biên lai hóa đơn #${invoice.invoice_id}`} onClose={() => setPreview(null)}>
      <div className="receipt-preview-actions">
        <a className="button button--primary" href={preview} download={filename}>Tải PDF</a>
        <Button variant="neutral" onClick={() => setPreview(null)}>Đóng PDF</Button>
      </div>
      <iframe src={preview} title="Nội dung biên lai PDF"/>
    </Modal>}
  </Card>
}

function historyKey(row) {
  return `${row.chain_id}/${row.gateway_address}/${row.invoice_id}`
}

export function PaidInvoiceHistory({ readPrivate }) {
  const { result, reload } = useDocument(readPrivate, 'history')
  const [selected, setSelected] = useState(null)
  const rows = result?.data ?? []
  return <div className="stack">
    <div className="actions"><Button variant="neutral" disabled={!result} onClick={reload}>Làm mới lịch sử</Button></div>
    {!result && <Card><p role="status">Đang tải lịch sử…</p></Card>}
    {result?.error && <StatusPanel label="Lịch sử" title="Chưa tải được lịch sử hóa đơn">
      {errorText(result.error, 'Không tìm thấy lịch sử hóa đơn.')}
    </StatusPanel>}
    {result?.data && rows.length === 0 && <StatusPanel label="Lịch sử" tone="empty" title="Chưa có hóa đơn đã thanh toán"
      actions={<a className="button button--primary" href="#/customer/catalog">Khám phá cửa hàng</a>}>
      Hóa đơn sẽ xuất hiện tại đây sau khi thanh toán được xác minh.
    </StatusPanel>}
    {rows.map(row => {
      const key = historyKey(row)
      return <div key={key} className="stack"><Card className="stack document-card">
        <h2>Hóa đơn #{row.invoice_id}</h2>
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
      const response = await withSession(address => putDocument(path, address, controller.signal, form))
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
