import { useCallback } from 'react'
import { usePayment } from '../../../app/providers/usePayment.js'
import { createMarketplaceApi, MarketplaceError } from '../../../integrations/api/marketplaceApi.js'
import { operationsClient } from '../../../integrations/api/operationsApi.js'
import { manifest, networkName } from '../../../integrations/web3/liveApi.js'
import { Button, Card, Heading, KeyValue, Notice } from '../../../shared/ui/index.jsx'
import { useMarketplace } from '../model/useMarketplace.js'
import { marketplaceLink, orderInvoiceLink, ownedRows } from '../model/marketplace.js'
import { ResourceState, SnapshotProduct, WalletAccess } from '../components/MarketplaceViews.jsx'
import { myusdToRaw } from '../../../shared/lib/money.js'

const api = createMarketplaceApi(), operations = operationsClient()
export default function OrderInvoicePage({ route }) {
  return <div className="marketplace"><WalletAccess><OrderInvoice route={route} /></WalletAccess></div>
}
function OrderInvoice({ route }) {
  const payment = usePayment()
  const orderId = new URLSearchParams(route.hash.split('?')[1]).get('order') ?? ''
  const read = useCallback(async (address, signal) => {
    const order = ownedRows([await api.order(orderId, 'merchant', { signal })], address, 'merchant')[0]
    if (order.chain_id !== manifest.chainId || order.gateway_address.toLowerCase() !== manifest.contracts.PaymentGateway.address.toLowerCase()) throw new MarketplaceError('invalid_response')
    if (order.status !== 'AWAITING_INVOICE') return { order, snapshot: null }
    const snapshot = await operations(`drafts/${order.draft_id}`)
    // Marketplace Order UUID and the contract's string orderId are separate:
    // the latter is the server draft's request UUID, never a display label.
    if (snapshot.draft_id !== order.draft_id || snapshot.order_id !== order.request_id
      || snapshot.chain_id !== order.chain_id || snapshot.gateway_address.toLowerCase() !== order.gateway_address.toLowerCase()
      || snapshot.merchant_address.toLowerCase() !== order.merchant_wallet.toLowerCase()
      || myusdToRaw(snapshot.total_amount) !== myusdToRaw(order.price_snapshot)
      || snapshot.items?.length !== 1 || snapshot.items[0].quantity !== '1'
      || snapshot.items[0].name !== order.product_snapshot.name
      || myusdToRaw(snapshot.items[0].unit_price) !== myusdToRaw(order.price_snapshot)) throw new MarketplaceError('invalid_response')
    return { order, snapshot }
  }, [orderId])
  const resource = useMarketplace(route.key, read)
  const { order, snapshot } = resource.data ?? {}
  const unresolved = !!payment.reference || payment.unresolved.length > 0
  async function sign() {
    if (!snapshot) return
    const result = await resource.mutate(async () => {
      const result = await payment.transact('create', { draftId: snapshot.draft_id, orderId: snapshot.order_id,
        items: snapshot.items.map(item => ({ name: item.name, quantity: item.quantity, unitPrice: item.unit_price })), total: snapshot.total_amount })
      return result
    })
    // Reload reads only; it never signs or resends create. Late responses are
    // discarded by the scoped resource when the wallet or route changes.
    if (result) resource.reload()
  }
  return <>
    <Heading title="Tạo hóa đơn từ yêu cầu" subtitle="Kiểm tra bản nháp đã lưu trước khi ký giao dịch bằng MetaMask.">
      <Button variant="neutral" disabled={resource.pending || payment.busy} onClick={resource.reload}>Tải lại trạng thái</Button></Heading>
    <a className="button button--neutral marketplace-back" href={marketplaceLink('merchant', 'request')}>Về yêu cầu mua</a>
    <ResourceState resource={resource}>{order && <>
      <Card className="stack marketplace-invoice-draft"><h2>Hóa đơn từ yêu cầu mua</h2>
        <KeyValue label="Order ID" value={order.order_id} /><KeyValue label="Customer dự kiến" value={order.expected_payer} />
        <KeyValue label="Mạng" value={networkName} /><KeyValue label="Nguồn yêu cầu" value={order.request_id} />
        <SnapshotProduct snapshot={order.product_snapshot}><p className="muted">Số lượng 1 · Đơn giá {order.price_snapshot} MyUSD</p></SnapshotProduct>
        <p className="amount-small">Tổng hóa đơn: {order.price_snapshot} MyUSD</p>
        <Notice title={snapshot ? 'Bản nháp cố định' : 'Đã cập nhật trạng thái đơn hàng'}>{snapshot ? 'Ký tạo hóa đơn chưa chuyển MyUSD. Chỉ công bố invoice sau khi xác minh đúng yêu cầu, Merchant và số tiền.' : 'Kiểm tra đơn hàng để xem hóa đơn và trạng thái mới nhất.'}</Notice>
        <details><summary>Thông tin xác minh</summary><KeyValue label="Gateway" value={order.gateway_address} /><KeyValue label="Draft ID" value={order.draft_id} /><KeyValue label="Order ID trên hợp đồng" value={snapshot?.order_id ?? order.request_id} /></details>
      </Card>
      {unresolved && <Notice title="Có giao dịch cần kiểm tra trước khi ký">Xem giao dịch đang chờ ở mục Trạng thái giao dịch bên dưới. Đơn hàng và lượt giữ chỗ vẫn được giữ.</Notice>}
      <div className="marketplace-actions"><a className="button button--neutral" href={marketplaceLink('merchant', 'request', order.request_id)}>Quay lại</a>
        {snapshot && <Button disabled={resource.pending || !!resource.error || payment.busy || unresolved} onClick={sign}>Ký và tạo hóa đơn</Button>}
        {orderInvoiceLink(order, manifest, 'merchant') && <a className="button button--primary" href={orderInvoiceLink(order, manifest, 'merchant')}>Mở hóa đơn đã xác minh</a>}
        {!snapshot && <a className="button button--neutral" href={marketplaceLink('merchant', 'order', order.order_id)}>Xem đơn hàng</a>}
      </div>
    </>}</ResourceState>
  </>
}
