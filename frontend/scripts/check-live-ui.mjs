import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Interface,ZeroAddress,toQuantity } from 'ethers'

const { chromium }=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const manifest=JSON.parse(readFileSync(new URL('../../contracts/ignition/deployments/payments-11155111-sepolia-v1.manifest.json',import.meta.url)))
const base=process.env.LIVE_UI_URL||'http://127.0.0.1:5174/'
const wallet='0x1212121212121212121212121212121212121212'
const other='0x3434343434343434343434343434343434343434'
const hash='0x'+'11'.repeat(32), blockHash='0x'+'22'.repeat(32)
const entries=Object.fromEntries(Object.entries(manifest.contracts).map(([name,c])=>[c.address.toLowerCase(),{name,iface:new Interface(c.abi)}]))
let auth=true, apiState='unpaid', rpcState=0n, recoveries=0, sends=0, unresolved=[], nftCount=0n
let profileStatus=200, pdfStatus=200, pdfRequests=0, myusdBalance=1000000n
const profileName='Cửa hàng Sepolia kiểm thử'
const invoiceDocument={order_id:'test-order',total_myusd:'29.00',vnd_per_myusd:'25000.00',items:[]}
const receiptText='BT /F1 20 Tf 36 100 Td (Receipt test) Tj ET'
const pdfObjects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 288 144] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',`<< /Length ${receiptText.length} >>\nstream\n${receiptText}\nendstream`]
let receiptPdf='%PDF-1.4\n'
const pdfOffsets=pdfObjects.map((object,index)=>{
  const offset=receiptPdf.length
  receiptPdf+=`${index+1} 0 obj\n${object}\nendobj\n`
  return offset
})
receiptPdf+=`xref\n0 6\n0000000000 65535 f \n${pdfOffsets.map(offset=>`${String(offset).padStart(10,'0')} 00000 n \n`).join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${receiptPdf.length}\n%%EOF\n`
const block={number:'0x64',hash:blockHash,parentHash:'0x'+'33'.repeat(32),timestamp:'0x6553f100',nonce:'0x0000000000000000',
  difficulty:'0x0',gasLimit:'0x1000000',gasUsed:'0x0',miner:ZeroAddress,extraData:'0x',transactions:[],baseFeePerGas:'0x1'}
const browser=await chromium.launch({channel:'msedge',headless:true})
const page=await browser.newPage()
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
await page.exposeFunction('liveRpc',async({method,params=[]})=>{
  if(method==='eth_accounts'||method==='eth_requestAccounts')return [wallet]
  if(method==='eth_chainId')return toQuantity(manifest.chainId)
  if(method==='eth_getBalance')return toQuantity(10n**18n)
  if(method==='eth_getCode')return '0x6000'
  if(method==='eth_blockNumber')return '0x64'
  if(method==='eth_getBlockByNumber')return block
  if(method==='eth_sendTransaction'){sends++;throw Error('Unexpected signing in read/recovery browser check')}
  if(method==='eth_call'){
    const entry=entries[params[0].to.toLowerCase()]
    const fragment=entry.iface.getFunction(params[0].data.slice(0,10))
    const values={getInvoice:[[other,'test-order',2900n,rpcState,rpcState?wallet:ZeroAddress,0n,rpcState?2900n:0n]],
      myUsd:[manifest.contracts.MyUSD.address],loyalty:[manifest.contracts.MyUSDLoyaltyNFT.address],decimals:[2n],
      quoteInvoice:[2900n,0n,2900n,0n],allowance:[0n],balanceOf:[entry.name==='MyUSD'?myusdBalance:nftCount],
      discountBps:[nftCount?1000n:0n],tokenOfOwnerByIndex:[1n],tokenURI:['data:application/json;base64,e30=']}
    if(!values[fragment.name])throw Error('Unexpected contract call '+fragment.name)
    return entry.iface.encodeFunctionResult(fragment,values[fragment.name])
  }
  throw Error('Unexpected RPC '+method)
})
await page.addInitScript(()=>{
  const listeners={}
  window.ethereum={request:r=>window.liveRpc(r),on:(e,f)=>(listeners[e]??=[]).push(f),removeListener:(e,f)=>listeners[e]=listeners[e]?.filter(v=>v!==f)}
  window.changeLiveWallet=()=>listeners.accountsChanged?.forEach(f=>f(['0x3434343434343434343434343434343434343434']))
})
async function mockApi(route) {
  const request=route.request(), url=new URL(request.url()), path=url.pathname
  let body, status=200
  if(path==='/api/invoices')body={chain_id:manifest.chainId,gateway_address:manifest.contracts.PaymentGateway.address,
    invoice_id:url.searchParams.get('invoice_id'),merchant:other,amount_base_units:'2900',amount:'29.00',decimals:2,status:apiState,order_id:'test-order'}
  else if(path===`/api/documents/merchant-profiles/${other}/public`){
    assert.equal(request.headers()['x-bpg-wallet'],undefined)
    assert.equal((await request.allHeaders()).cookie,undefined)
    status=profileStatus
    body={merchant_address:other,store_name:profileName,refund_policy:'private refund policy'}
  }
  else if(!auth){status=401;body={detail:'auth required'}}
  else if(path.startsWith('/api/documents/receipts/')&&path.endsWith('/pdf')){
    assert.equal(request.method(),'GET')
    assert.equal(request.headers()['x-bpg-wallet'],wallet)
    pdfRequests++
    if(pdfStatus===200) return route.fulfill({status:200,contentType:'application/pdf',body:receiptPdf})
    status=pdfStatus
    body={detail:'test receipt error'}
  }
  else if(path.startsWith('/api/documents/invoices/'))body={document:invoiceDocument}
  else if(path.endsWith('/session'))body={wallet,chain_id:manifest.chainId}
  else if(path.endsWith('/invoices'))body=[]
  else if(path.endsWith('/attempts/unresolved'))body=unresolved
  else if(path.endsWith('/cancel-create')){
    assert.equal(request.method(),'POST')
    assert.equal(path,`/api/operations/attempts/${unresolved[0].attempt_id}/cancel-create`)
    body={attempt:{...unresolved[0],status:'Rejected',error_category:'create_cancelled_before_hash'},
      snapshot:{order_id:'123',items:[{name:'Bản nháp đã hủy',quantity:'1',unit_price:'1.00'}]}}
    unresolved=[]
  }
  else if(path.endsWith('/reconcile')){recoveries++;body={...unresolved[0],status:'Unknown'}}
  else if(path.endsWith('/hash'))body=unresolved[0]
  else {status=404;body={detail:'test endpoint unavailable'}}
  await route.fulfill({status,contentType:'application/json',body:JSON.stringify(body)})
}
await page.route('**/api/**',mockApi)
try {
  const guest=await browser.newPage()
  try {
    await guest.context().addCookies([{name:'bpg_session',value:'test-cookie',url:base}])
    await guest.route('**/api/**',mockApi)
    auth=false
    await guest.goto(base+'#/customer/checkout?invoice=1')
    await guest.getByText(profileName,{exact:true}).waitFor()
    assert.equal(await guest.getByText('private refund policy',{exact:true}).count(),0)
    assert.equal(await guest.getByRole('button',{name:/^Thanh toán .* MyUSD$/}).isDisabled(),true)
    profileStatus=404
    await Promise.all([
      guest.waitForResponse(response=>response.url().endsWith('/public')&&response.status()===404),
      guest.reload(),
    ])
    assert.equal(await guest.getByText(other,{exact:false}).count(),1)
    assert.equal(await guest.getByText(profileName,{exact:true}).count(),0)
    profileStatus=200
  } finally {await guest.close()}
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:960})
    auth=false
    await page.goto(base+'#/merchant/invoices')
    await page.getByRole('button',{name:'Kết nối MetaMask',exact:true}).click()
    await page.getByRole('button',{name:'Ký đăng nhập',exact:true}).waitFor()
    await page.getByRole('button',{name:'Tạo hóa đơn',exact:true}).click()
    await page.getByLabel('Order ID',{exact:true}).fill('new-order')
    await page.getByRole('button',{name:'Kiểm tra hóa đơn',exact:true}).click()
    assert.equal(await page.getByRole('button',{name:'Ký tạo hóa đơn',exact:true}).isDisabled(),true)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    auth=true
    await page.goto(base+'#/customer/checkout?invoice=1')
    await page.getByRole('button',{name:'Kết nối MetaMask',exact:true}).first().click()
    await page.getByRole('button',{name:'Đọc lại hóa đơn / quote',exact:true}).click()
    await page.getByText(profileName,{exact:true}).waitFor()
    await page.getByRole('button',{name:'Cho phép sử dụng MyUSD',exact:true}).waitFor()
    await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent==='Cho phép sử dụng MyUSD'&&!b.disabled))
    await page.getByRole('button',{name:'Cho phép sử dụng MyUSD',exact:true}).click()
    await page.getByRole('dialog').waitFor()
    await page.getByRole('button',{name:'Quay lại',exact:true}).click()
    assert.equal(sends,0)
    myusdBalance=0n
    await page.getByRole('button',{name:'Đọc lại hóa đơn / quote',exact:true}).click()
    await page.getByText('Ví không đủ MyUSD',{exact:true}).waitFor()
    assert.equal(await page.getByRole('button',{name:'Cho phép sử dụng MyUSD',exact:true}).isDisabled(),true)
    assert.equal(await page.getByRole('button',{name:'Thanh toán 29.00 MyUSD',exact:true}).isDisabled(),true)
    myusdBalance=1000000n
    await page.getByLabel('Invoice ID từ Merchant').fill('2')
    assert.equal(await page.getByRole('button',{name:'Cho phép sử dụng MyUSD',exact:true}).isDisabled(),true)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    await page.goto(base+'#/customer/checkout?invoice=1&chain=31337')
    await page.getByRole('alert').waitFor()
    assert.equal(await page.getByRole('button',{name:/Thanh toán .* MyUSD/}).count(),0)

    await page.goto(base+'#/customer/documents?invoice=1')
    await page.reload()
    await page.getByRole('button',{name:'Kết nối MetaMask',exact:true}).click()
    await page.getByRole('button',{name:'Xem biên lai PDF',exact:true}).click()
    const preview=page.getByRole('dialog',{name:'Biên lai hóa đơn #1'})
    await preview.waitFor()
    const frame=preview.locator('iframe[title="Nội dung biên lai PDF"]')
    const blob=await frame.getAttribute('src')
    assert.ok(blob.startsWith('blob:'))
    assert.equal(await page.evaluate(async url=>(await fetch(url)).text(),blob),receiptPdf)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    await preview.getByRole('button',{name:'Đóng PDF',exact:true}).click()
    await preview.waitFor({state:'detached'})
    await page.waitForFunction(url=>fetch(url).then(()=>false,()=>true),blob)

    pdfStatus=403
    await page.getByRole('button',{name:'Xem biên lai PDF',exact:true}).click()
    await page.getByText('Ví hiện tại không có quyền xem tài liệu này.',{exact:true}).waitFor()
    assert.equal(await preview.count(),0)
    pdfStatus=200
    const downloadEvent=page.waitForEvent('download')
    await page.getByRole('button',{name:'Tải biên lai PDF',exact:true}).click()
    assert.equal((await downloadEvent).suggestedFilename(),'receipt-1.pdf')
  }
  nftCount=1n
  await page.goto(base+'#/customer/nft')
  await page.getByRole('button',{name:'Kết nối MetaMask',exact:true}).click()
  await page.getByRole('button',{name:'Đọc lại NFT / hạng',exact:true}).click()
  await page.getByRole('heading',{name:'NFT #1',exact:true}).waitFor()
  nftCount=0n
  // Cache may be empty: server-owned unresolved attempts must still be recoverable.
  unresolved=[{attempt_id:'00000000-0000-4000-8000-000000000001',draft_id:null,invoice_id:'1',chain_id:manifest.chainId,
    gateway_address:manifest.contracts.PaymentGateway.address.toLowerCase(),wallet_address:wallet,operation:'pay',status:'Unknown',tx_hash:hash}]
  await page.goto(base+'#/customer/checkout?invoice=1')
  await page.getByRole('button',{name:'Kết nối MetaMask',exact:true}).first().click()
  await page.getByRole('button',{name:'Chọn lần thử',exact:true}).click()
  await page.getByRole('button',{name:'Kiểm tra lại · không gửi giao dịch',exact:true}).click()
  await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent==='Kiểm tra lại · không gửi giao dịch'&&!b.disabled))
  assert.ok(recoveries>0);assert.equal(sends,0)
  await page.reload()
  assert.equal(sends,0)
  await page.getByRole('button',{name:'Kết nối MetaMask',exact:true}).first().click()
  await page.getByRole('button',{name:'Chọn lần thử',exact:true}).waitFor()
  await page.evaluate(()=>window.changeLiveWallet())
  await page.getByText('Ví/mạng đã thay đổi.',{exact:false}).waitFor()
  assert.equal(await page.getByRole('button',{name:'Chọn lần thử',exact:true}).count(),0)

  unresolved=[{attempt_id:'00000000-0000-4000-8000-000000000002',draft_id:'00000000-0000-4000-8000-000000000003',
    invoice_id:null,chain_id:manifest.chainId,gateway_address:manifest.contracts.PaymentGateway.address.toLowerCase(),
    wallet_address:wallet,operation:'create',status:'Unknown',tx_hash:null,error_category:'wallet_rejected_unverified'}]
  await page.goto(base+'#/merchant/invoices')
  await page.getByRole('button',{name:'Kết nối MetaMask',exact:true}).click()
  await page.getByRole('button',{name:'Chọn lần thử',exact:true}).click()
  const cancelCreate=page.getByRole('button',{name:'Hủy lần tạo hóa đơn',exact:true})
  await page.getByLabel('Tx hash đã gửi (nếu có)').fill(hash)
  assert.equal(await cancelCreate.isDisabled(),true)
  await page.getByLabel('Tx hash đã gửi (nếu có)').fill('')
  await cancelCreate.click()
  await page.getByText('Đã hủy lần tạo hóa đơn',{exact:true}).waitFor()
  assert.equal(await page.getByLabel('Order ID',{exact:true}).evaluate(input=>input.value),'123')
  assert.equal(await page.getByLabel('Mặt hàng',{exact:true}).evaluate(input=>input.value),'Bản nháp đã hủy')
  await page.getByRole('button',{name:'Kiểm tra hóa đơn',exact:true}).click()
  assert.equal(await page.getByRole('button',{name:'Ký tạo hóa đơn',exact:true}).isEnabled(),true)
  assert.equal(sends,0)
  assert.equal(pdfRequests,6)
  assert.deepEqual(errors,[])
  console.log('PASS: desktop/mobile, guest merchant profile, private receipt preview/download, auth barrier, explicit confirmation, stale invoice clearing, foreign identity, NFT enumeration, server recovery, reload no-send, wallet invalidation')
} finally {await browser.close()}
