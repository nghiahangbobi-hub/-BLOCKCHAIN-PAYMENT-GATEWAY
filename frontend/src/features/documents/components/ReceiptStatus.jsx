import StatusPanel from '../../../shared/ui/StatusPanel.jsx'
import { useCallback, useEffect, useRef, useState } from 'react'
import { getDocument, invoiceDocumentPath, putDocument } from '../../../integrations/api/documentApi.js'
import { useVisibleRefresh } from '../../../shared/lib/useVisibleRefresh.js'
import { Button, Modal, Notice } from '../../../shared/ui/index.jsx'
import { usePayment } from '../../../app/providers/usePayment.js'

function receiptMatches(data, invoice) {
  return typeof data?.receipt_id === 'string' && data.receipt_id.length > 0
    && typeof data.cid === 'string' && data.cid.length > 0
    && data.invoice_id === invoice.invoice_id
    && data.gateway_address?.toLowerCase() === invoice.gateway_address.toLowerCase()
}

// Receipt generation is an explicit document retry, never a payment retry.
export default function ReceiptStatus({ invoice, readPrivate, compact = false }) {
  const { perform } = usePayment()
  const [result, setResult] = useState(null), [action, setAction] = useState(null)
  const [preview, setPreview] = useState(null), [fileError, setFileError] = useState(null)
  const pending = useRef(null), path = invoiceDocumentPath(invoice, 'receipts')
  const { invoice_id, gateway_address } = invoice
  const filename = `receipt-${invoice_id}.pdf`
  const ready = !!result?.data
  const denied = [401, 403].includes(result?.error?.status)
  const preparing = [404, 409].includes(result?.error?.status)
  const request = useCallback(async (operation) => {
    if (pending.current) return
    const controller = new AbortController()
    const { signal } = controller
    const pdf = operation === 'preview' || operation === 'download'
    pending.current = controller
    setAction(operation)
    setFileError(null)
    try {
      const read = () => readPrivate(wallet => {
        if (pdf) return getDocument(`${path}/pdf`, wallet, signal, { pdf: true })
        return operation === 'issue' ? putDocument(path, wallet, signal) : getDocument(path, wallet, signal)
      })
      const data = await (operation !== 'check' && perform ? perform(read, {
        label: operation === 'issue' ? 'Đang tạo biên lai' : operation === 'preview' ? 'Đang mở biên lai PDF' : 'Đang tải biên lai PDF', mutation: operation === 'issue',
      }) : read())
      if (signal.aborted || data === undefined) return
      if (!pdf) {
        if (!receiptMatches(data, { invoice_id, gateway_address })) throw Error('Invalid receipt reference')
        setResult({ data })
        return
      }
      const url = URL.createObjectURL(data)
      if (operation === 'preview') setPreview(url)
      else {
        const link = document.createElement('a')
        link.href = url
        link.download = filename
        link.click()
        window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
    } catch (error) {
      if (signal.aborted) return
      if (pdf && ![401, 403, 404].includes(error.status)) setFileError(error)
      else setResult({ error })
    } finally {
      if (pending.current === controller) {
        pending.current = null
        setAction(null)
      }
    }
  }, [path, readPrivate, invoice_id, gateway_address, filename, perform])
  const check = useCallback(() => request('check'), [request])
  useEffect(() => {
    let active = true
    queueMicrotask(() => { if (active) void check() })
    return () => {
      active = false
      pending.current?.abort()
      pending.current = null
    }
  }, [check])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  useVisibleRefresh(check, !denied && (preparing || [503, 504].includes(result?.error?.status)))

  const title = !result ? 'Đang kiểm tra biên lai' : ready ? 'Biên lai đã sẵn sàng'
    : denied ? 'Ví hiện tại không có quyền xem biên lai' : preparing ? 'Biên lai chưa sẵn sàng' : 'Dịch vụ biên lai chưa khả dụng'
  const tone = ready ? 'success' : !result || preparing ? 'pending' : 'error'
  const message = denied ? 'Chọn ví có quyền trong MetaMask rồi đăng nhập lại.'
    : preparing ? 'Biên lai được tạo sau khi thanh toán đã được xác minh. Trang sẽ tự kiểm tra lại.'
    : result?.error ? 'Có thể kiểm tra lại biên lai mà không cần thanh toán lại.' : null
  return <section className="stack receipt-status" aria-label="Biên lai PDF">
    <StatusPanel inline={compact || ready} label="Biên lai PDF" tone={tone} title={title}>
      {message}
    </StatusPanel>
    <div className="actions">
      {result?.error && !denied && <Button disabled={!!action} onClick={() => request('issue')}>{action === 'issue' ? 'Đang tạo lại biên lai…' : 'Thử tạo lại biên lai'}</Button>}
      <Button variant="neutral" disabled={!ready || !!action} onClick={() => request('preview')}>{action === 'preview' ? 'Đang mở PDF…' : 'Xem biên lai PDF'}</Button>
      <Button disabled={!ready || !!action} onClick={() => request('download')}>{action === 'download' ? 'Đang tải PDF…' : 'Tải biên lai PDF'}</Button>
    </div>
    {fileError && <Notice tone="error" title="Chưa mở được tệp PDF">
      {fileError.code === 'document_block_missing' ? 'Biên lai đã được lưu nhưng tệp trên IPFS đang không truy cập được. Hãy thử lại sau.'
        : 'Không tải được tệp. Kiểm tra kết nối rồi thử lại.'}
    </Notice>}
    {preview && <Modal className="receipt-preview" title={`Biên lai hóa đơn #${invoice_id}`} onClose={() => setPreview(null)}>
      <div className="receipt-preview-actions">
        <a className="button button--primary" href={preview} download={filename}>Tải PDF</a>
        <Button variant="neutral" onClick={() => setPreview(null)}>Đóng PDF</Button>
      </div>
      <iframe src={preview} title="Nội dung biên lai PDF"/>
    </Modal>}
  </section>
}
