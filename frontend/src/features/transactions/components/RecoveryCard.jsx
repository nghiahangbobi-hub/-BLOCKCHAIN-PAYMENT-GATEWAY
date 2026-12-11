import { useState } from 'react'
import { Button, Card, Field, KeyValue, Notice } from '../../../shared/ui/index.jsx'
import { recoveryState } from '../model/transactionModel.js'
import { invoiceRoute } from '../../../app/routes/routes.js'
import { manifest } from '../../../integrations/web3/liveApi.js'
const operations = { create: 'Tạo hóa đơn', approve: 'Cho phép MyUSD', pay: 'Thanh toán', withdraw: 'Rút tiền' }
export default function RecoveryCard({ payment, role }) {
  const [hash, setHash] = useState('')
  const state = recoveryState(payment.reference, payment.attempt)
  if (!payment.reference && !payment.unresolved.length && !payment.attempt) return null
  const txHash = payment.reference?.txHash ?? payment.attempt?.tx_hash
  const invoiceId = payment.attempt?.invoice_id ?? payment.reference?.invoiceId
  const ref = payment.reference
  const selected = payment.attempt?.attempt_id === ref?.attemptId ? payment.attempt : payment.unresolved.find(row => row.attempt_id === ref?.attemptId)
  const canCancel = role === 'merchant' && ref?.operation === 'create' && !ref.txHash && !selected?.tx_hash
    && (selected ? selected.status === 'Unknown' && selected.error_category === 'wallet_rejected_unverified' : ref.phase === 'wallet_rejected')
  return <Card className="stack" aria-label="Phục hồi giao dịch"><h2>Trạng thái giao dịch</h2>
    <Notice title={state.title}>{state.hint}</Notice>
    <KeyValue label="Thao tác" value={operations[payment.reference?.operation ?? payment.attempt?.operation]} />
    {manifest.chainId === 11155111 && txHash && /^0x[0-9a-fA-F]{64}$/.test(txHash) && <a target="_blank" rel="noreferrer" href={`https://sepolia.etherscan.io/tx/${txHash}`}>Xem giao dịch trên explorer</a>}
    {invoiceId && <a href={invoiceRoute(role, manifest, invoiceId)}>Mở hóa đơn liên quan</a>}
    {payment.reference && <>
      {!txHash && <details><summary>Bổ sung mã giao dịch đã gửi</summary><Field label="Tx hash đã gửi (nếu có)" value={hash} onChange={event => setHash(event.target.value)} /><p className="muted">Chỉ dùng mã giao dịch của lần gửi này từ MetaMask hoặc explorer.</p></details>}
      <Button disabled={payment.busy || !payment.authenticated || (!!hash && !/^0x[0-9a-fA-F]{64}$/.test(hash))} onClick={() => payment.recover(payment.reference, hash)}>Kiểm tra lại · không gửi giao dịch</Button>
      {canCancel && <><p>Chỉ hủy khi đã từ chối ký và không có hash. Backend sẽ kiểm tra Order ID trên blockchain trước khi mở lại bản nháp.</p><Button variant="neutral" disabled={payment.busy || !payment.authenticated || !!hash.trim()} onClick={async () => { const draft = await payment.cancelCreate(ref); if (draft) { setHash(''); window.location.hash = '#/merchant/create' } }}>Hủy lần tạo hóa đơn</Button></>}
    </>}
    <details><summary>Thông tin giao dịch</summary><KeyValue label="Mã yêu cầu" value={payment.reference?.attemptId ?? payment.attempt?.attempt_id} /><KeyValue label="Transaction hash" value={txHash} /></details>
    {payment.unresolved.map(row => <div className="document-row" key={row.attempt_id}><div><strong>{operations[row.operation]} · {row.status === 'Pending' ? 'Đang chờ' : 'Chưa rõ kết quả'}</strong></div><Button disabled={payment.busy} variant="neutral" onClick={() => { setHash(''); payment.chooseAttempt(row) }}>Chọn lần thử</Button></div>)}
  </Card>
}
