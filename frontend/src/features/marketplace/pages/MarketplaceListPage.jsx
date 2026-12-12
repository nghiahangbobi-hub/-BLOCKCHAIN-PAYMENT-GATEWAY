import StatusPanel from '../../../shared/ui/StatusPanel.jsx'
import { useCallback, useState } from 'react'
import { createMarketplaceApi } from '../../../integrations/api/marketplaceApi.js'
import { manifest } from '../../../integrations/web3/liveApi.js'
import { Button, Card, Heading } from '../../../shared/ui/index.jsx'
import { useMarketplace } from '../model/useMarketplace.js'
import { marketplaceLink, orderInvoiceLink, ownedRows, stateLabels } from '../model/marketplace.js'
import { MarketplaceStatus, ResourceState, SnapshotProduct, WalletAccess } from '../components/MarketplaceViews.jsx'

const api = createMarketplaceApi()
export default function MarketplaceListPage({ route }) {
  return <div className="marketplace"><WalletAccess><List route={route} /></WalletAccess></div>
}
function List({ route }) {
  const role = route.role, merchant = role === 'merchant', requestsOnly = route.page === 'requests'
  const [filter, setFilter] = useState('ALL')
  const read = useCallback(async (address, signal) => {
    const requests = ownedRows(await (merchant ? api.merchantRequests({ signal }) : api.requests({ signal })), address, role)
    if (requestsOnly) return requests.map(row => ({ ...row, kind: 'request' }))
    if (merchant) return ownedRows(await Promise.all(requests.filter(row => row.order_id)
      .map(row => api.order(row.order_id, role, { signal }))), address, role).map(row => ({ ...row, kind: 'order' }))
    const orders = ownedRows(await api.orders({ signal }), address, role)
    const mapped = new Set(orders.map(row => row.request_id))
    return [...orders.map(row => ({ ...row, kind: 'order' })), ...requests.filter(row => !mapped.has(row.request_id)).map(row => ({ ...row, kind: 'request' }))]
      .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))
  }, [merchant, requestsOnly, role])
  const resource = useMarketplace(route.key, read)
  const filters = requestsOnly ? ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']
    : ['ALL', 'PENDING', 'AWAITING_INVOICE', 'AWAITING_PAYMENT', 'PAID', 'PAYMENT_REVIEW', 'REJECTED', 'CANCELLED']
  const rows = (resource.data ?? []).filter(row => filter === 'ALL' || row.status === filter)
  return <>
    <Heading title={merchant && requestsOnly ? 'Yêu cầu mua hàng' : requestsOnly ? 'Yêu cầu mua của tôi' : 'Đơn hàng của tôi'}
      subtitle={merchant ? 'Tiếp nhận yêu cầu mua từ khách hàng trước khi tạo hóa đơn.' : 'Theo dõi yêu cầu mua và hóa đơn của tài khoản ví đã xác thực.'}>
      {resource.status !== 'error' && <Button variant="neutral" disabled={resource.pending || resource.status === 'loading'} onClick={resource.reload}>Tải lại</Button>}</Heading>
    <nav className="marketplace-filters" aria-label="Lọc theo trạng thái">{filters.map(value => <Button key={value} variant={value === filter ? 'primary' : 'neutral'} aria-pressed={value === filter} onClick={() => setFilter(value)}>{stateLabels[value] ?? 'Tất cả'}</Button>)}</nav>
    <ResourceState resource={resource}>
      {!rows.length ? <StatusPanel tone="empty" label={requestsOnly ? 'Yêu cầu mua' : 'Đơn hàng'}
        title={`Chưa có ${merchant || requestsOnly ? 'yêu cầu' : 'đơn hàng'} ở trạng thái này`}
        actions={!merchant && <a className="button button--primary" href="#/customer/catalog">Tiếp tục chọn tài khoản</a>}>
        Tải lại để cập nhật khi yêu cầu được xử lý.
      </StatusPanel>
        : merchant && requestsOnly ? <Card className="marketplace-table"><table><caption className="sr-only">Yêu cầu mua của ví người bán hiện tại</caption><thead><tr>{['Mã yêu cầu', 'Khách hàng', 'Sản phẩm', 'Giá gốc', 'Trạng thái', 'Hành động'].map(label => <th key={label}>{label}</th>)}</tr></thead>
          <tbody>{rows.map(row => <tr key={row.request_id}><td data-label="Mã yêu cầu">{row.request_id}</td><td data-label="Khách hàng">{row.customer_wallet}</td><td data-label="Sản phẩm">{row.product_snapshot.code}<br />{row.product_snapshot.name}</td><td data-label="Giá gốc">{row.price_snapshot} MyUSD</td><td data-label="Trạng thái"><MarketplaceStatus status={row.status} /></td><td><a className="button button--primary" href={marketplaceLink(role, 'request', row.request_id)}>Xem chi tiết</a></td></tr>)}</tbody></table></Card>
          : <div className="stack">{rows.map(row => {
            const invoiceLink = row.kind === 'order' && orderInvoiceLink(row, manifest, role)
            return <Card className="marketplace-order-card" key={row.request_id}>
              <SnapshotProduct snapshot={row.product_snapshot}><MarketplaceStatus status={row.status} /><small className="muted break-word">{row.order_id ?? row.request_id}</small></SnapshotProduct>
              <div className="stack"><strong className="amount-small">{row.price_snapshot} MyUSD</strong><div className="marketplace-actions"><a className="button button--neutral" href={marketplaceLink(role, row.kind, row.kind === 'order' ? row.order_id : row.request_id)}>Xem chi tiết</a>{invoiceLink && (merchant || row.status === 'AWAITING_PAYMENT') && <a className="button button--primary" href={invoiceLink}>{merchant ? 'Mở hóa đơn' : 'Thanh toán'}</a>}</div></div>
            </Card>
          })}</div>}
    </ResourceState>
  </>
}
