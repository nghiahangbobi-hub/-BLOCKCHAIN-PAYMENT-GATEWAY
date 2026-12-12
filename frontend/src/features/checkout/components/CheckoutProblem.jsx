import { networkName } from '../../../integrations/web3/liveApi.js'
import { rawToMyusd } from '../../../shared/lib/money.js'
import { Button, Card, KeyValue } from '../../../shared/ui/index.jsx'
import StatusPanel from '../../../shared/ui/StatusPanel.jsx'

export default function CheckoutProblem({ problem, invoiceId, view, reload, busy }) {
  const { title, tone, body, balance, retry } = problem
  return <div className="customer-columns payment-state-columns">
    <Card className="payment-state-information">
      <StatusPanel inline tone={tone} title={title} label="Thanh toán">{body}</StatusPanel>
      {invoiceId && <KeyValue label="Mã hóa đơn" value={invoiceId} />}
      <KeyValue label="Mạng" value={networkName} />
      {balance && view?.balance !== undefined && <KeyValue label="Số dư ví" value={`${rawToMyusd(view.balance)} MyUSD`} />}
    </Card>
    <Card className="payment-state-actions">
      {balance && view?.quote && <><span className="muted">Cần thanh toán</span><p className="amount">{view.quote.paid} MyUSD</p></>}
      {retry !== false && reload && <Button disabled={busy} onClick={reload}>{balance ? 'Kiểm tra lại số dư' : 'Kiểm tra lại trạng thái'}</Button>}
      <a className="button button--neutral" href="#/customer/orders">Đơn hàng của tôi</a>
      <a className="button button--subtle" href="#/customer/home">Về trang chủ</a>
    </Card>
  </div>
}
