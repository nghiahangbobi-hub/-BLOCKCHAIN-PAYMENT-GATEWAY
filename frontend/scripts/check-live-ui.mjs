import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { readFileSync, mkdirSync } from 'node:fs'
import { Interface,ZeroAddress,toQuantity } from 'ethers'

const { chromium }=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const manifest=JSON.parse(readFileSync(new URL('../../contracts/ignition/deployments/payments-11155111-sepolia-v1.manifest.json',import.meta.url)))
const base=process.env.LIVE_UI_URL||'http://127.0.0.1:5174/'
const wallet='0x1212121212121212121212121212121212121212'
const other='0x3434343434343434343434343434343434343434'
const hash='0x'+'11'.repeat(32), blockHash='0x'+'22'.repeat(32)
const entries=Object.fromEntries(Object.entries(manifest.contracts).map(([name,c])=>[c.address.toLowerCase(),{name,iface:new Interface(c.abi)}]))
let activeWallet=wallet
let allowance=0n, allowanceWrites=0, approvalReceipt=null, allowanceEditing=false
let auth=true, apiState='unpaid', rpcState=0n, recoveries=0, sends=0, unresolved=[], nftCount=0n, connected=false, merchantReads=0, requests=0
const block={number:'0x64',hash:blockHash,parentHash:'0x'+'33'.repeat(32),timestamp:'0x6553f100',nonce:'0x0000000000000000',
  difficulty:'0x0',gasLimit:'0x1000000',gasUsed:'0x0',miner:ZeroAddress,extraData:'0x',transactions:[],baseFeePerGas:'0x1'}
const browser=await chromium.launch({channel:'msedge',headless:true})
const page=await browser.newPage()
page.setDefaultTimeout(8000)
const errors=[]
const captures=new URL('../../docs/local/phase45-ui-verification-20261212/role-refactor/',import.meta.url)
mkdirSync(captures,{recursive:true})
let invoiceMerchant=other, signedMessages=0, logouts=0, pdfDownloads=0, documentReads=0
page.on('pageerror',e=>errors.push(e.message))
await page.exposeFunction('liveRpc',async({method,params=[]})=>{
  if(method==='personal_sign'){signedMessages++;return '0x'+'11'.repeat(65)}
  if(method==='eth_accounts')return connected?[activeWallet]:[]
  if(method==='eth_requestAccounts'){requests++;connected=true;return [activeWallet]}
  if(method==='eth_chainId')return toQuantity(manifest.chainId)
  if(method==='eth_getBalance')return toQuantity(10n**18n)
  if(method==='eth_getCode')return '0x6000'
  if(method==='eth_blockNumber')return '0x64'
  if(method==='eth_getBlockByNumber')return block
  if(method==='eth_sendTransaction'){
    if(!allowanceEditing){sends++;throw Error('Unexpected transaction outside account allowance confirmation')}
    const [tx]=params, myusd=manifest.contracts.MyUSD.address
    assert.equal(tx.from.toLowerCase(),wallet)
    assert.equal(tx.to.toLowerCase(),myusd.toLowerCase())
    const iface=entries[tx.to.toLowerCase()].iface
    const [spender,cap]=iface.decodeFunctionData('approve',tx.data)
    assert.equal(spender.toLowerCase(),manifest.contracts.PaymentGateway.address.toLowerCase())
    assert.equal(cap,50000n)
    allowanceWrites++
    allowance=cap
    const event=iface.encodeEventLog('Approval',[wallet,spender,cap])
    const position={blockHash,blockNumber:'0x64',transactionHash:hash,transactionIndex:'0x0'}
    approvalReceipt={...position,from:wallet,to:myusd,status:'0x1',gasUsed:'0xa000',cumulativeGasUsed:'0xa000',
      effectiveGasPrice:'0x1',logsBloom:'0x'+'00'.repeat(256),type:'0x2',contractAddress:null,
      logs:[{...position,...event,address:myusd,logIndex:'0x0',removed:false}]}
    return hash
  }
  if(method==='eth_getTransactionReceipt')return approvalReceipt
  if(method==='eth_call'){
    const entry=entries[params[0].to.toLowerCase()]
    const fragment=entry.iface.getFunction(params[0].data.slice(0,10))
    const values={getInvoice:[[invoiceMerchant,'test-order',2900n,rpcState,rpcState?wallet:ZeroAddress,0n,rpcState?2900n:0n]],
      myUsd:[manifest.contracts.MyUSD.address],loyalty:[manifest.contracts.MyUSDLoyaltyNFT.address],decimals:[2n],
      quoteInvoice:[2900n,0n,2900n,0n],allowance:[allowance],balanceOf:[entry.name==='MyUSD'?1000000n:nftCount],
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
await page.route(url => url.pathname.startsWith('/api/'), async route=>{
  const request=route.request(), url=new URL(request.url()), path=url.pathname
  let body, status=200
  const catalogProduct = { product_id:'fixture-tft',code:'TFT-01',name:'Cánh cụt hoàng gia',description:'Catalog API fixture',
    game_code:'tft',game_name:'TFT',price_myusd:'29.00',is_demo:true,attributes:{'Sàn đấu':'Đảo trên mây'},
    primary_image:{image_url:'/catalog/tft-royal-pengu.png',alt_text:'Ảnh minh họa',caption:'Ảnh minh họa'} }
  if(path==='/api/catalog/games')body={items:[
    {code:'tft',name:'TFT',description:null,cover_image_url:'/catalog/tft-royal-pengu.png'},
    {code:'gta6',name:'GTA 6',description:null,cover_image_url:'/catalog/gta-cover.png'},
  ]}
  else if(path==='/api/catalog/products'){
    const items=url.searchParams.get('game')==='gta6'?[]:[catalogProduct]
    body={items,total:items.length,limit:24,offset:0}
  }
  else if(path.startsWith('/api/catalog/games/')){
    if(path==='/api/catalog/games/tft/products/TFT-01')body=catalogProduct
    else {status=404;body={detail:'Not found'}}
  }
  else if(path==='/api/auth/challenge')body={nonce:'test-nonce',message:'Browser fixture SIWE message'}
  else if(path==='/api/auth/verify'){auth=true;body={wallet,chain_id:manifest.chainId}}
  else if(path==='/api/auth/logout'){logouts++;auth=false;body={signed_out:true}}
  else if(path==='/api/invoices')body={chain_id:manifest.chainId,gateway_address:manifest.contracts.PaymentGateway.address,
    invoice_id:url.searchParams.get('invoice_id'),merchant:invoiceMerchant,amount_base_units:'2900',amount:'29.00',decimals:2,status:apiState,order_id:'test-order'}
  else if(path.endsWith('/public') && path.startsWith('/api/documents/merchant-profiles/')) {
    assert.equal(request.headers()['x-bpg-wallet'],undefined)
    body={merchant_address:invoiceMerchant,store_name:'Fixture shop'}
  }
  else if(!auth){status=401;body={detail:'auth required'}}
  else if(path.startsWith('/api/documents/')){
    assert.equal(request.headers()['x-bpg-wallet'],wallet)
    documentReads++
    if(path.endsWith('/pdf')){pdfDownloads++;return route.fulfill({status:200,contentType:'application/pdf',body:'%PDF-1.4\n% fixture only\n%%EOF'})}
    if(path.endsWith('/history'))body=[]
    else if(path.includes('/merchant-profiles/')){status=404;body={detail:'No profile'}}
    else if(path.includes('/receipts/'))body={chain_id:manifest.chainId,gateway_address:manifest.contracts.PaymentGateway.address,invoice_id:'1',
      cid:'fixture-only',receipt_id:'00000000-0000-4000-8000-000000000001'}
    else body={chain_id:manifest.chainId,gateway_address:manifest.contracts.PaymentGateway.address,invoice_id:'1',cid:'fixture-only',
      document:{schema_version:1,order_id:'test-order',total_myusd:'29.00',vnd_per_myusd:'25000.00',items:[{name:'Test invoice item',quantity:'1',unit_price:'29.00'}]}}
  }
  else if(path.endsWith('/session'))body={wallet,chain_id:manifest.chainId}
  else if(path.endsWith('/invoices')){merchantReads++;body=[]}
  else if(path.endsWith('/attempts/unresolved'))body=unresolved
  else if(path.endsWith('/reconcile')){recoveries++;body={...unresolved[0],status:'Unknown'}}
  else if(path.endsWith('/hash'))body=unresolved[0]
  else {status=404;body={detail:'test endpoint unavailable'}}
  await route.fulfill({status,contentType:'application/json',body:JSON.stringify(body)})
})
const idle = () => page.waitForFunction(() => document.querySelector('#workspace')?.getAttribute('aria-busy') === 'false', null, { timeout: 10000 })
const go = async hash => { await page.goto(base + hash); await page.reload(); await idle() }
const overflow = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
try {
  for (const width of [1440, 390]) {
    connected=false;auth=false
    await page.setViewportSize({width,height:960})
    await go('#/merchant/create?view=M02c&demo=1')
    assert.equal(await page.getByText('Kịch bản mẫu',{exact:true}).count(),0)
    assert.equal(await page.getByText('Ví Merchant mẫu',{exact:false}).count(),0)
    assert.equal(await page.getByRole('link',{name:'Checkout Sepolia',exact:true}).count(),0)
    assert.match(page.url(), /#\/merchant\/create$/)
    await page.getByLabel('Order ID',{exact:true}).fill('BROWSER-REVIEW')
    await page.getByLabel('Mặt hàng',{exact:true}).fill('Acc kiểm tra')
    await page.getByLabel('Đơn giá MyUSD',{exact:true}).fill('29.001')
    assert.equal(await page.getByRole('button',{name:'Kiểm tra hóa đơn',exact:true}).isDisabled(),true)
    await page.getByLabel('Đơn giá MyUSD',{exact:true}).fill('29.00')
    await page.getByRole('button',{name:'Kiểm tra hóa đơn',exact:true}).click()
    assert.equal(await page.getByRole('button',{name:'Ký tạo hóa đơn',exact:true}).isDisabled(),true)
    await page.screenshot({path:fileURLToPath(new URL(`merchant-${width}.png`,captures)),fullPage:true})
    await page.getByRole('button',{name:'Mở menu người bán',exact:true}).click()
    const menu=page.getByRole('dialog',{name:'Menu người bán',exact:true})
    await menu.getByRole('link',{name:'Tài khoản ví',exact:true}).click()
    await page.getByRole('heading',{name:'Tài khoản ví',exact:true}).waitFor()
    assert.equal(await page.getByRole('dialog').count(),0)
    await page.goBack();await idle()
    await page.getByRole('heading',{name:'Tạo yêu cầu thanh toán',exact:true}).waitFor()
    // UI draft persists through route navigation, independent of server snapshots.
    assert.equal(await page.getByLabel('Order ID',{exact:true}).inputValue(),'BROWSER-REVIEW')
    await overflow()
    await go('#/customer/home?demo=1')
    assert.match(page.url(),/#\/customer\/home$/)
    await page.getByRole('button',{name:'Mở menu khách hàng',exact:true}).click()
    const customerMenu=page.getByRole('dialog',{name:'Menu khách hàng',exact:true})
    assert.equal(await customerMenu.getByRole('link').count(),5)
    await page.keyboard.press('Escape')
    assert.equal(await page.getByRole('dialog').count(),0)
    assert.equal(await page.getByRole('button',{name:'Mở menu khách hàng',exact:true}).evaluate(el=>el===document.activeElement),true)
    await overflow()
    await page.screenshot({path:fileURLToPath(new URL(`customer-${width}.png`,captures)),fullPage:true})
  }
  // Isolated catalog API fixture: one TFT item and empty GTA, no automatic invoice/payment.
  for(const width of [1440,390]){
    connected=false;auth=false
    await page.setViewportSize({width,height:960})
    await go('#/customer/home')
    await page.getByRole('link',{name:'Xem tài khoản TFT',exact:true}).click();await idle()
    await page.getByRole('heading',{name:'Tài khoản TFT',exact:true}).waitFor()
    await page.locator('.catalog-product').first().waitFor()
    assert.equal(await page.locator('.catalog-product').count(),1)
    await page.getByRole('link',{name:'Xem chi tiết',exact:true}).click();await idle()
    assert.match(page.url(),/product=TFT-01/)
    await page.getByRole('heading',{name:'Cánh cụt hoàng gia',exact:true}).waitFor()
    assert.equal(await page.getByText('29.00 MyUSD',{exact:true}).count(),1)
    await page.reload();await idle()
    assert.equal(await page.getByText('Đảo trên mây',{exact:true}).count(),1)
    await overflow()
    await page.screenshot({path:fileURLToPath(new URL(`product-${width}.png`,captures)),fullPage:true})
    await page.getByRole('button',{name:'Đặt mua tài khoản',exact:true}).waitFor()
    await go('#/customer/checkout')
    assert.equal(await page.getByLabel('Mã hóa đơn từ người bán',{exact:true}).inputValue(),'')
    assert.equal(await page.getByRole('button',{name:/Thanh toán .* MyUSD/}).count(),0)
    await page.goBack();await idle()
    await page.getByRole('link',{name:'← Danh sách tài khoản TFT',exact:true}).click();await idle()
    await page.getByRole('link',{name:'GTA 6',exact:true}).click();await idle()
    await page.getByRole('heading',{name:'Chưa có tài khoản GTA 6',exact:true}).waitFor()
    assert.equal(await page.locator('.catalog-product').count(),0)
    assert.equal(await page.getByText('29.00 MyUSD',{exact:true}).count(),0)
    await page.reload();await idle()
    await page.getByRole('heading',{name:'Chưa có tài khoản GTA 6',exact:true}).waitFor()
    await overflow()
    await page.screenshot({path:fileURLToPath(new URL(`gta-empty-${width}.png`,captures)),fullPage:true})
    await go('#/customer/product?game=gta6&product=TFT-01')
    await page.getByRole('heading',{name:'Không tìm thấy tài khoản game',exact:true}).waitFor()
    assert.equal(sends,0)
  }
  // A failed catalog image has a visible fallback; it never changes product/payment data.
  const artworkFailure = route => route.abort()
  await page.route('**/tft-royal-pengu.png',artworkFailure)
  await go('#/customer/product?game=tft&product=TFT-01')
  await page.getByText('Ảnh chưa sẵn sàng',{exact:true}).waitFor()
  assert.equal(await page.getByText('29.00 MyUSD',{exact:true}).count(),1)
  await overflow()
  await page.unroute('**/tft-royal-pengu.png',artworkFailure)
  assert.equal(signedMessages,0)
  // SIWE fixture: sign only on click, logout uses the backend endpoint.
  connected=true;auth=false
  await go('#/customer/account')
  await page.getByRole('button',{name:'Ký đăng nhập',exact:true}).click();await idle()
  await page.getByRole('button',{name:'Đăng xuất',exact:true}).waitFor()
  assert.equal(signedMessages,1)
  assert.equal(merchantReads,0)
  await page.getByRole('button',{name:'Đăng xuất',exact:true}).click();await idle()
  assert.equal(logouts,1)
  await page.getByRole('button',{name:'Ký đăng nhập',exact:true}).waitFor()
  // Real wallet/session API boundaries are replaced only inside this test browser.
  auth=true;connected=true;merchantReads=0
  await go('#/customer/live?invoice=1&chain='+manifest.chainId+'&gateway='+manifest.contracts.PaymentGateway.address)
  await page.getByRole('button',{name:'Cấp quyền 29.00 MyUSD',exact:true}).waitFor()
  await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent==='Cấp quyền 29.00 MyUSD'&&!b.disabled))
  assert.equal(merchantReads,0)
  await page.getByRole('button',{name:'Cấp quyền 29.00 MyUSD',exact:true}).click()
  await page.getByRole('dialog',{name:'Xác nhận cấp quyền MyUSD',exact:true}).waitFor()
  assert.equal(sends,0)
  await page.getByRole('button',{name:'Quay lại',exact:true}).click()
  const beforeRequests=requests
  await page.getByRole('button',{name:'Mở menu khách hàng',exact:true}).click()
  await page.getByRole('dialog').getByRole('link',{name:'Tài khoản của tôi',exact:true}).click()
  await page.getByRole('heading',{name:'Tài khoản của tôi',exact:true}).waitFor()
  assert.equal(await page.getByRole('button',{name:'Kết nối MetaMask',exact:true}).count(),0)
  await page.getByLabel('Hạn mức mới (MyUSD)',{exact:true}).fill('500,00')
  await page.getByRole('button',{name:'Đặt hạn mức MyUSD',exact:true}).click()
  const confirmAllowance=page.getByRole('dialog',{name:'Xác nhận hạn mức MyUSD',exact:true})
  await confirmAllowance.getByText('500.00 MyUSD',{exact:true}).waitFor()
  assert.equal(allowanceWrites,0)
  allowanceEditing=true
  await confirmAllowance.getByRole('button',{name:'Xác nhận trong MetaMask',exact:true}).click()
  await page.getByText('Giao dịch cấp quyền đã xác nhận',{exact:true}).waitFor()
  allowanceEditing=false
  await page.getByText('Giao dịch cấp quyền đã xác nhận',{exact:true}).waitFor()
  await page.getByText('500.00 MyUSD',{exact:true}).waitFor()
  assert.equal(allowanceWrites,1)
  await page.goBack();await idle()
  assert.equal(requests,beforeRequests)
  await page.getByRole('button',{name:'Thanh toán 29.00 MyUSD',exact:true}).waitFor()
  assert.equal(await page.getByRole('button',{name:'Cấp quyền 29.00 MyUSD',exact:true}).count(),0)
  assert.equal(allowanceWrites,1)
  // Editing the ID invalidates the quote and confirmation immediately.
  await page.getByLabel('Mã hóa đơn từ người bán',{exact:true}).fill('2')
  assert.equal(await page.getByRole('button',{name:'Cấp quyền 29.00 MyUSD',exact:true}).count(),0)
  await page.getByRole('button',{name:'Kiểm tra hóa đơn',exact:true}).click();await idle()
  assert.match(page.url(),/invoice=2/)
  // Paid/Withdrawn are historical observations, independent of allowance/Receipt availability.
  for(const [api,rpc] of [['paid',1n],['withdrawn',2n]]){
    apiState=api;rpcState=rpc
    await go('#/customer/checkout?invoice=1')
    await page.getByRole('heading',{name:'Biên nhận thanh toán',exact:true}).waitFor()
    assert.equal(await page.getByRole('button',{name:/Thanh toán .* MyUSD/}).count(),0)
    assert.equal(await page.getByText('Đã xong',{exact:true}).count(),4)
    await page.getByText('Test invoice item · Số lượng 1 · 29.00 MyUSD',{exact:true}).waitFor()
    const download=page.waitForEvent('download')
    await page.getByRole('button',{name:'Tải biên lai PDF',exact:true}).click()
    assert.equal((await download).suggestedFilename(),'receipt-1.pdf')
    await overflow()
  }
  apiState='paid';rpcState=1n
  await go('#/merchant/detail?invoice=1')
  assert.equal(await page.getByRole('button',{name:'Rút tiền',exact:true}).isDisabled(),true)
  invoiceMerchant=wallet
  await go('#/merchant/detail?invoice=1')
  await page.getByRole('button',{name:'Rút tiền',exact:true}).click()
  await page.getByRole('dialog',{name:'Xác nhận rút tiền',exact:true}).waitFor()
  assert.equal(sends,0)
  assert.equal(allowanceWrites,1)
  await page.getByRole('button',{name:'Hủy',exact:true}).click()
  invoiceMerchant=other
  apiState='unpaid';rpcState=0n
  await go('#/customer/checkout?invoice=1&chain=1')
  await page.getByRole('alert').waitFor()
  assert.equal(await page.getByRole('button',{name:/Thanh toán .* MyUSD/}).count(),0)
  nftCount=1n
  await go('#/customer/nft')
  await idle()
  await page.locator('details.loyalty-tokens > summary').click()
  await page.getByRole('heading',{name:'NFT #1',exact:true}).waitFor()
  nftCount=0n
  unresolved=[{attempt_id:'00000000-0000-4000-8000-000000000001',draft_id:null,invoice_id:'1',chain_id:manifest.chainId,
    gateway_address:manifest.contracts.PaymentGateway.address.toLowerCase(),wallet_address:wallet,operation:'pay',status:'Unknown',tx_hash:hash}]
  await go('#/customer/checkout?invoice=1')
  await page.getByRole('dialog',{name:'Đang xác minh giao dịch',exact:true}).waitFor({timeout:15000})
  assert.equal(await page.locator('.transaction-feedback').count(),0)
  assert.ok(recoveries>0);assert.equal(sends,0)
  await page.reload();await idle()
  await page.getByRole('dialog',{name:'Đang xác minh giao dịch',exact:true}).waitFor({timeout:15000})
  assert.equal(sends,0)
  const signaturesBeforeSwitch=signedMessages
  activeWallet=other
  await page.evaluate(()=>window.changeLiveWallet())
  await page.getByRole('heading',{name:'Bạn đã đổi tài khoản ví',exact:true}).waitFor()
  await page.locator('.wallet-change-notice').getByText(other,{exact:true}).waitFor()
  await page.getByRole('button',{name:'Đến tài khoản',exact:true}).click()
  await page.getByRole('heading',{name:'Tài khoản của tôi',exact:true}).waitFor()
  assert.equal(await page.getByRole('dialog').count(),0)
  await page.reload();await idle()
  assert.equal(await page.getByRole('dialog').count(),0)
  assert.equal(signedMessages,signaturesBeforeSwitch)
  assert.equal(await page.getByRole('button',{name:'Chọn lần thử',exact:true}).count(),0)
  assert.equal(await page.getByRole('button',{name:'Cấp quyền 29.00 MyUSD',exact:true}).count(),0)
  assert.equal(sends,0)
  assert.ok(documentReads>0);assert.equal(pdfDownloads,2)
  assert.deepEqual(errors,[])
  console.log('PASS: catalog selection/detail/empty GTA/Back/refresh, explicit SIWE/logout and document/PDF client wiring; 1440/390 layouts, role menus/focus/Back, draft persistence, no demo switches, auth guard, shared session, quote invalidation, historical Paid/Withdrawn, NFT, server recovery, refresh no-send, wallet clearing. Test doubles only; no SIWE/Sepolia E2E.')
} catch (error) {
  console.error(JSON.stringify({ pageErrors: errors, currentPage: page.url(), visible: (await page.locator('body').innerText()).slice(0, 2200) }))
  throw error
} finally {await browser.close()}
