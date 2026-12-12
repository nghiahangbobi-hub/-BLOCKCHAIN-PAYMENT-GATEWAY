import { useCallback } from 'react'
import { createMarketplaceApi } from '../../../integrations/api/marketplaceApi.js'
import { manifest } from '../../../integrations/web3/liveApi.js'
import { usePayment } from '../../../app/providers/usePayment.js'
import { useMarketplace } from '../model/useMarketplace.js'
import { resolveInvoiceOrder } from '../model/invoiceOrder.js'
import { MarketplaceStatus, ResourceState, SnapshotProduct } from './MarketplaceViews.jsx'
import { KeyValue } from '../../../shared/ui/index.jsx'
import Identifier from '../../../shared/ui/Identifier.jsx'
const api = createMarketplaceApi()
export default function MerchantInvoiceOrder({ orderId, invoice, fallback }) {
  const payment = usePayment()
  const index = payment.invoices.find(row => row.index.invoice_id === invoice.invoiceId)?.index
  const read = useCallback(async (address, signal) => {
    return resolveInvoiceOrder({ api, index, invoice, deployment: manifest, address, orderId, signal })
  }, [orderId, invoice, index])
  const resource = useMarketplace(`invoice-order:${orderId ?? ''}:${invoice.invoiceId}`, read), order = resource.data
  if (!payment.authenticated) return fallback
  return <ResourceState resource={resource}>{order ? <><SnapshotProduct snapshot={order.product_snapshot} /><KeyValue label="Marketplace Order" value={<a aria-label={order.order_id} href={`#/merchant/orders/detail?id=${order.order_id}`}><Identifier value={order.order_id} /></a>} /><KeyValue label="Purchase Request" value={<a aria-label={order.request_id} href={`#/merchant/purchase-requests/detail?id=${order.request_id}`}><Identifier value={order.request_id} /></a>} /><KeyValue label="Transaction" value={<Identifier value={order.verified_tx_hash} />} /><details><summary>Chi tiết đối soát đơn hàng</summary><KeyValue label="Ví dự kiến" value={order.expected_payer} /><KeyValue label="Ví thực trả" value={order.actual_payer} /><KeyValue label="Trạng thái đơn mua" value={<MarketplaceStatus status={order.status} />} /><KeyValue label="Transaction đầy đủ" value={order.verified_tx_hash} /></details></> : fallback}</ResourceState>
}
