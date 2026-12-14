import { useState } from 'react'
import { usePayment } from '../../../app/providers/usePayment.js'
import { matchesDeployment, invoiceLink } from '../../transactions/model/recoveryContext.js'
import { invoiceView } from '../../transactions/model/transactionModel.js'
import { referenceVnd } from '../model/invoicePolicy.js'
import { manifest, networkName } from '../../../integrations/web3/liveApi.js'
import InvoiceLookup from '../components/InvoiceLookup.jsx'
import { InvoiceDocuments } from '../../documents/components/DocumentViews.jsx'
import MerchantInvoiceOrder from '../../marketplace/components/MerchantInvoiceOrder.jsx'
import Identifier from '../../../shared/ui/Identifier.jsx'
import { Button, Card, Heading, InvoiceIdentity, KeyValue, Modal, Notice, Product, Status } from '../../../shared/ui/index.jsx'
export default function InvoiceDetailPage({ route }) {
  const payment = usePayment()
  const [confirmation, setConfirmation] = useState(null)
  const [copied, setCopied] = useState(null)
  const orderId = new URLSearchParams(route.hash.split('?')[1]).get('order')
  const observation = payment.view?.state === 'consistent' && payment.view.invoice?.invoiceId === route.invoiceId ? payment.view.invoice : null
  const invoice = observation ? invoiceView(observation, manifest) : null
  if (!matchesDeployment(manifest, route.hash)) return <Notice tone="error" title="Liên kết hóa đơn không đúng mạng hoặc hợp đồng">Hãy dùng liên kết do người bán cung cấp.</Notice>
  const pending = !!payment.reference || payment.unresolved.length > 0
  const canWithdraw = invoice?.status === 'Paid' && payment.authenticated && !payment.busy && !pending && payment.wallet?.address.toLowerCase() === invoice.merchant.toLowerCase()
  const isOwner = invoice && payment.wallet?.address.toLowerCase() === invoice.merchant.toLowerCase()
  const created = payment.createdInvoice?.invoiceId === invoice?.id && payment.createdInvoice?.wallet?.toLowerCase() === payment.wallet?.address.toLowerCase()
  const canUpload = isOwner && (created || payment.invoices.some(row => row.index.invoice_id === invoice.id))
  const originalVnd = payment.snapshot ? referenceVnd(payment.snapshot.total_amount, payment.snapshot.exchange_rate) : null
  return <div className="marketplace merchant-invoice-detail">
    <Heading title={invoice ? `Hóa đơn #${invoice.id}` : 'Chi tiết hóa đơn'} subtitle="Thông tin đơn hàng và khoản thực thu đã đối chiếu trên blockchain.">{invoice && <Status value={invoice.status} />}</Heading>
    <a className="button button--neutral marketplace-back" href="#/merchant/invoices">Về danh sách</a>
    {invoice ? <details><summary>Tra cứu hóa đơn khác</summary><InvoiceLookup key={route.key} route={route} payment={payment} /></details> : <InvoiceLookup key={route.key} route={route} payment={payment} />}
    {invoice && <>
      <div className="marketplace-columns"><Card className="stack detail-content"><h2>Thông tin đơn hàng</h2>
        <MerchantInvoiceOrder orderId={orderId} invoice={observation} fallback={<>{payment.snapshot ? <Product items={payment.snapshot.items} /> : <p className="muted">Thông tin mặt hàng chưa sẵn sàng.</p>}<KeyValue label="Mã đơn trên hóa đơn" value={invoice.orderId} /></>} />
        <KeyValue label="Merchant" value={<Identifier value={invoice.merchant} />} /><KeyValue label="Customer thực trả" value={<Identifier value={invoice.customer} />} />
        <Button variant="neutral" disabled={payment.busy} onClick={() => payment.readInvoice(invoice.id)}>Kiểm tra lại trạng thái</Button>
      </Card><Card className="stack invoice-financial"><h2>Thông tin tài chính</h2><KeyValue label="Giá gốc" value={`${invoice.original} MyUSD`} />
        <KeyValue label="Giảm giá khi thanh toán" value={invoice.discount === null ? 'Chưa có thanh toán' : `${invoice.discount} MyUSD`} />
        <KeyValue label="Thực thu" value={invoice.actualPaid === null ? 'Chưa có thanh toán' : `${invoice.actualPaid} MyUSD`} />
        <div className="invoice-withdrawable"><p className="muted">Có thể rút</p><p className="amount">{invoice.status === 'Paid' ? invoice.actualPaid : '0.00'} MyUSD</p></div>
        {originalVnd && <KeyValue label="Giá gốc quy đổi (tham khảo)" value={`${originalVnd} VND`} />}
        {invoice.status === 'Unpaid' && <><a className="button button--primary" href={invoiceLink(manifest, invoice.id)}>Mở trang thanh toán</a><Button variant="neutral" onClick={async () => {
          try { await navigator.clipboard.writeText(new URL(invoiceLink(manifest, invoice.id), window.location.href).href); setCopied('Đã sao chép liên kết thanh toán.') }
          catch { setCopied('Không sao chép được. Bạn có thể mở liên kết thanh toán phía trên.') }
        }}>Sao chép liên kết</Button></>}
        {invoice.status === 'Paid' && <Button disabled={!canWithdraw} onClick={() => setConfirmation(observation)}>Rút tiền</Button>}
        {invoice.status === 'Withdrawn' && <Notice title="Đã rút tiền">Toàn bộ khoản thực thu của hóa đơn đã được rút.</Notice>}
        {copied && <p role="status">{copied}</p>}
      </Card></div>
      {payment.authenticated && <InvoiceDocuments compact key={`${payment.wallet.address}:${invoice.id}:${created ? payment.createdInvoice.attemptId : ''}`}
        invoice={{ invoice_id: invoice.id, gateway_address: manifest.contracts.PaymentGateway.address }} readPrivate={payment.withDocumentSession}
        canUpload={canUpload} autoUpload={!!created && isOwner} />}
      <details><summary>Thông tin xác minh hóa đơn</summary><InvoiceIdentity invoice={invoice} status={invoice.status} context={{ network: networkName, gateway: invoice.gateway, merchant: invoice.merchant }} /></details>
    </>}
    {confirmation && confirmation === observation && canWithdraw && <Modal className="marketplace-modal" title="Xác nhận rút tiền" onClose={() => setConfirmation(null)}><p className="amount">{invoice.actualPaid} MyUSD</p><KeyValue label="Hóa đơn" value={invoice.id} /><KeyValue label="Ví nhận" value={<Identifier value={invoice.merchant} />} /><KeyValue label="Phí gas" value="Xác nhận qua MetaMask" /><Notice title="Rút toàn bộ khoản thực thu">Chỉ chuyển sang Withdrawn sau khi xác minh giao dịch.</Notice><div className="marketplace-actions"><Button variant="neutral" onClick={() => setConfirmation(null)}>Hủy</Button><Button onClick={() => { setConfirmation(null); void payment.transact('withdraw') }}>Xác nhận rút</Button></div></Modal>}
  </div>
}
