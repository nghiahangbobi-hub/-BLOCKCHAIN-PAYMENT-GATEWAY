import StatusPanel from '../../../shared/ui/StatusPanel.jsx'
import { useRef, useState } from 'react'
import { usePayment } from '../../../app/providers/usePayment.js'
import { manifest } from '../../../integrations/web3/liveApi.js'
import { createMarketplaceApi, marketplaceMessage } from '../../../integrations/api/marketplaceApi.js'
import { Button, KeyValue, Modal, Notice } from '../../../shared/ui/index.jsx'
import { marketplaceLink, requestKey } from '../model/marketplace.js'
import { SignInDialog, SnapshotProduct } from './MarketplaceViews.jsx'

export default function PurchaseAction({ product }) {
  const payment = usePayment()
  const [intent, setIntent] = useState(false), [pending, setPending] = useState(false), [error, setError] = useState(null)
  const lock = useRef(false), reference = useRef(null)
  async function submit() {
    if (lock.current || !payment.authenticated || !payment.wallet) return
    lock.current = true; setPending(true); setError(null)
    const address = payment.wallet.address
    const scope = `${address}:${product.id}`
    if (reference.current?.scope !== scope) reference.current = { scope, ...requestKey(address, manifest.chainId, product.id) }
    try {
      const row = await payment.perform(() => payment.withDocumentSession(async () => {
        const api = createMarketplaceApi()
        try { return await api.create(product.id, reference.current.key) }
        catch (fault) {
          if (fault.status === 409) {
            const existing = (await api.requests()).find(item => item.product_id === product.id && ['PENDING', 'APPROVED'].includes(item.status))
            if (existing) return existing
          }
          throw fault
        }
      }), { label: 'Đang gửi yêu cầu mua', game: product.gameId })
      if (!row || row.customer_wallet.toLowerCase() !== address.toLowerCase()) return
      reference.current.clear()
      window.location.hash = row.order_id ? marketplaceLink('customer', 'order', row.order_id) : marketplaceLink('customer', 'request', row.request_id)
    } catch (fault) { setError(fault) }
    finally { lock.current = false; setPending(false) }
  }
  const unavailable = error?.code === 'product_not_found'
  const conflict = error?.status === 409
  return <>
    <Button onClick={() => { setError(null); setIntent(true) }}>Đặt mua tài khoản</Button>
    {intent && (!payment.authenticated ? <SignInDialog onClose={() => setIntent(false)} />
      : <Modal title="Xác nhận đặt mua" className="marketplace-modal" onClose={() => { if (!pending) setIntent(false) }}>
        <SnapshotProduct snapshot={{ name: product.name, code: product.code, game_name: product.game }} artwork={product.artwork} />
        <KeyValue label="Số lượng" value="1" /><KeyValue label="Giá gốc" value={`${product.unitPrice} MyUSD`} />
        <Notice title="Chưa phát sinh thanh toán">Yêu cầu sẽ được gửi cho Merchant duyệt và tạo hóa đơn. Không trừ MyUSD ở bước này.</Notice>
        {error && <StatusPanel inline tone="warning" label="Đặt mua"
          title={unavailable ? 'Tài khoản không còn khả dụng' : conflict ? 'Yêu cầu đang được xử lý' : 'Chưa gửi được yêu cầu'}
          actions={unavailable ? <a href="#/customer/catalog">Xem sản phẩm khác</a> : conflict && <a href="#/customer/orders">Kiểm tra đơn hàng</a>}>
          {marketplaceMessage(error)}</StatusPanel>}
        <div className="marketplace-actions"><Button variant="neutral" disabled={pending} onClick={() => setIntent(false)}>Hủy</Button>
          {!unavailable && !conflict && <Button disabled={pending || payment.busy} onClick={submit}>{pending ? 'Đang gửi yêu cầu…' : 'Gửi yêu cầu'}</Button>}</div>
      </Modal>)}
  </>
}
