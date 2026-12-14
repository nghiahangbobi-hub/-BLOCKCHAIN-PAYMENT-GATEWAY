import StatusPanel from '../../../shared/ui/StatusPanel.jsx'
import { useCallback } from 'react'
import { createMarketplaceApi } from '../../../integrations/api/marketplaceApi.js'
import { manifest, readPublicInvoice } from '../../../integrations/web3/liveApi.js'
import { Button, Card, Heading, KeyValue, Notice } from '../../../shared/ui/index.jsx'
import { createFromOrderLink, marketplaceLink, observeOrderPayment, orderInvoiceLink, ownedRows } from '../model/marketplace.js'
import { useMarketplace } from '../model/useMarketplace.js'
import { MarketplaceStatus, OrderTimeline, RequestFacts, ResourceState, SnapshotProduct, WalletAccess } from '../components/MarketplaceViews.jsx'
import { InvoiceDocuments } from '../../documents/components/DocumentViews.jsx'
import { usePayment } from '../../../app/providers/usePayment.js'

const api = createMarketplaceApi()
export default function MarketplaceDetailPage({ route }) {
  return <div className="marketplace"><WalletAccess><Detail route={route} /></WalletAccess></div>
}
function Detail({ route }) {
  const payment = usePayment()
  const role = route.role, merchant = role === 'merchant', isRequest = route.page === 'request-detail'
  const id = new URLSearchParams(route.hash.split('?')[1]).get('id') ?? ''
  const read = useCallback(async (address, signal) => {
    const request = isRequest ? ownedRows([await api.request(id, { signal })], address, role)[0] : null
    const orderId = isRequest ? request.order_id : id
    const order = orderId ? ownedRows([await api.order(orderId, role, { signal })], address, role)[0] : null
    return { request, order: await observeOrderPayment(order, manifest, readPublicInvoice, signal) }
  }, [id, role, isRequest])
  const resource = useMarketplace(route.key, read)
  const { request, order } = resource.data ?? {}
  const requestFacts = request && (merchant || !order)
  const invoiceLink = orderInvoiceLink(order, manifest, role)
  const closed = ['CANCELLED', 'REJECTED'].includes((order ?? request)?.status)
  const disabled = resource.pending || !!resource.error
  async function decide(action) {
    const result = await resource.mutate(() => api[action](id))
    if (!result) return
    if (action === 'approve') window.location.hash = createFromOrderLink(result.order.order_id)
    else resource.reload()
  }
  return <>
    <Heading title={isRequest && (!order || merchant) ? 'Chi tiết yêu cầu mua' : 'Chi tiết đơn hàng'} subtitle="Thông tin sản phẩm được lưu tại thời điểm đặt mua.">
      {resource.status !== 'error' && <Button variant="neutral" disabled={resource.pending || resource.status === 'loading'} onClick={resource.reload}>Tải lại</Button>}</Heading>
    <a className="button button--neutral marketplace-back" href={marketplaceLink(role, merchant ? 'request' : 'order')}>Về danh sách</a>
    <ResourceState resource={resource}>
      {(request || order) && <>
        {!merchant && closed && <StatusPanel label="Đặt mua" tone="warning"
          title={request?.status === 'REJECTED' ? 'Người bán đã từ chối yêu cầu' : 'Yêu cầu mua đã hủy'}
          actions={<a className="button button--primary" href="#/customer/catalog">Xem tài khoản khác</a>}>
          Yêu cầu này đã kết thúc. Bạn không cần thanh toán.
        </StatusPanel>}
        {order && !closed && <OrderTimeline status={order.paymentStatus ?? order.status} />}
        <div className="marketplace-columns">
          <Card className="stack">{requestFacts ? <><h2>Thông tin {merchant ? 'Khách hàng' : 'yêu cầu'}</h2><RequestFacts request={request} merchant={merchant} /></>
            : <><SnapshotProduct snapshot={order.product_snapshot} /><KeyValue label="Mã yêu cầu mua" value={order.request_id} /><KeyValue label="Ví người bán" value={order.merchant_wallet} /></>}</Card>
          <Card className="stack">{requestFacts && <SnapshotProduct snapshot={request.product_snapshot} />}
            <h2>{order ? 'Thông tin thanh toán' : 'Thông tin tài khoản'}</h2><KeyValue label="Giá gốc" value={`${(order ?? request).price_snapshot} MyUSD`} /><KeyValue label="Số lượng" value="1" />
            {order ? <><KeyValue label="Mã đơn hàng" value={order.order_id} /><KeyValue label="Mã hóa đơn" value={order.invoice_id} /><MarketplaceStatus status={order.paymentStatus ?? order.status} />
              {order.status === 'AWAITING_INVOICE' && <Notice title="Đang chuẩn bị hóa đơn">Chưa thể thanh toán. Người bán cần ký tạo hóa đơn và đợi xác minh.</Notice>}
              {invoiceLink && <a className="button button--primary" href={invoiceLink}>{merchant ? 'Mở hóa đơn đã xác minh' : order.paymentStatus ? 'Kiểm tra hóa đơn' : order.status === 'AWAITING_PAYMENT' ? 'Tiến hành thanh toán' : 'Xem kết quả thanh toán'}</a>}
              {order.paymentStatus === 'RECONCILING_PAYMENT' && <Notice title="Đang đối soát thanh toán">Blockchain đã ghi nhận thanh toán. Trang sẽ tự kiểm tra lại. Không thanh toán thêm.</Notice>}
              {merchant && order.status === 'AWAITING_INVOICE' && <a className="button button--primary" href={createFromOrderLink(order.order_id)}>Kiểm tra và tạo hóa đơn</a>}
              {order.status === 'PAYMENT_REVIEW' && <StatusPanel inline tone="warning" label="Đối soát" title="Cần kiểm tra thanh toán">
                Người bán cần đối chiếu giao dịch. Tài khoản vẫn được giữ chỗ. Không thanh toán lại.
              </StatusPanel>}
            </> : !merchant && !closed && <Notice title="Chưa phát sinh thanh toán">Yêu cầu mua chưa tạo hóa đơn hoặc chuyển MyUSD.</Notice>}
          </Card>
        </div>
        {order && ['PAID', 'PAYMENT_REVIEW'].includes(order.status) && <Card className="stack"><h2>Kết quả đối soát thanh toán</h2>
          <KeyValue label="Ví dự kiến" value={order.expected_payer} /><KeyValue label="Ví thực trả" value={order.actual_payer} /><KeyValue label="Mã giao dịch" value={order.verified_tx_hash} /><KeyValue label="Giữ chỗ" value={{ ACTIVE: 'Đang giữ chỗ', CONSUMED: 'Đã bán', RELEASED: 'Đã bỏ giữ chỗ' }[order.reservation_status]} />
          <KeyValue label="Giảm giá lịch sử" value={order.historical_payment?.discount_amount ? `${order.historical_payment.discount_amount} MyUSD` : null} /><KeyValue label="Thực trả" value={order.historical_payment?.paid_amount ? `${order.historical_payment.paid_amount} MyUSD` : null} />
          {merchant && order.status === 'PAYMENT_REVIEW' && <Notice title="Cần đối chiếu giao dịch">Hệ thống giữ bằng chứng thanh toán và chưa tự động giao tài khoản, hoàn tiền hoặc bỏ giữ chỗ.</Notice>}
        </Card>}
        {order?.status === 'PAID' && <InvoiceDocuments invoice={{ invoice_id: order.invoice_id, gateway_address: order.gateway_address }} readPrivate={payment.withDocumentSession} />}
        {request?.status === 'PENDING' && <>
          <Notice title={merchant ? 'Duyệt và chuẩn bị hóa đơn' : 'Đang chờ người bán duyệt'}>{merchant ? 'Duyệt sẽ giữ chỗ tài khoản và chuẩn bị bản nháp. Bạn sẽ xem lại và ký tạo hóa đơn ở bước tiếp theo.' : 'Bạn có thể hủy khi yêu cầu còn chờ duyệt.'}</Notice>
          <div className="marketplace-actions"><Button variant="neutral" disabled={disabled} onClick={() => decide(merchant ? 'reject' : 'cancel')}>{merchant ? 'Từ chối' : 'Hủy yêu cầu mua'}</Button>
            {merchant && <Button disabled={disabled} onClick={() => decide('approve')}>{resource.pending ? 'Đang xử lý…' : 'Duyệt và tạo hóa đơn'}</Button>}</div>
        </>}
      </>}
    </ResourceState>
  </>
}
