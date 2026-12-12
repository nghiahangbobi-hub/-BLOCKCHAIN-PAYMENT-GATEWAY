import StatusPanel from '../../../shared/ui/StatusPanel.jsx'
import { useEffect, useRef, useState } from 'react'
import { getDocument, invoiceDocumentPath, putDocument } from '../../../integrations/api/documentApi.js'
import { Button } from '../../../shared/ui/index.jsx'

// Receipt generation is an explicit document retry, never a payment retry.
export default function ReceiptStatus({ invoice, readPrivate, compact = false }) {
  const [revision, setRevision] = useState(0), [result, setResult] = useState(null), [retrying, setRetrying] = useState(false)
  const pending = useRef(null), path = invoiceDocumentPath(invoice, 'receipts')
  const key = `${path}:${revision}`
  useEffect(() => {
    const controller = new AbortController()
    readPrivate(wallet => getDocument(path, wallet, controller.signal)).then(data => {
      if (!controller.signal.aborted && data) setResult({ key, data })
    }).catch(error => { if (!controller.signal.aborted) setResult({ key, error }) })
    return () => controller.abort()
  }, [path, key, readPrivate])
  useEffect(() => () => pending.current?.abort(), [])
  const latest = result?.key === key ? result : null
  async function retry() {
    if (pending.current) return
    const controller = new AbortController(); pending.current = controller; setRetrying(true)
    try {
      const data = await readPrivate(wallet => putDocument(path, wallet, controller.signal))
      if (!controller.signal.aborted && data) setResult({ key, data })
    } catch (error) { if (!controller.signal.aborted) setResult({ key, error }) }
    finally { pending.current = null; if (!controller.signal.aborted) setRetrying(false) }
  }
  const denied = latest?.error?.status === 403
  const preparing = [404, 409].includes(latest?.error?.status)
  const title = !latest ? 'Đang kiểm tra biên lai' : latest.data ? 'Biên lai đã sẵn sàng'
    : denied ? 'Ví hiện tại không có quyền xem biên lai' : preparing ? 'Biên lai chưa sẵn sàng' : 'Dịch vụ biên lai chưa khả dụng'
  const tone = latest?.data ? 'success' : !latest || preparing ? 'pending' : 'error'
  return <div className="stack receipt-status">
    <StatusPanel inline={compact || !!latest?.data} label="Biên lai" tone={tone} title={title}>
      {denied ? 'Chọn ví có quyền trong MetaMask rồi đăng nhập lại.' : 'Trạng thái biên lai không thay đổi khoản thanh toán. Không cần thanh toán lại.'}
    </StatusPanel>
    <div className="marketplace-actions"><Button variant="neutral" disabled={retrying || !latest} onClick={() => setRevision(value => value + 1)}>Kiểm tra biên lai</Button>
      {latest?.error && !denied && <Button disabled={retrying} onClick={retry}>{retrying ? 'Đang tạo lại biên lai…' : 'Thử tạo lại biên lai'}</Button>}</div>
  </div>
}
