import { usePayment } from '../../../app/providers/usePayment.js'
import { Button, Card, Heading, KeyValue } from '../../../shared/ui/index.jsx'
export default function LoyaltyPage() {
  const payment = usePayment()
  const tier = { 0: 'Standard', 1000: 'Silver', 1500: 'Gold', 2000: 'Diamond' }[payment.nfts?.discountBps]
  return <><Heading title="NFT & VIP" subtitle="NFT và mức ưu đãi của ví đang kết nối." /><Card className="stack"><KeyValue label="Ví" value={payment.wallet?.address} /><Button disabled={payment.busy || !payment.wallet} onClick={payment.readNfts}>Đọc lại NFT / hạng</Button>
    {!payment.wallet && <a href="#/customer/account">Kết nối ví để xem NFT</a>}
    {payment.nfts && <><KeyValue label="Số NFT" value={`${payment.nfts.count} NFT`} /><KeyValue label="Hạng hiện tại" value={tier} /><KeyValue label="Mức giảm hiện tại" value={`${payment.nfts.discountBps / 100}%`} />
      {payment.nfts.tokens.map(token => <Card key={token.id}><h2>NFT #{token.id}</h2><details><summary>Thông tin NFT</summary><p className="break-word">{token.uri ?? 'Chưa tải được thông tin. Quyền lợi thanh toán được giữ nguyên.'}</p></details></Card>)}
    </>}
    <p className="muted">Ưu đãi thanh toán được kiểm tra lại theo từng hóa đơn. Việc tải hình ảnh NFT không làm thay đổi số tiền phải trả.</p>
  </Card></>
}
