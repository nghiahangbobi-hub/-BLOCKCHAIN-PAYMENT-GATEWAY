import { useEffect,useRef,useState } from 'react'
import { Button,Card,Field,Heading,KeyValue,Notice,Status,AmountSummary,Modal } from '../merchant/components.jsx'
import Progress from './Progress.jsx'
import { useLivePayment } from '../web3/useLivePayment.js'
import { manifest } from '../web3/liveApi.js'
import { matchesDeployment } from '../web3/liveContext.js'
import { rawToMyusd } from '../web3/money.js'
import RecoveryCard from '../web3/RecoveryCard.jsx'
import GameVaultHeader from './GameVaultHeader.jsx'
import { InvoiceDocuments, PublicMerchantProfile, ReceiptHistory, WalletControl } from '../web3/DocumentPanels.jsx'
import Storefront from './Storefront.jsx'
import './customer.css'

export default function LiveCustomerApp({ hash }) {
  const payment=useLivePayment()
  const requested=hash.split('?')[0].split('/')[2]||'home'
  const [invoiceId,setInvoiceId]=useState(()=>new URLSearchParams(hash.split('?')[1]).get('invoice')||'')
  const [confirmation,setConfirmation]=useState(null)
  const valid=matchesDeployment(manifest,hash)
  const entry=useRef({ id:new URLSearchParams(hash.split('?')[1]).get('invoice'),valid,read:payment.readInvoice })
  useEffect(()=>{
    if(entry.current.valid&&entry.current.id) void entry.current.read(entry.current.id)
  },[])
  const invoice=payment.view?.invoice, quote=payment.view?.quote
  const blocked=payment.busy||!!payment.reference||payment.unresolved.length>0
  const route=next=>{window.location.hash=`#/customer/${next}`+(invoiceId?`?invoice=${encodeURIComponent(invoiceId)}&chain=${manifest.chainId}&gateway=${manifest.contracts.PaymentGateway.address}`:'')}
  const paid=invoice && invoice.status!=='Unpaid'
  const enough=quote && payment.view.allowance>=BigInt(quote.paidRaw)
  let content
  if(!valid) content=<Notice tone="error" title="Link invoice sai chain/gateway">Không đọc hoặc ký cho deployment khác.</Notice>
  else if (['home', 'catalog', 'product'].includes(requested)) return <Storefront gameId={requested === 'home' ? null : 'tft'} />
  else if(requested==='nft') content=<><Heading title="Loyalty NFT" subtitle="Đọc collection theo manifest; mức giảm lấy từ contract."/><Card className="stack"><KeyValue label="Ví" value={payment.wallet?.address}/><Button disabled={payment.busy||!payment.wallet} onClick={payment.readNfts}>Đọc lại NFT / hạng</Button>
    {payment.nfts&&<><KeyValue label="Số NFT" value={`${payment.nfts.count} NFT`}/><KeyValue label="Mức giảm hiện tại từ contract" value={`${payment.nfts.discountBps/100}%`}/>
      {payment.nfts.tokens.map(token=><Card key={token.id}><h2>NFT #{token.id}</h2><details><summary>Metadata URI on-chain</summary><p style={{overflowWrap:'anywhere'}}>{token.uri??'Chưa tải được metadata; không thay đổi VIP/payment.'}</p></details></Card>)}</>}
    <p className="muted">Token URI động được đọc lại; không mint/sửa NFT từ frontend. Chưa cấu hình gateway ảnh IPFS thì không tự chọn gateway hoặc ảnh thay thế.</p></Card></>
  else if(requested==='account') content=<><Heading title="Tài khoản ví"/><Card className="stack"><KeyValue label="Ví kết nối" value={payment.wallet?.address}/><KeyValue label="Phiên SIWE" value={payment.authenticated?'Khớp ví/chain':'Chưa xác thực'}/><Button onClick={()=>route('nft')}>Loyalty NFT</Button><Button onClick={()=>route('history')}>Lịch sử tài liệu</Button><p>Đổi ví trong MetaMask sẽ xóa dữ liệu và phiên đã nhận ở giao diện; không tự cấp tài khoản/ví.</p></Card></>
  else if (requested === 'history') content = <><Heading title="Hóa đơn đã thanh toán" />
    <ReceiptHistory key={payment.wallet?.address} authenticated={payment.authenticated} /></>
  else if (['documents', 'receipt'].includes(requested)) content = <><Heading title="Chứng từ" />
    <Card className="stack"><InvoiceDocuments key={`${invoiceId}:${payment.wallet?.address}`} invoiceId={valid && invoiceId}
      authenticated={payment.authenticated} paid={paid} /></Card><Button variant="neutral" onClick={() => route('checkout')}>Về Checkout</Button></>
  else content=<><Heading title="Kiểm tra và thanh toán">{invoice&&<Status value={invoice.status}/>}</Heading>
    <Progress step={paid?3:!payment.authenticated?0:enough?2:1} complete={!!paid}/>
    <Card className="stack"><Field label="Invoice ID từ Merchant" value={invoiceId} disabled={blocked} onChange={e=>{setInvoiceId(e.target.value);payment.clearInvoice()}}/><Button variant="neutral" disabled={payment.busy||!invoiceId} onClick={()=>payment.readInvoice(invoiceId)}>Đọc lại hóa đơn / quote</Button></Card>
    <div className="customer-columns"><div className="stack"><Card className="stack"><h2>Nội dung hóa đơn</h2>{invoice ? <><KeyValue label="Hóa đơn" value={invoice.invoiceId}/><KeyValue label="Order ID" value={invoice.orderId}/><KeyValue label="Merchant" value={invoice.merchant}/><KeyValue label="Gateway" value={invoice.gatewayAddress}/><KeyValue label="Customer thực trả" value={invoice.customer}/><PublicMerchantProfile key={invoice.merchant} address={invoice.merchant} /><InvoiceDocuments key={`${invoiceId}:${payment.wallet?.address}`} invoiceId={invoice.invoiceId} authenticated={payment.authenticated} paid={paid} /></> : <p>Chưa đọc được invoice đã xác minh. Không dùng dữ liệu mẫu để mở thanh toán.</p>}</Card>
      <Card className="stack"><h2>Ví thanh toán</h2><KeyValue label="Ví kết nối" value={payment.wallet?.address}/><KeyValue label="Phiên SIWE" value={payment.authenticated?'Khớp ví/chain':'Chưa xác thực'}/><KeyValue label="Loyalty NFT trước payment" value={payment.view?.nftCount}/><KeyValue label="Số dư MyUSD" value={payment.view?.balance!==undefined?rawToMyusd(payment.view.balance):null}/><KeyValue label="Allowance MyUSD" value={payment.view?.allowance!==undefined?rawToMyusd(payment.view.allowance):null}/></Card></div>
      <AmountSummary title={paid?'Số tiền đã thanh toán':'Thông tin thanh toán'} amount={paid?(invoice.paidAmount??'—'):quote?.paid??invoice?.originalAmount??'—'}>
        <KeyValue label="Giá gốc" value={invoice?`${invoice.originalAmount} MyUSD`:null}/><KeyValue label={paid?'Giảm giá lịch sử':'Giảm giá theo quote'} value={paid?(invoice.discountAmount==null?null:`${invoice.discountAmount} MyUSD`):quote?`${quote.discount} MyUSD · ${quote.discountBps/100}%`:null}/>
        {!payment.authenticated && <WalletControl payment={payment} />}
        {!paid&&<><Button disabled={blocked||!payment.authenticated||!quote||enough} onClick={()=>setConfirmation({operation:'approve',quote})}>{enough?'Allowance đã đủ':'Cho phép sử dụng MyUSD'}</Button>
          <Button disabled={blocked||!payment.authenticated||!quote||!enough||payment.view.balance<BigInt(quote.paidRaw)} onClick={()=>setConfirmation({operation:'pay',quote})}>Thanh toán {quote?.paid??'—'} MyUSD</Button></>}
        {paid&&<Notice title={invoice.status==='Withdrawn'?'Hóa đơn đã thanh toán và Merchant đã rút':'Hóa đơn đã thanh toán'}>{payment.view.state === 'public' ? 'Trạng thái công khai đọc từ Gateway.' : 'Trạng thái đã được đối chiếu với backend.'}</Notice>}
        <p className="muted">Sau approve cần đọc lại quote/allowance. Giá thay đổi phải xác nhận lại. Chưa có R snapshot theo quyền thì không tự tính VND lịch sử.</p>
      </AmountSummary></div>
  </>
  return <div className="customer-app storefront"><GameVaultHeader><WalletControl payment={payment} /></GameVaultHeader>
    <main className="customer-main"><div className="customer-breadcrumb"><a href="/">Trang chủ</a><span>/</span><span>Thanh toán</span></div>{payment.message&&<Notice tone="error" title={payment.message}/>} {payment.busy&&<Notice title="Đang đọc / xác minh">Không gửi lại khi kết quả chưa rõ.</Notice>}{content}{valid&&<RecoveryCard payment={payment}/>}</main>
    <footer className="customer-footer"><span>GameVault · Sepolia</span><a href="#/merchant/invoices">Merchant</a><a href="#/customer/account">Tài khoản ví</a><a href="#/customer/nft">Loyalty NFT</a></footer>
    {confirmation&&confirmation.quote===quote&&quote&&<Modal title={confirmation.operation==='approve'?'Xác nhận cho phép MyUSD':'Xác nhận thanh toán'} onClose={()=>setConfirmation(null)}><KeyValue label="Ví" value={payment.wallet?.address}/><KeyValue label="Gateway" value={manifest.contracts.PaymentGateway.address}/><p className="amount">{quote.paid} MyUSD</p><p>Kiểm tra quote; MetaMask sẽ yêu cầu ký riêng. Approve không tự gửi Pay.</p><Button onClick={()=>{const {operation}=confirmation;setConfirmation(null);payment.transact(operation)}}>Xác nhận trong MetaMask</Button><Button variant="neutral" onClick={()=>setConfirmation(null)}>Quay lại</Button></Modal>}
  </div>
}
