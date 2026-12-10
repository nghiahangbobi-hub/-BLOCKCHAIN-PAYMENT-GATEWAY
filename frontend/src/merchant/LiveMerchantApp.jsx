import { useState } from 'react'
import { Button,Card,Field,Heading,KeyValue,InvoiceIdentity,AmountSummary,Product,Notice,Status,Modal } from './components.jsx'
import { CreatePage } from './pages.jsx'
import { newDraft } from './mockData.js'
import { draftTotal } from './scenarios.js'
import { manifest, networkName } from '../web3/liveApi.js'
import { useLivePayment } from '../web3/useLivePayment.js'
import { invoiceView } from '../web3/liveModel.js'
import { invoiceLink } from '../web3/liveContext.js'
import { referenceVnd } from '../web3/invoicePolicy.js'
import RecoveryCard from '../web3/RecoveryCard.jsx'
import WalletSessionActions from '../web3/WalletSessionActions.jsx'
import { InvoiceDocuments, MerchantProfileDocument } from '../web3/DocumentViews.jsx'

export default function LiveMerchantApp() {
  const payment=useLivePayment({ onVerifiedCreate: openVerifiedInvoice })
  const [page,setPage]=useState('list'), [draft,setDraft]=useState(()=>({...newDraft(),orderId:''}))
  const [review,setReview]=useState(null), [lookup,setLookup]=useState(''), [withdraw,setWithdraw]=useState(false)
  const [copy,setCopy]=useState(null)
  const [documentInvoice,setDocumentInvoice]=useState(null)
  const observation=payment.view?.invoice
  const invoice=observation ? invoiceView(observation,manifest) : null
  const context={ network:networkName,gateway:manifest.contracts.PaymentGateway.address,merchant:payment.wallet?.address??'Chưa kết nối' }
  const pending=Boolean(payment.reference)||payment.unresolved.length>0
  const wallet=payment.wallet?.address
  const autoUpload=Boolean(documentInvoice?.owner && documentInvoice.owner===wallet?.toLowerCase())
  const canUpload=autoUpload || payment.invoices.some(row=>row.index.invoice_id===documentInvoice?.id)
  const go=id=>{ if(payment.busy)return; setPage(id==='M01'?'list':id==='M02'?'create':'detail');setReview(null);setCopy(null);setDocumentInvoice(null) }
  async function inspect(id) { setLookup(id);setPage('detail');setCopy(null);setDocumentInvoice({ id });await payment.readInvoice(id) }
  function openVerifiedInvoice(attempt) {
    setLookup(attempt.invoice_id);setReview(null);setCopy(null);setPage('detail')
    setDocumentInvoice({ id:attempt.invoice_id, attempt:attempt.attempt_id, owner:attempt.wallet_address })
  }
  function sign() {
    return payment.transact('create',{...review,total:draftTotal(review.items)})
  }
  function reopenDraft(snapshot) {
    setDraft({ orderId: snapshot.order_id, items: snapshot.items.map(item => ({
      id: crypto.randomUUID(), name: item.name, quantity: item.quantity, unitPrice: item.unit_price,
    })) })
    go('M02')
  }
  const vnd=payment.snapshot&&referenceVnd(payment.snapshot.total_amount,payment.snapshot.exchange_rate)
  let content
  if(page==='create') content=<CreatePage live busy={payment.busy||!payment.authenticated||pending} state={pending?'unknown':review?'review':'draft'} draft={draft} setDraft={setDraft}
    snapshot={review} context={context} go={go} onReview={()=>setReview(structuredClone(draft))} onSign={sign} onComplete={()=>payment.recover()} />
  else if(page==='profile') content=<><Heading title="Hồ sơ Merchant" />
    {payment.authenticated ? <MerchantProfileDocument key={wallet} wallet={wallet} withSession={payment.withDocumentSession}/>
      : <Card><p>Ký đăng nhập bằng ví Merchant để xem hồ sơ riêng tư.</p></Card>}
  </>
  else if(page==='detail') content=<><Heading title="Chi tiết hóa đơn"><Button variant="neutral" disabled={payment.busy} onClick={()=>go('M01')}>Về danh sách</Button></Heading>
    <Card className="stack"><Field label="Invoice ID gốc" value={lookup} disabled={payment.busy} onChange={e=>{setLookup(e.target.value);setDocumentInvoice(null);payment.clearInvoice()}} /><Button disabled={payment.busy||!lookup} onClick={()=>inspect(lookup)}>Đọc lại hóa đơn</Button></Card>
    {invoice && <><InvoiceIdentity status={invoice.status} invoice={invoice} context={{...context,merchant:invoice.merchant}} />
      <div className="two-columns"><Card className="stack detail-content"><h2>Nội dung hóa đơn</h2>
        {payment.snapshot ? <Product items={payment.snapshot.items.map(item=>({name:item.name,quantity:item.quantity}))} /> : <p className="muted">Chưa có metadata mặt hàng theo quyền. Dữ liệu thanh toán bên dưới lấy từ chain.</p>}
        <KeyValue label="Order ID" value={invoice.orderId}/><KeyValue label="Merchant" value={invoice.merchant}/>
        <KeyValue label="Customer thực trả" value={invoice.customer}/>
        <Button variant="neutral" onClick={()=>payment.readInvoice(invoice.id)} disabled={payment.busy}>Kiểm tra lại trạng thái</Button>
      </Card><AmountSummary amount={invoice.original} vnd={vnd} title="Giá gốc">
        <KeyValue label="Giảm giá lịch sử" value={invoice.discount===null?'Chưa có thanh toán':`${invoice.discount} MyUSD`}/>
        <KeyValue label="Thực thu lịch sử" value={invoice.actualPaid===null?'Chưa có thanh toán':`${invoice.actualPaid} MyUSD`}/>
        {invoice.status==='Unpaid' && <><a href={invoiceLink(manifest,invoice.id)}>Mở Checkout Customer</a><Button variant="neutral" onClick={async()=>{
          try {await navigator.clipboard.writeText(new URL(invoiceLink(manifest,invoice.id),window.location.href).href);setCopy('Đã sao chép link Checkout đúng invoice.')}catch{setCopy('Không sao chép được; dùng liên kết Checkout phía trên.')}
        }}>Sao chép liên kết</Button></>}
        {invoice.status==='Paid' && <Button disabled={payment.busy||pending||!payment.authenticated||payment.wallet?.address.toLowerCase()!==invoice.merchant.toLowerCase()} onClick={()=>setWithdraw(observation)}>Rút tiền</Button>}
        {invoice.status==='Withdrawn' && <p>Đã rút toàn bộ thực thu; không gửi lại.</p>}{copy&&<p role="status">{copy}</p>}
      </AmountSummary></div></>}
    {documentInvoice && payment.authenticated &&
      <InvoiceDocuments key={`${wallet}:${documentInvoice.id}:${documentInvoice.attempt??''}`}
        invoice={{invoice_id:documentInvoice.id,gateway_address:manifest.contracts.PaymentGateway.address}}
        readPrivate={payment.withDocumentSession} canUpload={canUpload} autoUpload={autoUpload}/>}
  </>
  else content=<><Heading title="Hóa đơn" subtitle="Các hóa đơn tạo qua ứng dụng, đối soát với chain."><Button disabled={payment.busy||pending} onClick={()=>go('M02')}>Tạo hóa đơn</Button></Heading>
    <div className="actions"><Button variant="neutral" disabled={payment.busy||!payment.wallet} onClick={payment.readMerchant}>Đọc danh sách theo ví</Button><Button variant="neutral" onClick={()=>setPage('detail')}>Mở invoice bằng ID</Button></div>
    {payment.invoices.length ? <Card className="invoice-table"><table><thead><tr>{['Hóa đơn','Order ID','Giá gốc','Trạng thái',''].map(label=><th key={label}>{label}</th>)}</tr></thead><tbody>
      {payment.invoices.map(row=><tr key={row.index.invoice_id}><td data-label="Hóa đơn">{row.index.invoice_id}</td><td data-label="Order ID">{row.index.order_id}</td><td data-label="Giá gốc">{row.index.original_amount} MyUSD</td><td data-label="Trạng thái"><Status value={row.chain_observation.status}/></td><td><Button variant="subtle" disabled={payment.busy} onClick={()=>inspect(row.index.invoice_id)}>Xem chi tiết</Button></td></tr>)}
    </tbody></table></Card> : <Card className="empty-state"><h2>{payment.authenticated?'Chưa có hóa đơn qua ứng dụng':'Kết nối và xác thực ví để đọc danh sách'}</h2><p>Không có invoice mẫu hoặc trạng thái Paid tự tạo.</p></Card>}
  </>
  return <div className="merchant-app"><header className="merchant-header"><div className="brand"><span>GameVault</span><span>Merchant</span></div><div className="wallet-context"><span className="network">{networkName}</span><span>{payment.wallet?.address??'Chưa kết nối ví'}</span><WalletSessionActions payment={payment}/></div></header>
    <div className="merchant-workspace"><aside className="merchant-sidebar"><nav aria-label="Điều hướng Merchant"><Button variant={page!=='profile'?'primary':'subtle'} disabled={payment.busy} onClick={()=>go('M01')}>Hóa đơn</Button><Button variant={page==='profile'?'primary':'subtle'} disabled={payment.busy} onClick={()=>setPage('profile')}>Hồ sơ Merchant</Button></nav></aside>
      <main className="main-content"><p className="muted">{payment.authenticated?'Phiên SIWE khớp ví':'Chưa có phiên SIWE hợp lệ · thao tác ghi đang khóa'}</p>
        {payment.message&&<Notice tone="error" title={payment.message}/>} {payment.busy&&<Notice title="Đang đọc / xử lý yêu cầu">Không gửi thêm giao dịch khi chưa rõ kết quả.</Notice>}{content}<RecoveryCard payment={payment} onCreateCancelled={reopenDraft}/>
      </main></div><footer className="merchant-footer"><span>GameVault · {networkName}</span><a href="#/customer/home">Customer</a><a href="#/merchant/invoices?demo=1&view=M01">Kịch bản UI mẫu</a></footer>
    {withdraw&&withdraw===observation&&invoice&&<Modal title="Xác nhận rút tiền" onClose={()=>setWithdraw(false)}><KeyValue label="Invoice" value={invoice.id}/><KeyValue label="Ví nhận" value={invoice.merchant}/><p className="amount">{invoice.actualPaid} MyUSD</p><p>Rút toàn bộ thực thu; phí gas ETH xác nhận trong MetaMask.</p><Button disabled={payment.busy} onClick={()=>{setWithdraw(false);payment.transact('withdraw')}}>Xác nhận rút tiền</Button><Button variant="neutral" onClick={()=>setWithdraw(false)}>Quay lại</Button></Modal>}
  </div>
}
