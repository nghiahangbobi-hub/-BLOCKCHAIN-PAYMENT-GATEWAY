import { useEffect, useRef, useState } from 'react'
import { BrowserProvider, Contract } from 'ethers'
import manifest from '../../../contracts/ignition/deployments/payments-11155111-sepolia-v1.manifest.json'
import { createInvoiceReader } from './invoiceAdapter.js'
import { rawToMyusd } from './money.js'
import { Button, Card, Heading, KeyValue, Notice } from '../merchant/components.jsx'
import { createTransactions } from './transactions.js'
import { operationsClient } from './transactions.js'
import { referenceVnd } from './invoicePolicy.js'
import { invoiceLink, referenceCache } from './liveContext.js'

// Explicit live operations. Never reuses the authenticated/demo flags of mock UI.
export default function IntegrationPage({ role = 'all' }) {
  const [wallet, setWallet] = useState(null)
  const [invoiceId, setInvoiceId] = useState(() => new URLSearchParams(window.location.hash.split('?')[1]).get('invoice') || '1')
  const [invoice, setInvoice] = useState(null)
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)
  const [orderId, setOrderId] = useState('')
  const [quote, setQuote] = useState(null)
  const [rows, setRows] = useState([])
  const [snapshot, setSnapshot] = useState(null)
  const [reference, setReference] = useState(null)
  const generation = useRef(0)
  useEffect(() => {
    const invalidate = () => { generation.current++ }
    const reset = () => { generation.current++; setWallet(null); setInvoice(null); setQuote(null); setRows([]); setSnapshot(null); setReference(null); setMessage('Ví hoặc mạng thay đổi. Hãy kết nối và đọc lại.'); setBusy(false) }
    window.ethereum?.on?.('accountsChanged', reset)
    window.ethereum?.on?.('chainChanged', reset)
    return () => { invalidate(); window.ethereum?.removeListener?.('accountsChanged', reset); window.ethereum?.removeListener?.('chainChanged', reset) }
  }, [])

  async function action(read) {
    const epoch = generation.current
    setBusy(true); setMessage(null); setInvoice(null)
    if (!read) { setRows([]); setSnapshot(null); setQuote(null) }
    try {
      if (!window.ethereum) throw Error('Cần cài MetaMask để tiếp tục.')
      const provider = new BrowserProvider(window.ethereum)
      const accounts = await provider.send(read ? 'eth_accounts' : 'eth_requestAccounts', [])
      if (!accounts.length) throw Error('Hãy kết nối ví trước.')
      if ((await provider.getNetwork()).chainId !== 11155111n) throw Error('Chọn Ethereum Sepolia trong MetaMask.')
      const reader = createInvoiceReader({ manifest, provider })
      if (read) {
        const result = await reader.readInvoice(invoiceId)
        const gateway = new Contract(manifest.contracts.PaymentGateway.address, manifest.contracts.PaymentGateway.abi, provider)
        const currentQuote = result.status === 'Unpaid' ? await gateway.quoteInvoice(BigInt(invoiceId), accounts[0]) : null
        if (epoch === generation.current) { setInvoice(result); setQuote(currentQuote ? { invoiceId, wallet: accounts[0].toLowerCase(), paidRaw: currentQuote[2].toString() } : null) }
      } else {
        const token = new Contract(manifest.contracts.MyUSD.address, manifest.contracts.MyUSD.abi, provider)
        const [eth, myusd] = await Promise.all([provider.getBalance(accounts[0]), token.balanceOf(accounts[0])])
        if (epoch === generation.current) { setWallet({ address: accounts[0], eth: eth.toString(), myusd: rawToMyusd(myusd) }); setReference(referenceCache(manifest, localStorage).read(accounts[0])) }
      }
    } catch (error) {
      if (epoch === generation.current) setMessage(error?.code === 'invoice_not_found' ? 'Invoice không tồn tại.'
        : ['Cần cài MetaMask để tiếp tục.', 'Hãy kết nối ví trước.', 'Chọn Ethereum Sepolia trong MetaMask.'].includes(error.message)
          ? error.message : 'Không đọc được dữ liệu hoặc yêu cầu bị từ chối. Kiểm tra ví, mạng và thử đọc lại.')
    } finally { if (epoch === generation.current) setBusy(false) }
  }
  async function transact(operation) {
    const epoch = generation.current
    setBusy(true); setMessage(null)
    try {
      const flow = createTransactions({ manifest, provider: new BrowserProvider(window.ethereum), onReference: value => {
        referenceCache(manifest, localStorage).save(value)
        if (epoch === generation.current) setReference(value)
      } })
      const result = operation === 'refresh' ? await flow.refresh(reference, wallet.address)
        : await flow.send({ operation, wallet: wallet.address, invoiceId, orderId,
          items: [{ name: 'Cánh cụt hoàng gia', quantity: '1', unit_price: '29.00' }], total: '29.00',
          confirmedPaidRaw: quote?.invoiceId === invoiceId && quote.wallet === wallet.address.toLowerCase() ? quote.paidRaw : undefined })
      if (epoch !== generation.current) return
      setQuote(null); setInvoice(null)
      const attempt = result.attempt ?? result
      const draftId = attempt.draft_id ?? reference?.draftId
      if (draftId) {
        try { setSnapshot(await operationsClient()(`drafts/${draftId}`)) } catch { setSnapshot(null) }
      }
      if (attempt.status === 'Success' || attempt.status === 'Failed' || result.status === 'allowance_sufficient') {
        referenceCache(manifest, localStorage).clear(wallet.address); setReference(null)
      }
      if (attempt.invoice_id) setInvoiceId(attempt.invoice_id)
      setMessage(result.status === 'allowance_sufficient' ? 'Allowance đã đủ. Đọc lại invoice/quote trước Pay.'
        : `Backend: ${attempt.status ?? 'Unknown'}. Đọc lại invoice hoặc kiểm tra attempt; không tự gửi lại.`)
    } catch (error) {
      if (epoch === generation.current) setMessage(error.message === 'Cần phiên SIWE hợp lệ từ EPIC-04.' ? error.message
        : 'Chưa hoàn tất thao tác. Kiểm tra Auth/RPC/DB, quote và ví. Nếu đã có attempt, chỉ kiểm tra lại; không gửi lại.')
    } finally { if (epoch === generation.current) setBusy(false) }
  }
  async function readList() {
    const epoch = generation.current
    setBusy(true); setMessage(null)
    try {
      const session = await operationsClient()('session')
      if (!wallet || session.wallet.toLowerCase() !== wallet.address.toLowerCase() || session.chain_id !== manifest.chainId) throw Error('Session mismatch')
      const result = await operationsClient()(`invoices?gateway_address=${encodeURIComponent(manifest.contracts.PaymentGateway.address)}`)
      if (epoch === generation.current) setRows(result)
    } catch { if (epoch === generation.current) setMessage('Chưa đọc được danh sách. Cần phiên SIWE và schema DB operational.') }
    finally { if (epoch === generation.current) setBusy(false) }
  }
  const checkout = invoice && invoiceLink(manifest, invoice.invoiceId)
  return <section className="main-content"><Heading title={role === 'merchant' ? 'Hóa đơn Merchant · Sepolia' : role === 'customer' ? 'Thanh toán hóa đơn · Sepolia' : 'Kiểm tra tích hợp Sepolia'} subtitle="Dữ liệu chain thực · Chỉ ký khi bạn nhấn thao tác và xác nhận MetaMask." />
    <Card className="stack"><KeyValue label="Gateway" value={manifest.contracts.PaymentGateway.address} />
      <KeyValue label="Deployment" value={`${manifest.version} · chain ${manifest.chainId}`} />
      <Button disabled={busy} onClick={() => action(false)}>Kết nối MetaMask / đọc số dư</Button>
      {wallet && <><KeyValue label="Ví hiện tại" value={wallet.address} /><KeyValue label="ETH gas (wei)" value={wallet.eth} /><KeyValue label="MyUSD" value={wallet.myusd} /></>}
      <label>Invoice ID<input disabled={busy} value={invoiceId} onChange={e => { generation.current++; setInvoiceId(e.target.value); setInvoice(null); setQuote(null) }} /></label>
      <Button disabled={busy || !wallet} onClick={() => action(true)}>Đọc invoice trực tiếp</Button>
      {invoice && <><KeyValue label="Merchant" value={invoice.merchant} /><KeyValue label="Order ID" value={invoice.orderId} /><KeyValue label="Trạng thái" value={invoice.status} /><KeyValue label="Giá gốc MyUSD" value={invoice.originalAmount} /><KeyValue label="Thực trả lịch sử" value={invoice.paidAmount ?? 'Chưa thanh toán'} /></>}
      {role !== 'customer' && <><label>Order ID mới<input disabled={busy || !!reference} value={orderId} onChange={e => setOrderId(e.target.value)} /></label>
      <p>Acc TFT Cánh cụt hoàng gia · 1 acc · 29.00 MyUSD</p>
      <Button disabled={busy || !wallet || !!reference || !orderId} onClick={() => transact('create')}>Xác nhận tạo · 29.00 MyUSD</Button>
      <Button disabled={busy || !wallet} onClick={readList}>Đọc danh sách hóa đơn qua ứng dụng</Button>
      {rows.map(row => <div className="key-value" key={row.index.invoice_id}><span>{row.index.order_id} · {row.chain_observation.status}</span><Button variant="subtle" onClick={() => { setInvoiceId(row.index.invoice_id); setInvoice(null); setQuote(null) }}>Xem invoice {row.index.invoice_id}</Button></div>)}
      {invoice && <a href={checkout}>Mở Checkout Customer · invoice {invoiceId}</a>}</>}
      {quote && <KeyValue label="Quote cần xác nhận MyUSD" value={rawToMyusd(BigInt(quote.paidRaw))} />}
      {role !== 'merchant' && <><Button disabled={busy || !wallet || !!reference || !quote} onClick={() => transact('approve')}>Approve theo quote hiển thị</Button>
      <Button disabled={busy || !wallet || !!reference || !quote} onClick={() => transact('pay')}>Pay · xác nhận quote hiển thị</Button></>}
      {role !== 'customer' && <Button disabled={busy || !wallet || !!reference || invoice?.status !== 'Paid' || invoice.merchant.toLowerCase() !== wallet.address.toLowerCase()} onClick={() => transact('withdraw')}>Withdraw về ví Merchant</Button>}
      {reference && <><KeyValue label="Attempt cần phục hồi" value={reference.attemptId} /><KeyValue label="Tx hash" value={reference.txHash ?? 'Chưa lưu hash; không tự gửi lại'} /><Button disabled={busy || !wallet} onClick={() => transact('refresh')}>Kiểm tra attempt · không gửi giao dịch</Button></>}
      <p>Quantity mỗi dòng = 1. VND chỉ hiển thị sau khi có R snapshot đúng invoice từ backend; không lấy R hiện tại thay lịch sử.</p>
      {snapshot && <KeyValue label="VND tham khảo · snapshot" value={referenceVnd(snapshot.total_amount, snapshot.exchange_rate)} />}
      <p>Ví kết nối không phải phiên SIWE. Backend phải có Auth EPIC-04, RPC và PostgreSQL; thiếu dependency sẽ chặn trước ký. Từ chối ký trước hash vẫn giữ attempt để xử lý phục hồi.</p>
      {message && <Notice tone="error" title={message} />}<a href="#/merchant">Về Merchant UI mẫu</a>
    </Card></section>
}
