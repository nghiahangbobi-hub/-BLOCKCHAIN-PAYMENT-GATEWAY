import { useState } from 'react'
import { manifest, networkName } from '../../../integrations/web3/liveApi.js'
import { parseAllowance } from '../../../integrations/web3/allowance.js'
import { rawToMyusd } from '../../../shared/lib/money.js'
import { Button, Card, Field, KeyValue, Modal, Notice } from '../../../shared/ui/index.jsx'

export default function AllowanceSettings({ payment }) {
  const [value, setValue] = useState('')
  const [confirmedAmount, setConfirmedAmount] = useState(null)
  const gateway = manifest.contracts.PaymentGateway.address
  const { assets, allowancePending, allowanceStatus, authenticated, busy, wallet } = payment
  const canEdit = authenticated && !busy && !allowancePending && !payment.reference && !payment.unresolved.length
  let amount = null
  try { amount = rawToMyusd(parseAllowance(value)) } catch { /* Keep the button disabled for invalid input. */ }
  return <Card className="stack">
    <h2>Hạn mức thanh toán MyUSD</h2>
    <KeyValue label="Hạn mức MyUSD còn lại" value={assets ? `${rawToMyusd(BigInt(assets.allowance))} MyUSD` : null} />
    <p className="muted">Đơn hàng có số tiền phải trả trong hạn mức còn lại sẽ chuyển thẳng tới xác nhận thanh toán. Số MyUSD đã trả sẽ được trừ khỏi hạn mức.</p>
    {authenticated ? <>
      <Field label="Hạn mức mới (MyUSD)" value={value} placeholder="Ví dụ 500,00" inputMode="decimal" maxLength={80}
        disabled={!canEdit} onChange={event => setValue(event.target.value)} />
      {value && !amount && <p role="status">Nhập số lớn hơn 0 với tối đa hai chữ số thập phân.</p>}
      <div className="marketplace-actions">
        <Button disabled={!canEdit || !amount} onClick={() => setConfirmedAmount(amount)}>Đặt hạn mức MyUSD</Button>
        <Button variant="neutral" disabled={busy} onClick={payment.readAssets}>Đọc lại tài sản</Button>
      </div>
    </> : <p>Ký đăng nhập để đặt hạn mức cho ví này.</p>}
    {allowancePending && <Notice title="Hạn mức đang chờ xác nhận">
      Đang kiểm tra giao dịch cấp quyền {allowancePending.amount} MyUSD trên {networkName}.
    </Notice>}
    {allowancePending && <div className="marketplace-actions">
      <Button variant="neutral" disabled={busy} onClick={payment.checkAllowance}>Kiểm tra lại giao dịch cấp quyền</Button>
      {manifest.chainId === 11155111 && <a href={`https://sepolia.etherscan.io/tx/${allowancePending.txHash}`} target="_blank" rel="noreferrer">Xem giao dịch trên Etherscan</a>}
    </div>}
    {allowanceStatus === 'confirmed' && <Notice tone="success" title="Giao dịch cấp quyền đã xác nhận" />}
    {allowanceStatus === 'unchanged' && <Notice title="Hạn mức hiện tại đã bằng số bạn nhập" />}
    {allowanceStatus === 'failed' && <Notice tone="error" title="Giao dịch cấp quyền thất bại">Bạn có thể đặt lại hạn mức.</Notice>}
    <details><summary>Thông tin xác minh</summary><KeyValue label="Hợp đồng được cấp quyền" value={gateway} /></details>
    <a href="#/customer/orders">Chọn đơn hàng để thanh toán</a>
    {confirmedAmount && canEdit && <Modal title="Xác nhận hạn mức MyUSD" onClose={() => setConfirmedAmount(null)}>
      <p className="amount">{confirmedAmount} MyUSD</p>
      <KeyValue label="Ví cấp quyền" value={wallet.address} />
      <KeyValue label="Hợp đồng được cấp quyền" value={gateway} />
      <KeyValue label="Mạng" value={networkName} />
      <p>Hạn mức mới thay thế hạn mức còn lại. Bạn trả phí gas để cấp quyền và sẽ xác nhận từng đơn khi thanh toán.</p>
      <Button onClick={() => { setConfirmedAmount(null); void payment.setAllowance(confirmedAmount) }}>Xác nhận trong MetaMask</Button>
      <Button variant="neutral" onClick={() => setConfirmedAmount(null)}>Quay lại</Button>
    </Modal>}
  </Card>
}
