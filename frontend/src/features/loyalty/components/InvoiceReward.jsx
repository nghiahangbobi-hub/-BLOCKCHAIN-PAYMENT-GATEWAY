import { useEffect, useState } from 'react'
import { usePayment } from '../../../app/providers/usePayment.js'
import { Button, KeyValue } from '../../../shared/ui/index.jsx'

export default function InvoiceReward({ invoice }) {
  const { wallet, readInvoiceReward } = usePayment()
  const scope = wallet?.address ?? ''
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState(null)
  useEffect(() => {
    let active = true
    Promise.resolve().then(() => readInvoiceReward(invoice)).then(value => {
      if (active) setResult({ invoice, scope, revision, value })
    }).catch(() => { if (active) setResult({ invoice, scope, revision, value: { status: 'unavailable' } }) })
    return () => { active = false }
  }, [invoice, scope, revision, readInvoiceReward])
  const reward = result?.invoice === invoice && result.scope === scope && result.revision === revision ? result.value : null
  const value = reward?.status === 'minted' ? `Đã nhận 1 NFT · #${reward.tokenId}`
    : reward?.status === 'ineligible' ? 'Không đủ điều kiện (thực trả ≤100 MyUSD)'
      : reward ? 'Chưa xác minh được NFT thưởng. Đọc lại trạng thái; không thanh toán lại.' : 'Đang đọc kết quả NFT thưởng…'
  return <>
    <KeyValue label="NFT thưởng" value={value} />
    {reward?.status === 'unavailable' && <Button variant="neutral" onClick={() => setRevision(n => n + 1)}>Kiểm tra lại NFT thưởng</Button>}
  </>
}
