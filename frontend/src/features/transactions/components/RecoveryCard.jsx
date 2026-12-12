import StatusPanel from '../../../shared/ui/StatusPanel.jsx'
import { useState } from 'react'
import { Button, Card, Field, KeyValue, Notice } from '../../../shared/ui/index.jsx'
import { recoveryState, showRecovery } from '../model/transactionModel.js'
import { invoiceRoute, resolveRoute } from '../../../app/routes/routes.js'
import { manifest } from '../../../integrations/web3/liveApi.js'
const operations = { create: 'Tạo hóa đơn', approve: 'Cho phép MyUSD', pay: 'Thanh toán', withdraw: 'Rút tiền' }
export default function RecoveryCard({ payment, role, route }) {
  const [hash, setHash] = useState('')
  if (!showRecovery(payment.reference, payment.unresolved, payment.attempt, route)) return null
  const ref = payment.reference
  const selected = ref ? (payment.attempt?.attempt_id === ref.attemptId ? payment.attempt
    : payment.unresolved.find(row => row.attempt_id === ref.attemptId)) : payment.unresolved[0] ?? payment.attempt
  const state = recoveryState(ref, selected)
  const txHash = ref?.txHash ?? selected?.tx_hash
  const invoiceId = selected?.invoice_id ?? ref?.invoiceId
  const customer = role === 'customer'
  const retryFailed = payment.issue?.activity === 'recovery'
  const recovering = payment.activity === 'recovery'
  const canCancel = role === 'merchant' && ref?.operation === 'create' && !ref.txHash && !selected?.tx_hash
    && (selected ? selected.status === 'Unknown' && selected.error_category === 'wallet_rejected_unverified' : ref.phase === 'wallet_rejected')
  return <Card className="stack" aria-label="Phục hồi giao dịch"><h2>Trạng thái giao dịch</h2>
    {customer ? <StatusPanel inline label="Giao dịch" tone={recovering ? 'pending' : selected?.status === 'Failed' ? 'error' : 'warning'}
      title={recovering ? 'Đang kiểm tra lại giao dịch' : retryFailed ? 'Chưa thể xác minh lại giao dịch' : state.title}>
      {recovering ? 'Vui lòng đợi kết quả xác minh.' : retryFailed ? 'Kiểm tra kết nối rồi thử lại. Không ký lại giao dịch.' : state.hint}
    </StatusPanel> : <Notice title={state.title}>{state.hint}</Notice>}
    <KeyValue label="Thao tác" value={operations[ref?.operation ?? selected?.operation]} />
    {manifest.chainId === 11155111 && txHash && /^0x[0-9a-fA-F]{64}$/.test(txHash) && <a target="_blank" rel="noreferrer" href={`https://sepolia.etherscan.io/tx/${txHash}`}>Xem giao dịch trên Etherscan</a>}
    {invoiceId && invoiceId !== route.invoiceId && <a href={invoiceRoute(role, manifest, invoiceId)}>Mở hóa đơn liên quan</a>}
    {payment.reference && <>
      {!txHash && <details><summary>Bổ sung mã giao dịch đã gửi</summary><Field label="Mã giao dịch đã gửi (nếu có)" value={hash} onChange={event => setHash(event.target.value)} /><p className="muted">Chỉ dùng mã giao dịch của lần gửi này từ MetaMask hoặc trình khám phá blockchain.</p></details>}
      <Button disabled={payment.busy || !payment.authenticated || (!!hash && !/^0x[0-9a-fA-F]{64}$/.test(hash))} onClick={() => payment.recover(payment.reference, hash)}>Kiểm tra lại · không gửi giao dịch</Button>
      {canCancel && <><p>Chỉ hủy khi đã từ chối ký và chưa có mã giao dịch. Hệ thống sẽ kiểm tra mã đơn hàng trên blockchain trước khi mở lại bản nháp.</p><Button variant="neutral" disabled={payment.busy || !payment.authenticated || !!hash.trim()} onClick={async () => {
        const current = resolveRoute(window.location.hash)
        const draft = await payment.cancelCreate(ref)
        if (draft) {
          setHash('')
          // Keep the locked Marketplace draft context; never turn it into a
          // seemingly unrelated manual invoice after a safe cancellation.
          if (resolveRoute(window.location.hash).key === current.key
            && !(current.page === 'create' && new URLSearchParams(current.hash.split('?')[1]).has('order'))) window.location.hash = '#/merchant/create'
        }
      }}>Hủy lần tạo hóa đơn</Button></>}
    </>}
    <details><summary>Thông tin giao dịch</summary><KeyValue label="Mã yêu cầu" value={ref?.attemptId ?? selected?.attempt_id} /><KeyValue label="Mã giao dịch" value={txHash} /></details>
    {payment.unresolved.map(row => <div className="document-row" key={row.attempt_id}><div><strong>{operations[row.operation]} · {row.status === 'Pending' ? 'Đang chờ' : 'Chưa rõ kết quả'}</strong></div><Button disabled={payment.busy} variant="neutral" onClick={() => { setHash(''); payment.chooseAttempt(row) }}>Chọn lần thử</Button></div>)}
  </Card>
}
