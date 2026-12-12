import { useCallback } from 'react'
import { usePayment } from '../../../app/providers/usePayment.js'
import { createMarketplaceApi } from '../../../integrations/api/marketplaceApi.js'
import { createLiveApi, manifest } from '../../../integrations/web3/liveApi.js'
import { invoiceRoute } from '../../../app/routes/routes.js'
import { Button, Card, Heading, Status } from '../../../shared/ui/index.jsx'
import { marketplaceLink, ownedRows } from '../model/marketplace.js'
import { merchantSummary } from '../model/merchantSummary.js'
import { useMarketplace } from '../model/useMarketplace.js'
import { MarketplaceStatus, ResourceState, WalletAccess } from '../components/MarketplaceViews.jsx'
const api = createMarketplaceApi()
export default function MerchantDashboardPage() {
  return <div className="marketplace"><WalletAccess><Dashboard /></WalletAccess></div>
}
function Dashboard() {
  const payment = usePayment()
  const read = useCallback(async address => {
    const [requests, result] = await Promise.all([api.merchantRequests(), createLiveApi().merchant(address)])
    ownedRows(requests, address, 'merchant')
    return { requests, invoices: result.invoices, summary: merchantSummary(requests, result.invoices) }
  }, [])
  const resource = useMarketplace('merchant-dashboard', read), data = resource.data
  return <><Heading title="Tổng quan" subtitle="Yêu cầu mua và hóa đơn được tạo qua ứng dụng trên deployment hiện tại."><Button variant="neutral" disabled={resource.status === 'loading' || payment.busy} onClick={resource.reload}>Đồng bộ lại</Button></Heading>
    <ResourceState resource={resource}>{data && <>
      <div className="metric-grid"><Card className="stack"><h2>Yêu cầu chờ duyệt</h2><p className="amount">{data.summary.pending}</p><span className="muted">Purchase Request</span></Card><Card className="stack"><h2>Hóa đơn đã thanh toán</h2><p className="amount">{data.summary.paid}</p><span className="muted">Paid / Withdrawn</span></Card><Card className="stack"><h2>Có thể rút</h2><p className="amount">{data.summary.withdrawable} MyUSD</p><span className="muted">Thực thu còn trong Gateway</span></Card></div>
      <Card className="stack"><Heading level={2} title="Yêu cầu mua gần đây"><a href="#/merchant/purchase-requests">Xem tất cả</a></Heading>{data.requests.slice(0, 5).map(row => <div className="document-row" key={row.request_id}><div><strong>{row.product_snapshot.name}</strong><p className="muted break-word">{row.request_id} · {row.price_snapshot} MyUSD</p></div><MarketplaceStatus status={row.status} /><a className="button button--neutral" href={marketplaceLink('merchant', 'request', row.request_id)}>Chi tiết</a></div>)}{!data.requests.length && <p className="muted">Chưa có yêu cầu mua.</p>}</Card>
      <Card className="stack"><Heading level={2} title="Hóa đơn gần đây"><a href="#/merchant/invoices">Xem tất cả</a></Heading>{data.invoices.slice(0, 5).map(row => <div className="document-row" key={row.index.invoice_id}><div><strong>Invoice #{row.index.invoice_id}</strong><p className="muted break-word">{row.index.order_id}</p></div><Status value={row.chain_observation.status} /><a className="button button--primary" href={invoiceRoute('merchant', manifest, row.index.invoice_id)}>{row.chain_observation.status === 'Paid' ? 'Xem và rút tiền' : 'Chi tiết'}</a></div>)}{!data.invoices.length && <p className="muted">Chưa có hóa đơn qua ứng dụng.</p>}</Card>
    </>}</ResourceState></>
}
