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
      quoteInvoice:[2900n,0n,2900n,0n],allowance:[0n],balanceOf:[entry.name==='MyUSD'?1000000n:nftCount],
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
await page.route('**/api/**',async route=>{
  const request=route.request(), url=new URL(request.url()), path=url.pathname
  let body, status=200
  if(path==='/api/invoices')body={chain_id:manifest.chainId,gateway_address:manifest.contracts.PaymentGateway.address,
    invoice_id:url.searchParams.get('invoice_id'),merchant:other,amount_base_units:'2900',amount:'29.00',decimals:2,status:apiState,order_id:'test-order'}
  else if(!auth){status=401;body={detail:'auth required'}}
  else if(path.endsWith('/session'))body={wallet,chain_id:manifest.chainId}
  else if(path.endsWith('/invoices'))body=[]
  else if(path.endsWith('/attempts/unresolved'))body=unresolved
  else if(path.endsWith('/reconcile')){recoveries++;body={...unresolved[0],status:'Unknown'}}
  else if(path.endsWith('/hash'))body=unresolved[0]
  else {status=404;body={detail:'test endpoint unavailable'}}
  await route.fulfill({status,contentType:'application/json',body:JSON.stringify(body)})
})
try {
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
    await page.getByRole('button',{name:'Cho phép sử dụng MyUSD',exact:true}).waitFor()
    await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent==='Cho phép sử dụng MyUSD'&&!b.disabled))
    await page.getByRole('button',{name:'Cho phép sử dụng MyUSD',exact:true}).click()
    await page.getByRole('dialog').waitFor()
    await page.getByRole('button',{name:'Quay lại',exact:true}).click()
    assert.equal(sends,0)
    await page.getByLabel('Invoice ID từ Merchant').fill('2')
    assert.equal(await page.getByRole('button',{name:'Cho phép sử dụng MyUSD',exact:true}).isDisabled(),true)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    await page.goto(base+'#/customer/checkout?invoice=1&chain=31337')
    await page.getByRole('alert').waitFor()
    assert.equal(await page.getByRole('button',{name:/Thanh toán .* MyUSD/}).count(),0)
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
  assert.deepEqual(errors,[])
  console.log('PASS: desktop/mobile, auth barrier, explicit confirmation, stale invoice clearing, foreign identity, NFT enumeration, server recovery, reload no-send, wallet invalidation')
} finally {await browser.close()}
