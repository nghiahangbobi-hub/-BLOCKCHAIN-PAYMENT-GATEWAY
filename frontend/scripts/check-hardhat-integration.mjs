// Real local-chain/API integration. Uses generated disposable test wallets, never MetaMask/user keys.
import assert from 'node:assert/strict'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { JsonRpcProvider, Wallet, Contract, getBytes } from 'ethers'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const runtime = new URL('../../docs/local/gamevault-hardhat/', import.meta.url)
const manifest = JSON.parse(readFileSync(new URL('deployment.json', runtime)))
const base = 'http://127.0.0.1:5175/'
const provider = new JsonRpcProvider('http://127.0.0.1:8545', 31337)
assert.equal(manifest.environment, 'local-simulation')
assert.equal(manifest.chainId, 31337)
assert.equal((await provider.getNetwork()).chainId, 31337n)
assert.match(await provider.send('web3_clientVersion', []), /hardhat/i)
const privateEnv = Object.fromEntries(readFileSync(new URL('.env.wallets', runtime), 'utf8').trim().split(/\r?\n/).map(line => {
  const position = line.indexOf('='); return [line.slice(0, position), line.slice(position + 1)]
}))
const merchant = new Wallet(privateEnv.MERCHANT_PRIVATE_KEY, provider)
const customer = new Wallet(privateEnv.CUSTOMER_PRIVATE_KEY, provider)
assert.equal(merchant.address, manifest.merchantWallet)
assert.equal(customer.address, manifest.demoWallets[0])
const gateway = new Contract(manifest.contracts.PaymentGateway.address, manifest.contracts.PaymentGateway.abi, provider)
const browser = await chromium.launch({ channel: 'msedge', headless: true })
const errors = [], checks = [], screenshots = new URL('browser/', runtime)
mkdirSync(screenshots, { recursive: true })
let stage = 'initializing'
function passed(name) { checks.push(name); console.log(`PASS ${name}`) }
const invoiceHash = (role, id) => `#/${role}/${role === 'merchant' ? 'detail' : 'checkout'}?${new URLSearchParams({
  invoice: id, chain: '31337', gateway: gateway.target,
})}`
async function idle(page) {
  await page.waitForFunction(() => document.querySelector('main')?.getAttribute('aria-busy') === 'false')
}
async function open(page, hash) {
  if (page.url() === base + hash) await page.reload()
  else await page.goto(base + hash)
  await idle(page)
}
async function actor(wallet) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await context.newPage()
  const state = { sends: 0, signatures: 0, rejectNext: false, offline: false }
  page.on('pageerror', error => errors.push(error.message))
  await page.exposeFunction('hardhatWalletRequest', async ({ method, params = [] }) => {
    try {
      if (state.offline && !['eth_accounts', 'eth_requestAccounts'].includes(method)) throw Error('Local RPC unavailable')
      if (['eth_accounts', 'eth_requestAccounts'].includes(method)) return { result: [wallet.address] }
      if (method === 'personal_sign') {
        assert.equal(params[1].toLowerCase(), wallet.address.toLowerCase())
        state.signatures++
        return { result: await wallet.signMessage(getBytes(params[0])) }
      }
      if (method === 'eth_sendTransaction') {
        if (state.rejectNext) { state.rejectNext = false; return { error: { code: 4001, message: 'Test wallet rejected signing' } } }
        const tx = { ...params[0] }
        assert.equal(tx.from.toLowerCase(), wallet.address.toLowerCase())
        assert.ok([gateway.target, manifest.contracts.MyUSD.address].some(address => address.toLowerCase() === tx.to.toLowerCase()))
        if (tx.chainId) assert.equal(BigInt(tx.chainId), 31337n)
        delete tx.from
        if (tx.gas) { tx.gasLimit = tx.gas; delete tx.gas }
        tx.nonce = await provider.send('eth_getTransactionCount', [wallet.address, 'pending'])
        const sent = await wallet.sendTransaction(tx)
        state.sends++
        return { result: sent.hash }
      }
      return { result: await provider.send(method, params) }
    } catch { return { error: { code: -32603, message: 'Hardhat test wallet request failed' } } }
  })
  await page.addInitScript(() => {
    window.ethereum = { request: async input => {
      const response = await window.hardhatWalletRequest(input)
      if (response.error) throw Object.assign(Error(response.error.message), { code: response.error.code })
      return response.result
    }, on() {}, removeListener() {} }
  })
  await open(page, '#/customer/account')
  await page.getByRole('button', { name: 'Ký đăng nhập', exact: true }).click()
  await page.getByRole('button', { name: 'Đăng xuất', exact: true }).waitFor()
  await idle(page)
  assert.equal(state.signatures, 1)
  return { context, page, state }
}
async function createInvoice(seller, order) {
  await open(seller.page, '#/merchant/create')
  await seller.page.getByLabel('Order ID', { exact: true }).fill(order)
  await seller.page.getByLabel('Mặt hàng', { exact: true }).fill('Acc TFT Cánh cụt hoàng gia')
  await seller.page.getByLabel('Đơn giá MyUSD', { exact: true }).fill('29.00')
  await seller.page.getByRole('button', { name: 'Kiểm tra hóa đơn', exact: true }).click()
  await seller.page.getByRole('button', { name: 'Ký tạo hóa đơn', exact: true }).click()
}
try {
  stage = 'public invoice without wallet'
  const publicContext = await browser.newContext()
  const publicPage = await publicContext.newPage()
  await open(publicPage, invoiceHash('customer', '2'))
  await publicPage.getByText('LOCAL-CHECKOUT-001', { exact: true }).waitFor()
  assert.ok(await publicPage.getByRole('button', { name: 'Kết nối MetaMask', exact: true }).count())
  assert.equal((await publicContext.request.get(base + 'api/operations/session')).status(), 401)
  passed('Public invoice is readable; private session remains protected')

  stage = 'SIWE merchant/customer'
  const seller = await actor(merchant), buyer = await actor(customer)
  passed('Merchant and Customer authenticate with real SIWE signatures and separate cookies')

  stage = 'SIWE replay and document ownership'
  const replayContext = await browser.newContext()
  const headers = { Origin: new URL(base).origin }
  const challengeResponse = await replayContext.request.post(base + 'api/auth/challenge', {
    headers, data: { wallet: merchant.address, chain_id: 31337 },
  })
  assert.equal(challengeResponse.status(), 200)
  const challenge = await challengeResponse.json()
  const proof = { nonce: challenge.nonce, signature: await merchant.signMessage(challenge.message) }
  assert.equal((await replayContext.request.post(base + 'api/auth/verify', { headers, data: proof })).status(), 200)
  assert.equal((await replayContext.request.post(base + 'api/auth/verify', { headers, data: proof })).ok(), false)
  const privateProfile = base + `api/documents/merchant-profiles/${merchant.address}`
  assert.equal((await buyer.context.request.get(privateProfile)).status(), 403)
  assert.ok([401, 403].includes((await buyer.context.request.get(privateProfile, {
    headers: { 'X-BPG-Wallet': merchant.address },
  })).status()))
  const publicProfile = await (await publicContext.request.get(privateProfile + '/public')).json()
  assert.equal(publicProfile.store_name, 'GameVault Local Demo')
  assert.equal(publicProfile.identification, undefined)
  assert.equal(publicProfile.refund_policy, undefined)
  await replayContext.close()
  passed('SIWE nonce cannot replay; foreign/forged wallet cannot read Merchant private profile')

  stage = 'merchant create'
  const order = `UI-LOCAL-${Date.now()}`
  await createInvoice(seller, order)
  await seller.page.waitForURL(/merchant\/detail\?invoice=/)
  await idle(seller.page)
  const id = new URLSearchParams(seller.page.url().split('?')[1]).get('invoice')
  assert.ok(id)
  assert.equal((await gateway.getInvoice(id)).status, 0n)
  await seller.page.getByText('Đã lưu hóa đơn JSON.', { exact: true }).waitFor()
  await seller.page.screenshot({ path: fileURLToPath(new URL('merchant-created.png', screenshots)), fullPage: true })
  assert.equal(seller.state.sends, 1)
  passed('Merchant UI creates invoice on chain, indexes it and uploads invoice JSON')

  stage = 'customer approve and pay'
  await open(buyer.page, invoiceHash('customer', id))
  await buyer.page.getByRole('button', { name: 'Cho phép sử dụng MyUSD', exact: true }).click()
  await buyer.page.getByRole('button', { name: 'Xác nhận trong MetaMask', exact: true }).click()
  await idle(buyer.page)
  assert.equal((await gateway.getInvoice(id)).status, 0n)
  assert.equal(buyer.state.sends, 1)
  await buyer.page.getByRole('button', { name: 'Thanh toán 29.00 MyUSD', exact: true }).click()
  await buyer.page.getByRole('button', { name: 'Xác nhận trong MetaMask', exact: true }).click()
  await buyer.page.getByRole('heading', { name: 'Biên nhận thanh toán', exact: true }).waitFor()
  await idle(buyer.page)
  assert.equal((await gateway.getInvoice(id)).status, 1n)
  assert.equal(buyer.state.sends, 2)
  passed('Approve and Pay are separate real transactions; Paid matches Gateway evidence')

  stage = 'receipt/history and resource ownership'
  const receiptPath = `api/documents/receipts/${gateway.target}/${id}/pdf`
  let pdf
  for (let attempt = 0; attempt < 30; attempt++) {
    pdf = await buyer.context.request.get(base + receiptPath)
    if (pdf.status() === 200) break
    await new Promise(resolve => setTimeout(resolve, 500))
  }
  assert.equal(pdf.status(), 200)
  assert.ok((await pdf.body()).subarray(0, 5).equals(Buffer.from('%PDF-')))
  assert.equal((await publicContext.request.get(base + receiptPath)).status(), 401)
  await buyer.page.getByRole('button', { name: 'Xem biên lai PDF', exact: true }).click()
  await buyer.page.getByRole('dialog', { name: `Biên lai hóa đơn #${id}`, exact: true }).waitFor()
  await buyer.page.getByRole('button', { name: 'Đóng PDF', exact: true }).click()
  const download = buyer.page.waitForEvent('download')
  await buyer.page.getByRole('button', { name: 'Tải biên lai PDF', exact: true }).click()
  assert.equal((await download).suggestedFilename(), `receipt-${id}.pdf`)
  await buyer.page.getByText('Acc TFT Cánh cụt hoàng gia · Số lượng 1 · 29.00 MyUSD', { exact: true }).waitFor()
  assert.equal(await buyer.page.getByText('Ví hiện tại không có quyền xem tài liệu này.', { exact: true }).count(), 0)
  await buyer.page.screenshot({ path: fileURLToPath(new URL('customer-paid-desktop.png', screenshots)), fullPage: true })
  await open(buyer.page, '#/customer/history')
  await buyer.page.getByRole('heading', { name: `Hóa đơn #${id}`, exact: true }).waitFor()
  passed('History, authenticated PDF preview/download and anonymous denial use the real document API')

  stage = 'withdraw ownership and refresh'
  await open(buyer.page, invoiceHash('merchant', id))
  assert.equal(await buyer.page.getByRole('button', { name: 'Rút tiền', exact: true }).isDisabled(), true)
  await open(seller.page, invoiceHash('merchant', id))
  await seller.page.getByRole('button', { name: 'Rút tiền', exact: true }).click()
  await seller.page.getByRole('button', { name: 'Xác nhận trong MetaMask', exact: true }).click()
  await idle(seller.page)
  assert.equal((await gateway.getInvoice(id)).status, 2n)
  const sentBeforeRefresh = seller.state.sends
  await seller.page.reload(); await idle(seller.page)
  assert.equal(seller.state.sends, sentBeforeRefresh)
  await seller.page.getByText('Đã rút tiền', { exact: true }).first().waitFor()
  passed('Only owner can withdraw; refresh preserves Withdrawn without signing or re-sending')

  stage = 'rejected create and recovery'
  seller.state.rejectNext = true
  const rejectedOrder = `UI-REJECT-${Date.now()}`
  await createInvoice(seller, rejectedOrder)
  await idle(seller.page)
  assert.equal(seller.state.sends, sentBeforeRefresh)
  await seller.page.getByRole('button', { name: 'Hủy lần tạo hóa đơn', exact: true }).click()
  await idle(seller.page)
  assert.equal(await seller.page.getByLabel('Order ID', { exact: true }).inputValue(), rejectedOrder)
  assert.equal(seller.state.sends, sentBeforeRefresh)
  await seller.page.getByRole('button', { name: 'Kiểm tra hóa đơn', exact: true }).click()
  await seller.page.getByRole('button', { name: 'Ký tạo hóa đơn', exact: true }).click()
  await seller.page.waitForURL(/merchant\/detail\?invoice=/)
  await idle(seller.page)
  assert.equal(seller.state.sends, sentBeforeRefresh + 1)
  await open(seller.page, '#/merchant/create')
  assert.equal(await seller.page.getByLabel('Order ID', { exact: true }).inputValue(), '')
  assert.equal(await seller.page.getByLabel('Order ID', { exact: true }).isEnabled(), true)
  assert.equal(seller.state.sends, sentBeforeRefresh + 1)
  passed('Rejected create cancels only after backend checks; explicit retry reuses the immutable draft')

  stage = 'RPC interruption does not sign'
  const customerSends = buyer.state.sends
  buyer.state.offline = true
  await open(buyer.page, invoiceHash('customer', '2'))
  await buyer.page.getByRole('alert').first().waitFor()
  assert.equal(buyer.state.sends, customerSends)
  assert.equal(await buyer.page.getByRole('button', { name: /Thanh toán .* MyUSD/ }).isDisabled(), true)
  buyer.state.offline = false
  await buyer.page.reload(); await idle(buyer.page)
  assert.equal(buyer.state.sends, customerSends)
  passed('Wallet RPC interruption blocks payment; recovery reload only reads')

  stage = 'responsive navigation and logout'
  for (const [name, actor] of [['merchant', seller], ['customer', buyer]]) {
    await actor.page.setViewportSize({ width: 390, height: 844 })
    await open(actor.page, name === 'merchant' ? '#/merchant/invoices' : '#/customer/history')
    if (name === 'customer') await actor.page.getByRole('heading', { name: `Hóa đơn #${id}`, exact: true }).waitFor()
    assert.equal(await actor.page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
    await actor.page.screenshot({ path: fileURLToPath(new URL(`${name}-mobile-page.png`, screenshots)), fullPage: true })
    await actor.page.getByRole('button', { name: `Mở menu ${name === 'merchant' ? 'người bán' : 'khách hàng'}`, exact: true }).click()
    await actor.page.getByRole('dialog').waitFor()
    await actor.page.screenshot({ path: fileURLToPath(new URL(`${name}-mobile.png`, screenshots)), fullPage: true })
    await actor.page.keyboard.press('Escape')
  }
  await open(buyer.page, '#/customer/account')
  await buyer.page.getByRole('button', { name: 'Đăng xuất', exact: true }).click(); await idle(buyer.page)
  assert.equal((await buyer.context.request.get(base + receiptPath)).status(), 401)
  passed('390px role navigation has no overflow; logout revokes private PDF access')
  assert.deepEqual(errors, [])
  writeFileSync(new URL('browser-result.json', runtime), JSON.stringify({ environment: 'Hardhat Local', chainId: 31337,
    checkedAt: new Date().toISOString(), invoiceId: id, checks, pageErrors: errors,
    merchantTransactions: seller.state.sends, customerTransactions: buyer.state.sends,
    limitation: 'Generated local test wallet; does not verify MetaMask extension or Sepolia acceptance.' }, null, 2))
} catch (error) {
  const pages = []
  for (const context of browser.contexts()) for (const page of context.pages()) {
    pages.push({ url: page.url(), text: await page.locator('body').innerText().catch(() => '') })
  }
  writeFileSync(new URL('browser-result.json', runtime), JSON.stringify({ failedStage: stage, checks, pageErrors: errors,
    failure: String(error.message).replace(/0x[0-9a-fA-F]{64}/g, '[redacted]'), pages }, null, 2))
  throw Error(`Hardhat browser integration failed at: ${stage}. See private local artifacts; no credentials logged.`)
} finally { await browser.close() }
