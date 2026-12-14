import StatusPanel from '../../../shared/ui/StatusPanel.jsx'
import { marketplaceMessage } from '../../../integrations/api/marketplaceApi.js'
import { useEffect, useState } from 'react'
import { usePayment } from '../../../app/providers/usePayment.js'
import WalletChangeNotice from '../../../app/layouts/WalletChangeNotice.jsx'
import { Button, Card, KeyValue, Modal } from '../../../shared/ui/index.jsx'
import CatalogImage from '../../catalog/components/CatalogImage.jsx'
import { createCatalogApi } from '../../../integrations/api/catalogApi.js'
import { stateLabels } from '../model/marketplace.js'

export function SignInDialog({ onClose }) {
  const payment = usePayment()
  return <Modal title="Đăng nhập GameVault" className="marketplace-modal" onClose={onClose}>
    <p className="muted">Xác thực bằng MetaMask để tiếp tục.</p>
    <div className="marketplace-auth-step"><strong>1. Kết nối MetaMask {payment.wallet ? '✓' : ''}</strong>
      {payment.wallet ? <p className="break-word">{payment.wallet.address}</p>
        : <Button disabled={payment.busy} onClick={payment.connect}>Kết nối MetaMask</Button>}</div>
    <div className="marketplace-auth-step"><strong>2. Ký xác thực chủ ví (SIWE)</strong><p className="muted">Chỉ ký khi ví và mạng đúng với tài khoản bạn muốn sử dụng.</p></div>
    <p className="muted">Không mất phí gas, không cấp quyền token và không chuyển tiền khi ký đăng nhập.</p>
    <WalletChangeNotice change={payment.walletChange} address={payment.wallet?.address} />
    {payment.message && ['wallet', 'session'].includes(payment.issue?.activity) &&
      <StatusPanel inline label="Xác thực" tone="warning" title="Chưa đăng nhập được">{payment.message}</StatusPanel>}
    <div className="marketplace-actions"><Button variant="neutral" onClick={onClose}>Để sau</Button>
      <Button disabled={!payment.wallet || payment.busy} onClick={payment.authenticate}>{payment.busy ? 'Đang chờ ví…' : 'Ký xác thực MetaMask'}</Button></div>
  </Modal>
}
export function WalletAccess({ children, beforeLogin }) {
  const payment = usePayment()
  const [open, setOpen] = useState(false)
  if (payment.authenticated && payment.wallet) return children
  return <>{beforeLogin}<Card className="stack"><h2>Đăng nhập bằng ví</h2><p className="muted">Kết nối và xác thực chủ ví để xem yêu cầu mua, đơn hàng của bạn.</p>
    <Button disabled={payment.busy} onClick={() => setOpen(true)}>Đăng nhập bằng ví</Button>
    {open && <SignInDialog onClose={() => setOpen(false)} />}</Card></>
}
export function MarketplaceStatus({ status }) {
  return <span className={`marketplace-status marketplace-status--${status?.toLowerCase()}`}>{stateLabels[status] ?? 'Chưa xác định'}</span>
}
export function ResourceState({ resource, children }) {
  if (resource.status === 'loading' || resource.status === 'idle') return <Card className="stack" aria-busy="true"><p role="status">Đang tải yêu cầu và đơn hàng…</p><div className="skeleton" /></Card>
  if (resource.status === 'error') {
    const denied = resource.error?.status === 403
    const missing = resource.error?.status === 404 || resource.error?.code === 'invalid_request'
    return <StatusPanel label="Đơn hàng" title={denied ? 'Ví không có quyền truy cập' : missing ? 'Không tìm thấy đơn hàng' : 'Chưa tải được dữ liệu'}
      actions={<Button onClick={resource.reload}>Tải lại trạng thái</Button>}>
      {denied ? 'Chọn đúng tài khoản trong MetaMask và đăng nhập lại.' : missing ? 'Kiểm tra lại liên kết hoặc trở về danh sách.' : marketplaceMessage(resource.error)}
    </StatusPanel>
  }
  return <>{resource.error && <StatusPanel inline label="Đơn hàng" title="Chưa hoàn tất thao tác">
    {marketplaceMessage(resource.error)}</StatusPanel>}{children}</>
}
export function SnapshotProduct({ snapshot, artwork, children }) {
  const [image, setImage] = useState(null)
  const game = snapshot?.game_code, code = snapshot?.code
  useEffect(() => {
    if (artwork || !game || !code) return
    const controller = new AbortController()
    createCatalogApi().detail({ game, code, signal: controller.signal }).then(row => {
      if (!controller.signal.aborted) setImage({ key: `${game}:${code}`, src: row.artwork })
    }).catch(() => {}) // Missing current artwork must not hide a historical order.
    return () => controller.abort()
  }, [artwork, game, code])
  const src = artwork ?? (image?.key === `${game}:${code}` ? image.src : null)
  return <div className="marketplace-product"><CatalogImage src={src} alt={snapshot?.name ?? 'Ảnh tài khoản game'} />
    <div className="stack"><h2>{snapshot?.name}</h2><p className="muted">{code} · {snapshot?.game_name ?? game}</p>{children}</div></div>
}
export function OrderTimeline({ status }) {
  const reconciling = ['PAYMENT_REVIEW', 'RECONCILING_PAYMENT'].includes(status)
  const current = status === 'AWAITING_INVOICE' ? 1 : ['AWAITING_PAYMENT', 'CHECKING_INVOICE'].includes(status) ? 2 : status === 'PAID' ? 4 : reconciling ? 3 : -1
  const paymentLabel = status === 'CHECKING_INVOICE' ? 'Kiểm tra hóa đơn' : 'Chờ thanh toán'
  return <ol className="marketplace-timeline" aria-label="Tiến độ đơn hàng">{['Đặt mua', 'Người bán duyệt', paymentLabel, reconciling ? 'Đối soát thanh toán' : 'Đã thanh toán'].map((label, index) =>
    <li key={label} className={index < current ? 'is-complete' : index === current ? 'is-current' : ''} aria-current={index === current ? 'step' : undefined}>
      <span aria-hidden="true">{index < current ? '✓' : index + 1}</span><strong>{label}</strong></li>)}</ol>
}
export function RequestFacts({ request, merchant = false }) {
  return <><KeyValue label="Mã yêu cầu" value={request.request_id} /><KeyValue label="Ví khách hàng" value={request.customer_wallet} />
    {!merchant && <KeyValue label="Ví người bán" value={request.merchant_wallet} />}<KeyValue label="Ngày yêu cầu" value={request.created_at ? new Date(request.created_at).toLocaleString('vi-VN') : null} />
    {!merchant && <KeyValue label="Giá gốc" value={`${request.price_snapshot} MyUSD`} />}<KeyValue label="Trạng thái" value={<MarketplaceStatus status={request.status} />} /></>
}
