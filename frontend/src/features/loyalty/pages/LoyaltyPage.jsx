import StatusPanel from '../../../shared/ui/StatusPanel.jsx'
import { usePayment } from '../../../app/providers/usePayment.js'
import { useEffect } from 'react'
import { vipTier } from '../../marketplace/model/marketplace.js'
import { VIP_TIERS, loyaltyProgress } from '../model/loyalty.js'
import TierArtwork from '../components/TierArtwork.jsx'
import { manifest } from '../../../integrations/web3/liveApi.js'
import { Button, Card, Heading, KeyValue, Notice } from '../../../shared/ui/index.jsx'
export default function LoyaltyPage() {
  const payment = usePayment()
  const { wallet, busy, nfts, message, readNfts } = payment
  const failed = payment.issue?.activity === 'loyalty'
  const missingDetails = nfts?.tokens.some(token => !token.uri)
  const tier = vipTier(payment.nfts?.discountBps)
  const progress = nfts ? loyaltyProgress(nfts.count, nfts.discountBps) : null
  useEffect(() => { if (wallet && !busy && !nfts && !message) void readNfts() }, [wallet, busy, nfts, message, readNfts])
  return <div className="marketplace loyalty-page">
    <Heading title="Loyalty NFT & VIP" subtitle="Hạng thành viên và mức giảm giá được xác định từ NFT trên Blockchain." />
    <div className="marketplace-actions"><a className="button button--neutral" href="#/customer/account">Về tài khoản</a><a className="button button--neutral" href="#/customer/catalog">Khám phá tài khoản</a>{(failed || missingDetails) && <Button variant="subtle" disabled={busy || !wallet} onClick={readNfts}>Đọc lại NFT / hạng</Button>}</div>
    {!wallet ? <Card className="stack"><h2>Kết nối ví để xem NFT</h2><p className="muted">Số NFT và ưu đãi được đọc từ ví bạn đang sử dụng.</p><a className="button button--neutral" href="#/customer/account">Mở tài khoản ví</a></Card>
      : failed || !nfts ? <StatusPanel label="NFT" tone={busy ? 'pending' : 'error'}
          title={busy ? 'Đang đọc NFT và hạng…' : 'Chưa tải được NFT'}>
          {busy ? 'Đang kiểm tra quyền lợi trên ví của bạn.' : 'Kiểm tra kết nối và chọn Đọc lại NFT / hạng. Giá thanh toán vẫn được kiểm tra tại bước thanh toán.'}
        </StatusPanel>
        : <Card className="loyalty-current"><div className="loyalty-summary"><TierArtwork key={tier} name={tier} uri={manifest.nftImages?.[tier.toLowerCase()]} /><div className="stack"><span className="loyalty-badge">{tier.toUpperCase()}</span><h2>{nfts.count} NFT sở hữu</h2><p>Giảm giá hiện tại: {nfts.discountBps / 100}%</p></div></div>
          <div className="stack loyalty-progress">{progress ? <><h3>{progress.next ? `Tiến độ lên ${progress.next}` : 'Đã đạt hạng Diamond'}</h3><strong>{progress.next ? `${progress.count} / ${progress.target} NFT` : `${progress.count} NFT sở hữu`}</strong><progress aria-label={progress.next ? `Tiến độ lên ${progress.next}` : 'Hạng Diamond'} max="100" value={progress.percent} /></>
            : <Notice title="Chưa đối chiếu được tiến độ">Đọc lại NFT để cập nhật. Ưu đãi thanh toán được kiểm tra lại tại Checkout.</Notice>}
            <p className="muted">Nhận 1 NFT khi thực trả trên 100 MyUSD.</p><p className="muted">NFT mới áp dụng từ lần thanh toán tiếp theo.</p></div></Card>}
    <div className="vip-tiers">{VIP_TIERS.map(({ name, bps, range }) => <Card key={bps} className={`stack vip-tier ${!failed && nfts?.discountBps === bps ? 'vip-current' : ''}`} aria-label={`Hạng ${name}${!failed && nfts?.discountBps === bps ? ' hiện tại' : ''}`}><TierArtwork name={name} uri={manifest.nftImages?.[name.toLowerCase()]} /><h2>{name.toUpperCase()}</h2><p className="amount">{bps / 100}%</p><p className="muted">{range}</p>{!failed && nfts?.discountBps === bps && <p className="vip-current-label">Hạng hiện tại</p>}</Card>)}</div>
    <Notice title="Loyalty NFT là huy hiệu không chuyển nhượng">Không cộng dồn mức giảm giữa các hạng. Lịch sử thanh toán giữ nguyên ưu đãi đã áp dụng.</Notice>
    {!failed && nfts?.count === '0' && <StatusPanel label="NFT" tone="empty" title="Ví chưa sở hữu Loyalty NFT"
      actions={<a className="button button--primary" href="#/customer/catalog">Khám phá cửa hàng</a>}>
      Nhận một NFT khi thực trả trên 100 MyUSD cho một hóa đơn.
    </StatusPanel>}
    {!failed && missingDetails && <StatusPanel inline label="NFT" tone="warning" title="Chưa tải được thông tin của một số NFT">
      Chọn Đọc lại NFT / hạng để thử lại. Quyền lợi của bạn vẫn được giữ nguyên.
    </StatusPanel>}
    {!failed && nfts && nfts.count !== '0' && <details className="loyalty-tokens"><summary>NFT sở hữu ({nfts.count}) và thông tin xác minh</summary><Card className="stack"><KeyValue label="Ví" value={wallet?.address} />{nfts.tokens.length ? nfts.tokens.map(token => <div className="stack" key={token.id}><h3>NFT #{token.id}</h3><details><summary>Metadata NFT #{token.id}</summary><p className="muted break-word">{token.uri || 'Chưa có thông tin hiển thị.'}</p></details></div>) : <p className="muted">Ví chưa sở hữu Loyalty NFT.</p>}</Card></details>}
  </div>
}
