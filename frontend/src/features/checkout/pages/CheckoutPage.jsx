import CheckoutProblem from '../components/CheckoutProblem.jsx'
import { checkoutFeedback } from '../model/checkoutFeedback.js'
import { useState } from 'react'
import { usePayment } from '../../../app/providers/usePayment.js'
import { checkoutState } from '../model/checkoutState.js'
import { matchesDeployment } from '../../transactions/model/recoveryContext.js'
import { manifest, networkName } from '../../../integrations/web3/liveApi.js'
import { rawToMyusd } from '../../../shared/lib/money.js'
import InvoiceLookup from '../../invoices/components/InvoiceLookup.jsx'
import Progress from '../components/Progress.jsx'
import { InvoiceDocuments, PublicMerchantProfile } from '../../documents/components/DocumentViews.jsx'
import { AmountSummary, Button, Card, Heading, KeyValue, Modal, Notice, Status } from '../../../shared/ui/index.jsx'
export default function CheckoutPage({ route }) {
  const payment = usePayment()
  const [confirmation, setConfirmation] = useState(null)
  const view = payment.view?.invoice?.invoiceId === route.invoiceId ? payment.view : null
  const state = checkoutState({ ...payment, view })
  const { invoice, quote, paid } = state
  const valid = matchesDeployment(manifest, route.hash)
  const problem = valid ? checkoutFeedback(payment, route.invoiceId, state)
    : { title: 'Liên kết hóa đơn không đúng mạng hoặc hợp đồng', body: 'Hãy mở lại liên kết thanh toán do người bán cung cấp.', retry: false }
  const lookup = valid && <InvoiceLookup key={route.key} route={route} payment={payment} />
  if (problem && !problem.price) return <>
    <Heading title="Thanh toán hóa đơn" />
    <CheckoutProblem problem={problem} invoiceId={route.invoiceId} view={view} busy={payment.busy} reload={() => payment.readInvoice(route.invoiceId)} />
    {valid && <a href="#/customer/checkout">Nhập mã hóa đơn khác</a>}
  </>
  if (!invoice) return <><Heading title="Thanh toán hóa đơn" />
    {!payment.busy && <Notice title="Mở liên kết hóa đơn của người bán">Bạn cần liên kết hoặc mã hóa đơn để kiểm tra số tiền trước khi thanh toán.</Notice>}
    {lookup}</>
  return <>
    <Heading title="Thanh toán hóa đơn">{!paid && <Status value={invoice.status} showCode={false} />}</Heading>
    <Progress step={state.step} complete={paid} guidance={paid ? 'Xem biên nhận ở cuối trang.' : undefined} />
    {paid ? <a href="#/customer/checkout">Tra cứu hóa đơn khác</a> : lookup}
    {problem?.price && <Notice title={problem.title}>{problem.body}</Notice>}
    <div className="customer-columns"><div className="stack"><Card className="stack"><h2>Nội dung hóa đơn</h2>
      <KeyValue label="Hóa đơn" value={invoice.invoiceId} /><KeyValue label="Mã đơn hàng" value={invoice.orderId} /><KeyValue label="Người bán" value={invoice.merchant} /><PublicMerchantProfile key={invoice.merchant} merchant={invoice.merchant} />{invoice.customer && <KeyValue label="Người đã thanh toán" value={invoice.customer} />}
        <details><summary>Thông tin xác minh</summary><KeyValue label="Mạng" value={networkName} /><KeyValue label="Hợp đồng thanh toán" value={invoice.gatewayAddress} /></details>

    </Card>{!paid && payment.wallet && <Card className="stack"><h2>Tài khoản thanh toán</h2><KeyValue label="Ví" value={payment.wallet?.address} /><KeyValue label="Xác thực" value={payment.authenticated ? 'Đã xác thực' : 'Chưa xác thực'} />
      <KeyValue label="NFT sở hữu" value={view?.nftCount} /><KeyValue label="Số dư MyUSD" value={view?.balance !== undefined ? rawToMyusd(view.balance) : null} />
      <KeyValue label="Hạn mức MyUSD còn lại" value={view?.allowance !== undefined ? `${rawToMyusd(view.allowance)} MyUSD` : null} />
    </Card>}</div>
    <AmountSummary showNetworkFee={!paid} title={paid ? 'Số tiền đã thanh toán' : 'Thông tin thanh toán'} amount={paid ? invoice.paidAmount : quote?.paid ?? invoice?.originalAmount}>
      <KeyValue label="Giá gốc" value={invoice ? `${invoice.originalAmount} MyUSD` : null} /><KeyValue label={paid ? 'Giảm giá khi thanh toán' : 'Ưu đãi hiện tại'} value={paid ? (invoice.discountAmount != null ? `${invoice.discountAmount} MyUSD` : null) : quote ? `${quote.discount} MyUSD · ${quote.discountBps / 100}%` : null} />
      {!paid && <>
        {!payment.wallet && <p>Kết nối MetaMask ở đầu trang để kiểm tra ưu đãi và thanh toán.</p>}
        {payment.wallet && !payment.authenticated && <a href="#/customer/account">Xác thực tài khoản để tiếp tục</a>}
        {payment.allowancePending && <Notice title="Hạn mức MyUSD đang chờ xác nhận"><a href="#/customer/account">Kiểm tra trong Tài khoản của tôi</a></Notice>}
        {state.canApprove && <Button onClick={() => setConfirmation({ operation: 'approve', quote, wallet: payment.wallet.address })}>Cấp quyền {quote.paid} MyUSD</Button>}
        {state.canPay && <Notice tone="success" title="Hạn mức hiện tại đã đủ" />}
        {state.canPay && <Button onClick={() => setConfirmation({ operation: 'pay', quote, wallet: payment.wallet.address })}>Thanh toán {quote?.paid ?? '—'} MyUSD</Button>}
        {quote && <p className="muted">Cấp quyền đặt hạn mức cho hợp đồng. MyUSD chỉ bị trừ khi bạn thanh toán.</p>}
      </>}
      {paid && <Notice tone="success" title={invoice.status === 'Withdrawn' ? 'Người bán đã rút tiền' : 'Đã thanh toán'}>Hóa đơn này không thể thanh toán thêm.</Notice>}
    </AmountSummary></div>
    {paid && <Card className="stack"><h2>Biên nhận thanh toán</h2>{payment.authenticated
      ? <InvoiceDocuments key={`${payment.wallet.address}:${invoice.invoiceId}`} invoice={{ invoice_id: invoice.invoiceId, gateway_address: manifest.contracts.PaymentGateway.address }} readPrivate={payment.withDocumentSession} />
      : <><p>Đăng nhập bằng ví đã thanh toán để xem biên nhận.</p><a href="#/customer/account">Mở tài khoản ví</a></>}</Card>}
    {confirmation && confirmation.quote === quote && payment.authenticated && confirmation.wallet === payment.wallet?.address && !state.blocked && <Modal title={confirmation.operation === 'approve' ? 'Xác nhận cấp quyền MyUSD' : 'Xác nhận thanh toán'} onClose={() => setConfirmation(null)}>
      <KeyValue label="Ví" value={payment.wallet.address} /><KeyValue label="Hợp đồng thanh toán" value={manifest.contracts.PaymentGateway.address} /><p className="amount">{quote.paid} MyUSD</p><p>Kiểm tra số tiền và phí mạng trước khi ký trong MetaMask.</p>
      {confirmation.operation === 'approve' && <p>Giao dịch này đặt hạn mức sử dụng MyUSD cho hợp đồng. Bạn xác nhận thanh toán ở bước tiếp theo.</p>}
      <Button onClick={() => { const { operation } = confirmation; setConfirmation(null); void payment.transact(operation, undefined, quote.paidRaw) }}>Xác nhận trong MetaMask</Button><Button variant="neutral" onClick={() => setConfirmation(null)}>Quay lại</Button>
    </Modal>}
  </>
}
