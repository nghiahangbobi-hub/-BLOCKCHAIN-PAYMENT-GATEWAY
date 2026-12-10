import { useEffect,useRef,useState } from 'react'
import { Button,Card,Field,Heading,KeyValue,Notice,Status,AmountSummary,Modal } from '../merchant/components.jsx'
import Progress from './Progress.jsx'
import { customerMock as storefront } from './mockData.js'
import { useLivePayment } from '../web3/useLivePayment.js'
import { manifest, networkName } from '../web3/liveApi.js'
import { matchesDeployment } from '../web3/liveContext.js'
import { rawToMyusd } from '../web3/money.js'
import RecoveryCard from '../web3/RecoveryCard.jsx'
import WalletSessionActions from '../web3/WalletSessionActions.jsx'
import { InvoiceDocuments, PaidInvoiceHistory, PublicMerchantProfile } from '../web3/DocumentViews.jsx'
import './customer.css'

export default function LiveCustomerApp({ hash }) {
  const payment=useLivePayment()
  const requested=hash.split('?')[0].split('/')[2]||'home'
  const [invoiceId,setInvoiceId]=useState(()=>new URLSearchParams(hash.split('?')[1]).get('invoice')||'')
  const [confirmation,setConfirmation]=useState(null)
  const valid=matchesDeployment(manifest,hash)
  const documentPage=['history','documents','receipt'].includes(requested)
  const entry=useRef({ id:new URLSearchParams(hash.split('?')[1]).get('invoice'),valid:valid&&!documentPage,read:payment.readInvoice })
  useEffect(()=>{
    if(entry.current.valid&&entry.current.id) void entry.current.read(entry.current.id,{allowPublicRead:true})
  },[])
  const invoice=payment.view?.invoice, quote=payment.view?.quote
  const blocked=payment.busy||!!payment.reference||payment.unresolved.length>0
  const route=next=>{window.location.hash=`#/customer/${next}`+(invoiceId?`?invoice=${encodeURIComponent(invoiceId)}&chain=${manifest.chainId}&gateway=${manifest.contracts.PaymentGateway.address}`:'')}
  const paid=invoice && invoice.status!=='Unpaid'
  const enough=quote && payment.view.allowance>=BigInt(quote.paidRaw)
  const insufficientBalance=quote && payment.view.balance<BigInt(quote.paidRaw)
  let content
  if(!valid) content=<Notice tone="error" title="Link invoice sai chain/gateway">Không đọc hoặc ký cho deployment khác.</Notice>
  else if(['home','catalog','product'].includes(requested)) content=<><Heading title={requested==='home'?'Chọn tựa game':'Tài khoản TFT'} subtitle={`Storefront acc game giả lập · thanh toán trên ${networkName}`} />
    <Card className="catalog-product"><img src={storefront.product.artwork} alt={storefront.product.name}/><div className="stack"><span className="muted">TFT-01 · dữ liệu mặt hàng minh họa</span><h2>{storefront.product.name}</h2><p className="amount-small">29.00 MyUSD</p><Button onClick={()=>route('checkout')}>Mở Checkout</Button><p className="muted">Dùng link invoice do Merchant tạo. Customer không tự tạo invoice hoặc được cấp ví tự động.</p></div></Card></>
  else if(requested==='nft') content=<><Heading title="Loyalty NFT" subtitle="Đọc collection theo manifest; mức giảm lấy từ contract."/><Card className="stack"><KeyValue label="Ví" value={payment.wallet?.address}/><Button disabled={payment.busy||!payment.wallet} onClick={payment.readNfts}>Đọc lại NFT / hạng</Button>
    {payment.nfts&&<><KeyValue label="Số NFT" value={`${payment.nfts.count} NFT`}/><KeyValue label="Mức giảm hiện tại từ contract" value={`${payment.nfts.discountBps/100}%`}/>
      {payment.nfts.tokens.map(token=><Card key={token.id}><h2>NFT #{token.id}</h2><details><summary>Metadata URI on-chain</summary><p style={{overflowWrap:'anywhere'}}>{token.uri??'Chưa tải được metadata; không thay đổi VIP/payment.'}</p></details></Card>)}</>}
    <p className="muted">Token URI động được đọc lại; không mint/sửa NFT từ frontend. Chưa cấu hình gateway ảnh IPFS thì không tự chọn gateway hoặc ảnh thay thế.</p></Card></>
  else if(requested==='account') content=<><Heading title="Tài khoản ví"/><Card className="stack"><KeyValue label="Ví kết nối" value={payment.wallet?.address}/><KeyValue label="Phiên SIWE" value={payment.authenticated?'Khớp ví/chain':'Chưa xác thực'}/><Button onClick={()=>route('nft')}>Loyalty NFT</Button><Button onClick={()=>route('history')}>Lịch sử tài liệu</Button><p>Đổi ví trong MetaMask sẽ xóa dữ liệu và phiên đã nhận ở giao diện; không tự cấp tài khoản/ví.</p></Card></>
  else if(documentPage) content=<>
    <Heading title={requested==='history'?'Hóa đơn đã thanh toán':'Chứng từ hóa đơn'}/>
    {!payment.authenticated ? <Card><p>Kết nối và ký đăng nhập bằng ví đã thanh toán để xem chứng từ.</p></Card>
      : requested==='history'||!invoiceId ? <PaidInvoiceHistory readPrivate={payment.withDocumentSession}/>
        : <InvoiceDocuments key={invoiceId} invoice={{invoice_id:invoiceId,gateway_address:manifest.contracts.PaymentGateway.address}}
          readPrivate={payment.withDocumentSession}/>}
  </>
  else content=<><Heading title="Kiểm tra và thanh toán">{invoice&&<Status value={invoice.status}/>}</Heading>
    <Progress step={paid?3:!payment.authenticated?0:enough?2:1} complete={!!paid}/>
    <Card className="stack"><Field label="Invoice ID từ Merchant" value={invoiceId} disabled={blocked} onChange={e=>{setInvoiceId(e.target.value);payment.clearInvoice()}}/><Button variant="neutral" disabled={payment.busy||!invoiceId} onClick={()=>payment.readInvoice(invoiceId,{allowPublicRead:true})}>Đọc lại hóa đơn / quote</Button></Card>
    <div className="customer-columns"><div className="stack"><Card className="stack"><h2>Nội dung hóa đơn</h2>{invoice ? <><KeyValue label="Hóa đơn" value={invoice.invoiceId}/><KeyValue label="Order ID" value={invoice.orderId}/><KeyValue label="Merchant" value={invoice.merchant}/><PublicMerchantProfile key={invoice.merchant} merchant={invoice.merchant}/><KeyValue label="Gateway" value={invoice.gatewayAddress}/><KeyValue label="Customer thực trả" value={invoice.customer}/><p className="muted">{payment.view.state==='public'?'Giá và trạng thái từ API công khai. Cần MetaMask để đọc quote và thanh toán.':'Metadata mặt hàng chưa có từ Document API; giá và trạng thái đọc từ chain.'}</p></> : <p>Chưa đọc được invoice đã xác minh. Không dùng dữ liệu mẫu để mở thanh toán.</p>}</Card>
      <Card className="stack"><h2>Ví thanh toán</h2><KeyValue label="Ví kết nối" value={payment.wallet?.address}/><KeyValue label="Phiên SIWE" value={payment.authenticated?'Khớp ví/chain':'Chưa xác thực'}/><KeyValue label="Loyalty NFT trước payment" value={payment.view?.nftCount}/><KeyValue label="Số dư MyUSD" value={payment.view?.balance!==undefined?rawToMyusd(payment.view.balance):null}/><KeyValue label="Allowance MyUSD" value={payment.view?.allowance!==undefined?rawToMyusd(payment.view.allowance):null}/></Card></div>
      <AmountSummary title={paid?'Số tiền đã thanh toán':'Thông tin thanh toán'} amount={paid?invoice.paidAmount:quote?.paid??invoice?.originalAmount??'—'}>
        <KeyValue label="Giá gốc" value={invoice?`${invoice.originalAmount} MyUSD`:null}/><KeyValue label={paid?'Giảm giá lịch sử':'Giảm giá theo quote'} value={paid?`${invoice.discountAmount} MyUSD`:quote?`${quote.discount} MyUSD · ${quote.discountBps/100}%`:null}/>
        {!payment.authenticated&&<WalletSessionActions payment={payment}/>}
        {!paid&&<>{insufficientBalance&&<Notice tone="error" title="Ví không đủ MyUSD">
          Ví có {rawToMyusd(payment.view.balance)} MyUSD và cần {quote.paid} MyUSD để thanh toán.
        </Notice>}
          <Button disabled={blocked||!payment.authenticated||!quote||enough||insufficientBalance} onClick={()=>setConfirmation({operation:'approve',quote})}>{enough?'Allowance đã đủ':'Cho phép sử dụng MyUSD'}</Button>
          <Button disabled={blocked||!payment.authenticated||!quote||!enough||insufficientBalance} onClick={()=>setConfirmation({operation:'pay',quote})}>Thanh toán {quote?.paid??'—'} MyUSD</Button></>}
        {paid&&<><Notice title={invoice.status==='Withdrawn'?'Hóa đơn đã thanh toán và Merchant đã rút':'Hóa đơn đã thanh toán'}>{payment.view.state==='public'?'Trạng thái từ API hóa đơn công khai.':'Đọc trạng thái đã đối chiếu chain/API; không yêu cầu trả lại.'}</Notice>
          <Button variant="neutral" onClick={()=>route('documents')}>Xem chứng từ hóa đơn</Button></>}
        <p className="muted">Sau approve cần đọc lại quote/allowance. Giá thay đổi phải xác nhận lại. Chưa có R snapshot theo quyền thì không tự tính VND lịch sử.</p>
      </AmountSummary></div>
  </>
  return <div className="customer-app"><header className="customer-header"><a className="customer-brand" href="#/customer/home">GameVault</a><span className="network">{networkName}</span><nav aria-label="Điều hướng Customer"><Button variant="subtle" onClick={()=>route('home')}>Trang chủ</Button><Button variant="subtle" onClick={()=>route('history')}>Hóa đơn đã thanh toán</Button></nav><WalletSessionActions payment={payment}/></header>
    <main className="customer-main"><div className="customer-breadcrumb"><a href="#/customer/home">Trang chủ</a><span>/</span><span>Thanh toán</span></div>{payment.message&&<Notice tone="error" title={payment.message}/>} {payment.busy&&<Notice title="Đang đọc / xác minh">Không gửi lại khi kết quả chưa rõ.</Notice>}{content}{valid&&<RecoveryCard payment={payment}/>}</main>
    <footer className="customer-footer"><span>GameVault · {networkName}</span><a href="#/merchant/invoices">Merchant</a><a href="#/customer/account">Tài khoản ví</a><a href="#/customer/nft">Loyalty NFT</a><a href="#/customer/home?demo=1">Kịch bản UI mẫu</a></footer>
    {confirmation&&confirmation.quote===quote&&quote&&<Modal title={confirmation.operation==='approve'?'Xác nhận cho phép MyUSD':'Xác nhận thanh toán'} onClose={()=>setConfirmation(null)}><KeyValue label="Ví" value={payment.wallet?.address}/><KeyValue label="Gateway" value={manifest.contracts.PaymentGateway.address}/><p className="amount">{quote.paid} MyUSD</p><p>Kiểm tra quote; MetaMask sẽ yêu cầu ký riêng. Approve không tự gửi Pay.</p><Button onClick={()=>{const {operation}=confirmation;setConfirmation(null);payment.transact(operation)}}>Xác nhận trong MetaMask</Button><Button variant="neutral" onClick={()=>setConfirmation(null)}>Quay lại</Button></Modal>}
  </div>
}
