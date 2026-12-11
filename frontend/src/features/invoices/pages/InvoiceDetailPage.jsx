import { useState } from 'react'
import { usePayment } from '../../../app/providers/usePayment.js'
import { matchesDeployment, invoiceLink } from '../../transactions/model/recoveryContext.js'
import { invoiceView } from '../../transactions/model/transactionModel.js'
import { referenceVnd } from '../model/invoicePolicy.js'
import { manifest, networkName } from '../../../integrations/web3/liveApi.js'
import InvoiceLookup from '../components/InvoiceLookup.jsx'
import { InvoiceDocuments } from '../../documents/components/DocumentViews.jsx'
import { AmountSummary, Button, Card, Heading, InvoiceIdentity, KeyValue, Modal, Notice, Product } from '../../../shared/ui/index.jsx'
export default function InvoiceDetailPage({ route }) {
  const payment = usePayment()
  const [confirmation, setConfirmation] = useState(null)
  const [copied, setCopied] = useState(null)
  const observation = payment.view?.state === 'consistent' && payment.view.invoice?.invoiceId === route.invoiceId ? payment.view.invoice : null
  const invoice = observation ? invoiceView(observation, manifest) : null
  if (!matchesDeployment(manifest, route.hash)) return <Notice tone="error" title="Liên kết hóa đơn không đúng mạng hoặc hợp đồng">Hãy dùng liên kết do người bán cung cấp.</Notice>
  const pending = !!payment.reference || payment.unresolved.length > 0
  const canWithdraw = invoice?.status === 'Paid' && payment.authenticated && !payment.busy && !pending && payment.wallet?.address.toLowerCase() === invoice.merchant.toLowerCase()
  const isOwner = invoice && payment.wallet?.address.toLowerCase() === invoice.merchant.toLowerCase()
  const created = payment.createdInvoice?.invoiceId === invoice?.id && payment.createdInvoice?.wallet?.toLowerCase() === payment.wallet?.address.toLowerCase()
  const canUpload = isOwner && (created || payment.invoices.some(row => row.index.invoice_id === invoice.id))
  const vnd = payment.snapshot ? referenceVnd(payment.snapshot.total_amount, payment.snapshot.exchange_rate) : null
  return <>
    <Heading title="Chi tiết hóa đơn"><a className="button button--subtle" href="#/merchant/invoices">Về danh sách</a></Heading>
    <InvoiceLookup key={route.key} route={route} payment={payment} />
    {invoice && <>
      <InvoiceIdentity invoice={invoice} status={invoice.status} context={{ network: networkName, gateway: invoice.gateway, merchant: invoice.merchant }} />
      <div className="two-columns"><Card className="stack detail-content"><h2>Nội dung hóa đơn</h2>
        {payment.snapshot ? <Product items={payment.snapshot.items} /> : <p className="muted">Thông tin mặt hàng chưa sẵn sàng.</p>}
        <KeyValue label="Order ID" value={invoice.orderId} /><KeyValue label="Người bán" value={invoice.merchant} /><KeyValue label="Người đã thanh toán" value={invoice.customer} />
        <Button variant="neutral" disabled={payment.busy} onClick={() => payment.readInvoice(invoice.id)}>Kiểm tra lại trạng thái</Button>
      </Card><AmountSummary title="Giá gốc" amount={invoice.original} vnd={vnd}>
        <KeyValue label="Giảm giá khi thanh toán" value={invoice.discount === null ? 'Chưa có thanh toán' : `${invoice.discount} MyUSD`} />
        <KeyValue label="Thực thu" value={invoice.actualPaid === null ? 'Chưa có thanh toán' : `${invoice.actualPaid} MyUSD`} />
        {invoice.status === 'Unpaid' && <><a className="button button--primary" href={invoiceLink(manifest, invoice.id)}>Mở trang thanh toán</a><Button variant="neutral" onClick={async () => {
          try { await navigator.clipboard.writeText(new URL(invoiceLink(manifest, invoice.id), window.location.href).href); setCopied('Đã sao chép liên kết thanh toán.') }
          catch { setCopied('Không sao chép được. Bạn có thể mở liên kết thanh toán phía trên.') }
        }}>Sao chép liên kết</Button></>}
        {invoice.status === 'Paid' && <Button disabled={!canWithdraw} onClick={() => setConfirmation(observation)}>Rút tiền</Button>}
        {invoice.status === 'Withdrawn' && <Notice title="Đã rút tiền">Toàn bộ khoản thực thu của hóa đơn đã được rút.</Notice>}
        {copied && <p role="status">{copied}</p>}
      </AmountSummary></div>
      {payment.authenticated && <InvoiceDocuments key={`${payment.wallet.address}:${invoice.id}:${created ? payment.createdInvoice.attemptId : ''}`}
        invoice={{ invoice_id: invoice.id, gateway_address: manifest.contracts.PaymentGateway.address }} readPrivate={payment.withDocumentSession}
        canUpload={canUpload} autoUpload={!!created && isOwner} />}
    </>}
    {confirmation && confirmation === observation && canWithdraw && <Modal title="Xác nhận rút tiền" onClose={() => setConfirmation(null)}><KeyValue label="Hóa đơn" value={invoice.id} /><KeyValue label="Ví nhận" value={invoice.merchant} /><p className="amount">{invoice.actualPaid} MyUSD</p><p>Rút toàn bộ thực thu. Kiểm tra phí mạng trong MetaMask trước khi ký.</p><Button onClick={() => { setConfirmation(null); void payment.transact('withdraw') }}>Xác nhận trong MetaMask</Button><Button variant="neutral" onClick={() => setConfirmation(null)}>Quay lại</Button></Modal>}
  </>
}
