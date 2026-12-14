import CheckoutProblem from '../../checkout/components/CheckoutProblem.jsx'
import { checkoutFeedback, orderStep } from '../../checkout/model/checkoutFeedback.js'
import StatusPanel from '../../../shared/ui/StatusPanel.jsx'
import { useCallback, useEffect, useState } from 'react'
import { formatEther } from 'ethers'
import { usePayment } from '../../../app/providers/usePayment.js'
import { createMarketplaceApi } from '../../../integrations/api/marketplaceApi.js'
import { manifest, networkName } from '../../../integrations/web3/liveApi.js'
import { rawToMyusd } from '../../../shared/lib/money.js'
import { Button, Card, Heading, KeyValue, Modal, Notice } from '../../../shared/ui/index.jsx'
import { checkoutState } from '../../checkout/model/checkoutState.js'
import { matchesDeployment } from '../../transactions/model/recoveryContext.js'
import Progress from '../../checkout/components/Progress.jsx'
import { InvoiceDocuments } from '../../documents/components/DocumentViews.jsx'
import InvoiceReward from '../../loyalty/components/InvoiceReward.jsx'
import Identifier from '../../../shared/ui/Identifier.jsx'
import { useMarketplace } from '../model/useMarketplace.js'
import { marketplaceLink, needsPaymentReview, orderMatchesInvoice, ownedRows, vipTier } from '../model/marketplace.js'
import { ResourceState, SnapshotProduct, WalletAccess } from '../components/MarketplaceViews.jsx'

const api = createMarketplaceApi()
export default function OrderCheckoutPage({ route }) {
  const payment = usePayment()
  if (!route.invoiceId || !matchesDeployment(manifest, route.hash)) {
    return <StatusPanel label="Thanh toán" title="Liên kết hóa đơn không hợp lệ"
      actions={<a href="#/customer/orders">Đơn hàng của tôi</a>}>Hãy mở lại hóa đơn từ đúng đơn hàng.</StatusPanel>
  }
  const missing = payment.issue?.invoiceId === route.invoiceId && payment.issue.code === 'invoice_not_found'
  return <div className="marketplace"><WalletAccess beforeLogin={!missing && <Progress compact step={0} />}><Checkout route={route} /></WalletAccess></div>
}
function Checkout({ route }) {
  const payment = usePayment(), [confirmation, setConfirmation] = useState(null)
  const orderId = new URLSearchParams(route.hash.split('?')[1]).get('order') ?? ''
  const read = useCallback(async (address, signal) => ownedRows([await api.order(orderId, 'customer', { signal })], address, 'customer')[0], [orderId])
  const resource = useMarketplace(route.key, read), order = resource.data
  const view = order?.invoice_id === route.invoiceId && payment.view?.state === 'consistent'
    && orderMatchesInvoice(order, payment.view.invoice, manifest) ? payment.view : null
  const state = checkoutState({ ...payment, view })
  const problem = checkoutFeedback(payment, route.invoiceId, state)
  const { invoice, quote, paid } = state
  const refresh = resource.reload
  useEffect(() => { if (payment.attempt?.invoice_id === route.invoiceId) refresh() }, [refresh, payment.attempt?.invoice_id, payment.attempt?.status, route.invoiceId])
  const review = needsPaymentReview(order, invoice)
  const ready = (!problem || problem.price) && resource.status === 'ready' && !resource.error && !review && order?.status === 'AWAITING_PAYMENT'
    && order?.expected_payer.toLowerCase() === payment.wallet?.address.toLowerCase()
    && order?.invoice_id === route.invoiceId && matchesDeployment(manifest, route.hash)
  async function reload() { resource.reload(); if (route.invoiceId) await payment.readInvoice(route.invoiceId) }
  async function sign() {
    const selected = confirmation
    setConfirmation(null)
    if (!selected || selected.quote !== quote || !ready) return
    const result = await resource.mutate(async () => {
      const fresh = await api.order(orderId, 'customer')
      if (fresh.status !== 'AWAITING_PAYMENT' || !orderMatchesInvoice(fresh, invoice, manifest)) throw Error('Đơn hàng đã thay đổi. Hãy tải lại trước khi ký.')
      return payment.transact(selected.operation, undefined, selected.quote.paidRaw)
    })
    if (result) resource.reload()
  }
  const showProblem = !review && !paid && problem && !problem.price
  const reading = !invoice && payment.busy && !problem
  return <>
    <Heading title={paid ? 'Thanh toán hóa đơn' : 'Kiểm tra và thanh toán'} subtitle="Hóa đơn được lấy từ đơn hàng và đối chiếu trên blockchain.">
      {!(order && showProblem) && resource.status !== 'error' && <Button variant="neutral" disabled={payment.busy || resource.pending} onClick={reload}>Đọc lại trạng thái</Button>}</Heading>
    <a className="button button--neutral marketplace-back" href={marketplaceLink('customer', 'order', orderId)}>Về chi tiết đơn</a>
    {!review && !showProblem && resource.status !== 'error' && (paid || invoice || reading || resource.status === 'loading') &&
      <Progress compact step={orderStep(payment, state)} complete={paid} />}
    <ResourceState resource={resource}>{order && <>
      {review ? <Card className="stack"><StatusPanel inline label="Đối soát" tone="warning" title="Cần kiểm tra thanh toán">
        Người bán đang đối chiếu thông tin thanh toán. Tài khoản vẫn được giữ chỗ. Không thanh toán lại.
      </StatusPanel>
        <KeyValue label="Ví dự kiến" value={order.expected_payer} /><KeyValue label="Ví thực trả" value={order.actual_payer ?? invoice?.customer} /><KeyValue label="Mã giao dịch" value={order.verified_tx_hash} /></Card>
        : showProblem ? <CheckoutProblem problem={problem} invoiceId={route.invoiceId} view={view} busy={payment.busy || resource.pending} reload={reload} />
        : paid ? <Card className="stack payment-result"><div className="result-check" aria-hidden="true">✓</div><h2>Thanh toán thành công</h2><p className="amount">{invoice.paidAmount} MyUSD</p>
          <KeyValue label="Mã đơn hàng" value={<Identifier value={order.order_id} />} /><KeyValue label="Mã hóa đơn" value={invoice.invoiceId} /><KeyValue label="Mã giao dịch" value={order.verified_tx_hash ? <Identifier value={order.verified_tx_hash} /> : 'Đang đồng bộ bằng chứng thanh toán'} />
          <KeyValue label="Giảm giá đã áp dụng" value={`${invoice.discountAmount} MyUSD`} />
          {invoice.status === 'Withdrawn' && <Notice tone="success" title="Người bán đã rút tiền">Thanh toán của bạn đã hoàn tất.</Notice>}
          <InvoiceReward invoice={invoice} />
          <p className="muted">NFT mới áp dụng cho lần thanh toán tiếp theo.</p>
          {order.status !== 'PAID' && <Notice title="Đang đối soát đơn hàng">Blockchain đã ghi nhận thanh toán. Trang sẽ tự kiểm tra lại. Không thanh toán thêm.</Notice>}
          <div className="marketplace-actions"><a className="button button--primary" href="#/customer/orders">Đơn hàng của tôi</a><a className="button button--neutral" href="#/customer/catalog">Khám phá tài khoản</a><a className="button button--subtle" href="#/customer/nft">NFT & VIP</a></div>
        </Card> : reading ? null : !view || (!ready && !resource.error) ?
          <StatusPanel label="Thanh toán" tone="warning" title="Chưa đối chiếu được hóa đơn"
            actions={<a href="#/customer/orders">Đơn hàng của tôi</a>}>
            Kiểm tra đơn hàng và ví thanh toán, sau đó đọc lại trạng thái. Không gửi lại giao dịch.
          </StatusPanel>
          : <div className="marketplace-columns"><div className="stack"><Card className="stack"><SnapshotProduct snapshot={order.product_snapshot} /><KeyValue label="Mã đơn hàng" value={<Identifier value={order.order_id} />} /><KeyValue label="Mã hóa đơn" value={order.invoice_id} /><KeyValue label="Mạng" value={networkName} /></Card>
          <Card className="stack"><h2>Ví thanh toán</h2><KeyValue label="Ví đã xác thực" value={<Identifier value={payment.wallet.address} />} /><KeyValue label="Số dư MyUSD" value={view?.balance !== undefined ? `${rawToMyusd(view.balance)} MyUSD` : null} /><KeyValue label="Số dư ETH" value={payment.wallet?.ethWei ? `${formatEther(payment.wallet.ethWei)} ETH` : null} /><KeyValue label="Hạn mức MyUSD còn lại" value={view?.allowance !== undefined ? `${rawToMyusd(view.allowance)} MyUSD` : null} /></Card></div>
          <Card className="stack"><h2>Thông tin thanh toán</h2><KeyValue label="Giá gốc" value={`${order.price_snapshot} MyUSD`} /><KeyValue label={`VIP ${vipTier(quote?.discountBps)} · ${quote ? quote.discountBps / 100 : '—'}%`} value={quote ? `${quote.discount} MyUSD` : null} /><p className="muted">Thực trả</p><p className="amount">{quote?.paid ?? '—'} MyUSD</p>
            {problem?.price && <StatusPanel inline label="Giá mới" title={problem.title} tone="warning">{problem.body}</StatusPanel>}
            {payment.allowancePending && <Notice title="Hạn mức MyUSD đang chờ xác nhận"><a href="#/customer/account">Kiểm tra trong Tài khoản của tôi</a></Notice>}
            {ready && state.canApprove && <Button disabled={resource.pending} onClick={() => setConfirmation({ operation: 'approve', quote })}>Cấp quyền {quote.paid} MyUSD</Button>}
            {ready && state.canPay && <><Notice tone="success" title="Hạn mức hiện tại đã đủ" />
              <Button disabled={resource.pending} onClick={() => setConfirmation({ operation: 'pay', quote })}>Thanh toán {quote.paid} MyUSD</Button></>}
            <p className="muted">Cấp quyền đặt hạn mức cho hợp đồng. MyUSD chỉ bị trừ khi bạn thanh toán. Phí mạng trả bằng ETH.</p>
          </Card></div>}
      {paid && !review && order.status === 'PAID' && <InvoiceDocuments compact key={`${payment.wallet.address}:${order.invoice_id}`} invoice={{ invoice_id: order.invoice_id, gateway_address: order.gateway_address }} readPrivate={payment.withDocumentSession} />}
    </>}</ResourceState>
    {confirmation && confirmation.quote === quote && ready && !state.blocked && <Modal className="marketplace-modal" title={confirmation.operation === 'approve' ? 'Xác nhận cấp quyền MyUSD' : 'Xác nhận thanh toán'} onClose={() => setConfirmation(null)}>
      <KeyValue label="Hợp đồng thanh toán" value={order.gateway_address} /><p className="amount">{quote.paid} MyUSD</p>
      {confirmation.operation === 'approve' && <p>Giao dịch này đặt hạn mức sử dụng MyUSD cho hợp đồng. Bạn xác nhận thanh toán ở bước tiếp theo.</p>}
      <p className="muted">Kiểm tra số tiền và phí mạng trong MetaMask. Giá thay đổi cần xác nhận lại.</p><Button onClick={sign}>Xác nhận trong MetaMask</Button>
    </Modal>}
  </>
}
