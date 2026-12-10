import { useState } from 'react'
import { Button,Card,Field,KeyValue,Notice } from '../merchant/components.jsx'
import { recoveryState } from './liveModel.js'

export default function RecoveryCard({ payment, onCreateCancelled }) {
  const [hash,setHash]=useState('')
  const state=recoveryState(payment.reference,payment.attempt)
  if(!payment.reference && !payment.unresolved.length && !payment.attempt) return null
  const ref = payment.reference
  const selected = payment.attempt?.attempt_id === ref?.attemptId ? payment.attempt
    : payment.unresolved.find(row => row.attempt_id === ref?.attemptId)
  const canCancel = onCreateCancelled && ref?.operation === 'create' && !ref.txHash && !selected?.tx_hash
    && (selected ? selected.status === 'Unknown' && selected.error_category === 'wallet_rejected_unverified'
      : ref.phase === 'wallet_rejected')
  return <Card className="stack" aria-label="Phục hồi giao dịch">
    <h2>Trạng thái giao dịch</h2>
    {payment.reference && <><Notice title={state.title}>{state.hint}</Notice>
      <KeyValue label="Thao tác" value={payment.reference.operation} />
      <KeyValue label="Attempt ID" value={payment.reference.attemptId} />
      <KeyValue label="Transaction hash" value={payment.reference.txHash??payment.attempt?.tx_hash??'Chưa biết'} />
      {!payment.reference.txHash && !payment.attempt?.tx_hash && <><Field label="Tx hash đã gửi (nếu có)" value={hash} onChange={e=>setHash(e.target.value)} />
        <p className="muted">Chỉ dùng hash lấy từ ví/explorer của lần gửi này. Backend sẽ kiểm tra; không nhập hash đoán hoặc ký lại.</p></>}
      <Button disabled={payment.busy||!payment.authenticated||!!hash&&!/^0x[0-9a-fA-F]{64}$/.test(hash)} onClick={()=>payment.recover(payment.reference,hash)}>Kiểm tra lại · không gửi giao dịch</Button>
      {canCancel && <>
        <p className="muted">Nếu đã từ chối ký và MetaMask không có hash cho lần này, bạn có thể hủy lần tạo. App sẽ kiểm tra Order ID trên blockchain trước khi mở lại bản nháp.</p>
        <Button variant="neutral" disabled={payment.busy||!payment.authenticated||!!hash.trim()} onClick={async()=>{
          const draft = await payment.cancelCreate(ref)
          if (draft) { setHash(''); onCreateCancelled(draft) }
        }}>Hủy lần tạo hóa đơn</Button>
      </>}
    </>}
    {!payment.reference && payment.attempt && <Notice title={state.title}>{state.hint}</Notice>}
    {payment.unresolved.map(row=><div className="document-row" key={row.attempt_id}><div><strong>{row.operation} · {row.status}</strong><p className="muted">{row.attempt_id}</p></div><Button disabled={payment.busy} variant="neutral" onClick={()=>{setHash('');payment.chooseAttempt(row)}}>Chọn lần thử</Button></div>)}
  </Card>
}
