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
  const { invoice, quote, paid, enough } = state
  if (!matchesDeployment(manifest, route.hash)) return <Notice tone="error" title="Liên kết hóa đơn không đúng mạng hoặc hợp đồng">Hãy mở lại liên kết thanh toán do người bán cung cấp.</Notice>
  return <>
    <Heading title="Thanh toán hóa đơn">{invoice && <Status value={invoice.status} />}</Heading>
    {!route.invoiceId && <Notice title="Mở liên kết hóa đơn của người bán">Bạn cần liên kết hoặc mã hóa đơn để kiểm tra số tiền trước khi thanh toán.</Notice>}
    <Progress step={state.step} complete={paid} guidance={paid ? 'Thanh toán đã hoàn tất. Biên nhận có trạng thái riêng bên dưới.' : undefined} />
    <InvoiceLookup key={route.key} route={route} payment={payment} />
    <div className="customer-columns"><div className="stack"><Card className="stack"><h2>Nội dung hóa đơn</h2>
      {invoice ? <><KeyValue label="Hóa đơn" value={invoice.invoiceId} /><KeyValue label="Order ID" value={invoice.orderId} /><KeyValue label="Người bán" value={invoice.merchant} /><PublicMerchantProfile key={invoice.merchant} merchant={invoice.merchant} /><KeyValue label="Người đã thanh toán" value={invoice.customer} />
        <details><summary>Thông tin xác minh</summary><KeyValue label="Mạng" value={networkName} /><KeyValue label="Gateway" value={invoice.gatewayAddress} /></details>
      </> : <p>Chưa có thông tin hóa đơn đã xác minh.</p>}
    </Card><Card className="stack"><h2>Tài khoản thanh toán</h2><KeyValue label="Ví" value={payment.wallet?.address} /><KeyValue label="Xác thực" value={payment.authenticated ? 'Đã xác thực' : 'Chưa xác thực'} />
      <KeyValue label="NFT sở hữu" value={view?.nftCount} /><KeyValue label="Số dư MyUSD" value={view?.balance !== undefined ? rawToMyusd(view.balance) : null} />
      <details><summary>Quyền sử dụng MyUSD</summary><KeyValue label="Allowance" value={view?.allowance !== undefined ? rawToMyusd(view.allowance) : null} /></details>
    </Card></div>
    <AmountSummary title={paid ? 'Số tiền đã thanh toán' : 'Thông tin thanh toán'} amount={paid ? invoice.paidAmount : quote?.paid ?? invoice?.originalAmount}>
      <KeyValue label="Giá gốc" value={invoice ? `${invoice.originalAmount} MyUSD` : null} /><KeyValue label={paid ? 'Giảm giá khi thanh toán' : 'Ưu đãi hiện tại'} value={paid ? `${invoice.discountAmount} MyUSD` : quote ? `${quote.discount} MyUSD · ${quote.discountBps / 100}%` : null} />
      {!paid && <>
        {quote && view?.balance !== undefined && view.balance < BigInt(quote.paidRaw) && <Notice tone="error" title="Ví không đủ MyUSD">Ví có {rawToMyusd(view.balance)} MyUSD và cần {quote.paid} MyUSD.</Notice>}
        {!payment.wallet && <Button disabled={payment.busy} onClick={payment.connect}>Kết nối MetaMask</Button>}
        {payment.wallet && !payment.authenticated && <a href="#/customer/account">Xác thực tài khoản để tiếp tục</a>}
        <Button disabled={!state.canApprove} onClick={() => setConfirmation({ operation: 'approve', quote, wallet: payment.wallet.address })}>{enough ? 'Đã cho phép MyUSD' : 'Cho phép sử dụng MyUSD'}</Button>
        <Button disabled={!state.canPay} onClick={() => setConfirmation({ operation: 'pay', quote, wallet: payment.wallet.address })}>Thanh toán {quote?.paid ?? '—'} MyUSD</Button>
        <p className="muted">Sau khi cấp quyền, kiểm tra lại số tiền trước khi thanh toán. Giá thay đổi cần được xác nhận lại.</p>
      </>}
      {paid && <><Notice title={invoice.status === 'Withdrawn' ? 'Đã thanh toán · Người bán đã rút tiền' : 'Thanh toán đã hoàn tất'}>Hóa đơn này không thể thanh toán thêm.</Notice><a className="button button--neutral" href={`#/customer/documents?${new URLSearchParams({ invoice: invoice.invoiceId, chain: String(manifest.chainId), gateway: manifest.contracts.PaymentGateway.address })}`}>Xem chứng từ</a></>}
    </AmountSummary></div>
    {paid && <Card className="stack"><h2>Biên nhận thanh toán</h2>{payment.authenticated
      ? <InvoiceDocuments key={`${payment.wallet.address}:${invoice.invoiceId}`} invoice={{ invoice_id: invoice.invoiceId, gateway_address: manifest.contracts.PaymentGateway.address }} readPrivate={payment.withDocumentSession} />
      : <><p>Đăng nhập bằng ví đã thanh toán để xem biên nhận. Không cần thanh toán lại.</p><a href="#/customer/account">Mở tài khoản ví</a></>}</Card>}
    {confirmation && confirmation.quote === quote && payment.authenticated && confirmation.wallet === payment.wallet?.address && !state.blocked && <Modal title={confirmation.operation === 'approve' ? 'Xác nhận cho phép MyUSD' : 'Xác nhận thanh toán'} onClose={() => setConfirmation(null)}>
      <KeyValue label="Ví" value={payment.wallet.address} /><KeyValue label="Gateway" value={manifest.contracts.PaymentGateway.address} /><p className="amount">{quote.paid} MyUSD</p><p>Kiểm tra số tiền và phí mạng trước khi ký trong MetaMask.</p>
      <Button onClick={() => { const { operation } = confirmation; setConfirmation(null); void payment.transact(operation, undefined, quote.paidRaw) }}>Xác nhận trong MetaMask</Button><Button variant="neutral" onClick={() => setConfirmation(null)}>Quay lại</Button>
    </Modal>}
  </>
}
