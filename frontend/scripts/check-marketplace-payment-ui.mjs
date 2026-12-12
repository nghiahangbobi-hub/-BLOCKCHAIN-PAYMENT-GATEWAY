// Opt-in browser integration on a DISPOSABLE Hardhat + API + PostgreSQL stack.
// Does not read .env, bypass SIWE, use MetaMask or sign on Sepolia.
import assert from 'node:assert/strict'
import { writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { JsonRpcProvider, Contract } from 'ethers'

assert.equal(process.env.MARKETPLACE_TEST_ISOLATED, '1', 'Explicit disposable-stack opt-in required')
assert(process.env.PLAYWRIGHT_MODULE, 'Set PLAYWRIGHT_MODULE to an installed Playwright module URL')
const rpc = new URL(process.env.MARKETPLACE_RPC_URL)
assert.equal(rpc.hostname, '127.0.0.1')
assert.equal(rpc.protocol, 'http:')
assert(!rpc.username && !rpc.password)
const base = process.env.MARKETPLACE_UI_URL
assert(base && new URL(base).hostname === '127.0.0.1', 'Set a dedicated loopback MARKETPLACE_UI_URL')
const directory = new URL('../../docs/local/phase2-verification/', import.meta.url)
mkdirSync(directory, { recursive: true })
const provider = new JsonRpcProvider(rpc.href, 31337)
assert.equal((await provider.getNetwork()).chainId, 31337n)
assert.match(await provider.send('web3_clientVersion', []), /hardhat/i)
const accounts = await provider.send('eth_accounts', [])
assert(accounts.length >= 4, 'Disposable Hardhat accounts are required')
const merchant = accounts[3], customer = accounts[1]

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE)
const browser = await chromium.launch({ channel: 'msedge', headless: true })
const errors = [], checks = [], notes = [], screenshots = new URL('screenshots/', directory)
let sentTransactions = 0
mkdirSync(screenshots, { recursive: true })
async function actorPage(address, role) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1040 } })
  await context.exposeFunction('testWalletRpc', async ({ method, params = [] }) => {
    if (['eth_accounts', 'eth_requestAccounts'].includes(method)) return [address]
    if (method === 'personal_sign') return provider.send('eth_sign', [address, params[0]])
    if (method === 'eth_sendTransaction') {
      sentTransactions++
      assert.equal(params[0].from.toLowerCase(), address.toLowerCase())
      return provider.send(method, params)
    }
    return provider.send(method, params)
  })
  await context.addInitScript(() => {
    const listeners = new Map()
    window.ethereum = { request: args => window.testWalletRpc(args),
      on: (name, fn) => { if (!listeners.has(name)) listeners.set(name, new Set()); listeners.get(name).add(fn) },
      removeListener: (name, fn) => listeners.get(name)?.delete(fn),
    }
  })
  const page = await context.newPage()
  page.setDefaultTimeout(20000)
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', entry => {
    // Passive session restore and the deliberate fault-injection cases produce
    // expected browser network errors; React/runtime errors must still fail.
    const location = entry.location().url
    if (entry.type() === 'error' && location?.endsWith('/favicon.ico') && /404/.test(entry.text())) {
      notes.push('Pre-existing /favicon.ico 404; index has no favicon link. Outside Marketplace scope.')
    } else if (entry.type() === 'error' && location?.includes('/api/documents/') && /404|409/.test(entry.text())) {
      notes.push('Expected not-ready document response: ' + location)
    } else if (entry.type() === 'error' && !/401|net::ERR_FAILED|net::ERR_CONNECTION/.test(entry.text())) errors.push(`${entry.text()} (${location})`)
  })
  await page.goto(base + `#/${role}/${role === 'merchant' ? 'purchase-requests' : 'orders'}`)
  await page.getByRole('button', { name: 'Đăng nhập bằng ví', exact: true }).click()
  await page.getByRole('button', { name: 'Ký xác thực MetaMask' }).click()
  await page.getByRole('button', { name: 'Tải lại', exact: true }).waitFor()
  return { page, context }
}
const pass = label => { checks.push(label); console.log('PASS ' + label) }

const deployment = JSON.parse((await import('node:fs')).readFileSync(process.env.MARKETPLACE_TEST_MANIFEST, 'utf8'))
assert.equal(deployment.environment, 'local-simulation')
const gateway = new Contract(deployment.contracts.PaymentGateway.address, deployment.contracts.PaymentGateway.abi, provider)
const token = new Contract(deployment.contracts.MyUSD.address, deployment.contracts.MyUSD.abi, provider)
async function until(read, accept) {
  for (let count = 0; count < 100; count++) { const value = await read(); if (accept(value)) return value; await new Promise(resolve => setTimeout(resolve, 200)) }
  throw Error('Timed out waiting for verified backend state')
}
try {
  const c = await actorPage(customer, 'customer'), m = await actorPage(merchant, 'merchant')
  pass('Two real SIWE sessions on isolated Hardhat accounts')
  async function create(code) {
    await c.page.goto(base + '#/customer/product?game=tft&product=' + code)
    await c.page.getByRole('button', { name: 'Đặt mua tài khoản', exact: true }).click()
    await c.page.getByRole('dialog').getByRole('button', { name: 'Gửi yêu cầu', exact: true }).click()
    await c.page.getByRole('button', { name: 'Hủy yêu cầu mua', exact: true }).waitFor()
    const requestId = new URLSearchParams(new URL(c.page.url()).hash.split('?')[1]).get('id')
    await m.page.goto(base + '#/merchant/purchase-requests')
    await m.page.getByRole('button', { name: 'Tải lại', exact: true }).click()
    await m.page.locator('tr').filter({ hasText: requestId }).getByRole('link', { name: 'Xem chi tiết' }).click()
    await m.page.getByRole('button', { name: 'Duyệt và tạo hóa đơn' }).click()
    await m.page.getByRole('button', { name: 'Ký và tạo hóa đơn' }).waitFor()
    const orderId = new URLSearchParams(new URL(m.page.url()).hash.split('?')[1]).get('order')
    await m.page.getByRole('button', { name: 'Ký và tạo hóa đơn' }).click()
    await m.page.getByRole('link', { name: 'Mở hóa đơn đã xác minh' }).first().waitFor()
    const response = await c.page.request.get(base + 'api/orders/' + orderId)
    const order = await response.json()
    assert.equal(order.status, 'AWAITING_PAYMENT')
    return order
  }
  async function checkout(order) {
    await c.page.goto(base + '#/customer/orders/detail?id=' + order.order_id)
    await c.page.getByRole('link', { name: 'Tiến hành thanh toán' }).click()
    await c.page.getByRole('button', { name: 'Cho phép sử dụng MyUSD', exact: true }).waitFor()
    await until(() => c.page.getByRole('button', { name: 'Cho phép sử dụng MyUSD', exact: true }).isEnabled(), Boolean)
    await c.page.getByRole('button', { name: 'Cho phép sử dụng MyUSD', exact: true }).click()
    const before = sentTransactions
    await c.page.getByRole('dialog').getByRole('button', { name: 'Xác nhận trong MetaMask' }).click()
    await until(async () => token.allowance(customer, gateway.target), value => value > 0n)
    assert.equal((await gateway.getInvoice(order.invoice_id)).status, 0n)
    assert.equal(sentTransactions, before + 1)
    pass('Approve signs only allowance; invoice stays Unpaid until separate Pay confirmation')
  }
  const order = await create('TFT-PHASE1')
  await checkout(order)
  const pay = c.page.getByRole('button', { name: 'Thanh toán 29.00 MyUSD', exact: true })
  await until(() => pay.isEnabled(), Boolean)
  let loseReconcile = true
  await c.page.route('**/api/operations/attempts/*/reconcile', async route => {
    if (loseReconcile) { loseReconcile = false; await route.abort('connectionfailed') } else await route.continue()
  })
  await pay.click()
  await c.page.getByRole('dialog').getByRole('button', { name: 'Xác nhận trong MetaMask' }).click()
  await until(() => gateway.getInvoice(order.invoice_id), invoice => invoice.status === 1n)
  await until(async () => !loseReconcile, Boolean)
  const sentAfterPay = sentTransactions
  await c.page.getByRole('button', { name: 'Kiểm tra lại · không gửi giao dịch', exact: true }).waitFor()
  await c.page.reload()
  await c.page.getByRole('button', { name: 'Kiểm tra lại · không gửi giao dịch', exact: true }).waitFor()
  await c.page.getByRole('button', { name: 'Kiểm tra lại · không gửi giao dịch', exact: true }).click()
  await until(() => c.page.getByRole('button', { name: 'Kiểm tra lại · không gửi giao dịch', exact: true }).count(), value => value === 0)
  assert.equal(sentTransactions, sentAfterPay)
  pass('Lost pay reconciliation + reload recovers persisted attempt without signing twice')
  const paidOrder = await until(async () => (await c.page.request.get(base + 'api/orders/' + order.order_id)).json(), value => value.status === 'PAID')
  assert.equal(paidOrder.reservation_status, 'CONSUMED')
  assert.equal(paidOrder.historical_payment.paid_amount, '29.00')
  await c.page.getByRole('button', { name: 'Đọc lại trạng thái', exact: true }).click()
  await c.page.getByRole('heading', { name: 'Thanh toán thành công', exact: true }).waitFor()
  await until(() => c.page.locator('main').getAttribute('aria-busy'), value => value === 'false')
  await c.page.screenshot({ path: fileURLToPath(new URL('customer-payment-result-desktop.png', screenshots)), fullPage: true })
  pass('Listener proof drives PAID/CONSUMED; result uses verified historical amount')
  await c.page.route('**/api/documents/receipts/**', route => route.request().method() === 'PUT' ? route.abort('connectionfailed') : route.continue())
  await c.page.getByRole('button', { name: 'Thử tạo lại biên lai', exact: true }).click()
  await c.page.getByText('Dịch vụ biên lai chưa khả dụng', { exact: true }).waitFor()
  assert.equal((await gateway.getInvoice(order.invoice_id)).status, 1n)
  await m.page.getByRole('link', { name: 'Mở hóa đơn đã xác minh' }).first().click()
  await until(() => m.page.getByRole('button', { name: 'Rút tiền', exact: true }).isEnabled(), Boolean)
  await m.page.getByRole('button', { name: 'Rút tiền', exact: true }).click()
  await m.page.getByRole('dialog').getByRole('button', { name: 'Xác nhận rút', exact: true }).click()
  await until(() => gateway.getInvoice(order.invoice_id), invoice => invoice.status === 2n)
  await m.page.getByText('Toàn bộ khoản thực thu của hóa đơn đã được rút.', { exact: true }).waitFor()
  assert.equal(await token.balanceOf(merchant), 2900n)
  assert.equal(await m.page.getByRole('button', { name: 'Rút tiền', exact: true }).count(), 0)
  pass('Receipt failure does not block owner withdrawal; Withdrawn cannot withdraw again')
  await c.page.unroute('**/api/documents/receipts/**')
  await c.page.getByRole('button', { name: 'Thử tạo lại biên lai', exact: true }).click()
  await c.page.getByText('Biên lai đã sẵn sàng', { exact: true }).waitFor()
  const receiptPath = `api/documents/receipts/${order.gateway_address}/${order.invoice_id}`
  const receipt = await (await c.page.request.get(base + receiptPath)).json()
  const again = await (await c.page.request.put(base + receiptPath, { headers: { Origin: new URL(base).origin } })).json()
  assert.equal(receipt.receipt_id, again.receipt_id); assert.equal(receipt.cid, again.cid)
  const pdf = await c.page.request.get(base + receiptPath + '/pdf')
  assert.equal(pdf.status(), 200); assert.equal((await pdf.body()).subarray(0, 5).toString(), '%PDF-')
  pass('Real PDF/AES-GCM/IPFS retry returns one canonical receipt and authorized PDF')
  await m.page.goto(base + '#/merchant/dashboard')
  await m.page.getByText('0.00 MyUSD', { exact: true }).waitFor()
  pass('Dashboard settlement excludes Withdrawn and uses full app-created invoice list')
  await c.page.goto(base + '#/customer/account')
  await c.page.getByText('471.00 MyUSD', { exact: true }).waitFor()
  await m.page.goto(base + '#/merchant/account')
  await m.page.getByText('29.00 MyUSD', { exact: true }).waitFor()
  pass('Wallet balances/allowance read from chain and remain distinct from Gateway settlement')
  const rewardOrder = await create('TFT-NFT')
  await checkout(rewardOrder)
  const rewardPay = c.page.getByRole('button', { name: 'Thanh toán 120.00 MyUSD', exact: true })
  await until(() => rewardPay.isEnabled(), Boolean)
  await rewardPay.click()
  await c.page.getByRole('dialog').getByRole('button', { name: 'Xác nhận trong MetaMask' }).click()
  const nft = new Contract(deployment.contracts.MyUSDLoyaltyNFT.address, deployment.contracts.MyUSDLoyaltyNFT.abi, provider)
  await until(() => nft.balanceOf(customer), count => count === 1n)
  await c.page.goto(base + '#/customer/nft')
  await c.page.getByText('1 NFT', { exact: true }).waitFor()
  await c.page.getByText('Silver', { exact: true }).first().waitFor()
  assert.equal((await gateway.getInvoice(order.invoice_id)).paidAmount, 2900n)
  assert.equal((await gateway.getInvoice(order.invoice_id)).discountAmount, 0n)
  pass('Payment above 100 MyUSD awards one NFT; chain tier updates without recalculating old payment')
  await c.page.screenshot({ path: fileURLToPath(new URL('customer-vip-desktop.png', screenshots)), fullPage: true })
  await m.page.getByRole('link', { name: 'Mở hóa đơn đã xác minh' }).first().click()
  await until(() => m.page.getByRole('button', { name: 'Rút tiền', exact: true }).isEnabled(), Boolean)
  await m.page.getByRole('button', { name: 'Rút tiền', exact: true }).click()
  await m.page.getByRole('dialog').getByRole('button', { name: 'Xác nhận rút', exact: true }).click()
  await until(() => gateway.getInvoice(rewardOrder.invoice_id), invoice => invoice.status === 2n)
  // Local-only second payer: intentionally exercise the approved PAYMENT_REVIEW boundary.
  const reviewOrder = await create('TFT-REVIEW')
  const other = await provider.getSigner(accounts[2])
  const deployer = await provider.getSigner(accounts[0])
  await (await token.connect(deployer).transfer(accounts[2], 2900n)).wait()
  await (await token.connect(other).approve(gateway.target, 2900n)).wait()
  await (await gateway.connect(other).payInvoice(reviewOrder.invoice_id, 2900n)).wait()
  const reviewed = await until(async () => (await c.page.request.get(base + 'api/orders/' + reviewOrder.order_id)).json(), value => value.status === 'PAYMENT_REVIEW')
  assert.equal(reviewed.reservation_status, 'ACTIVE'); assert.equal(reviewed.actual_payer.toLowerCase(), accounts[2].toLowerCase())
  await c.page.goto(base + '#/customer/orders/detail?id=' + reviewOrder.order_id)
  await c.page.getByRole('heading', { name: 'Cần kiểm tra thanh toán', exact: true }).waitFor()
  assert.equal(await c.page.getByRole('link', { name: 'Tiến hành thanh toán', exact: true }).count(), 0)
  const forbidden = await c.page.request.get(base + `api/documents/receipts/${reviewOrder.gateway_address}/${reviewOrder.invoice_id}`)
  assert.equal(forbidden.status(), 403)
  pass('Unexpected payer keeps chain Paid + reservation ACTIVE; Customer cannot pay again or read actual payer receipt')
  await c.page.setViewportSize({ width: 390, height: 844 })
  await c.page.screenshot({ path: fileURLToPath(new URL('customer-review-mobile.png', screenshots)), fullPage: true })
  assert.equal(await c.page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  await m.page.goto(base + '#/merchant/dashboard')
  await m.page.getByText('29.00 MyUSD', { exact: true }).first().waitFor()
  await m.page.setViewportSize({ width: 390, height: 844 })
  await m.page.screenshot({ path: fileURLToPath(new URL('merchant-dashboard-mobile.png', screenshots)), fullPage: true })
  assert.equal(await m.page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  pass('Customer Payment Review and Merchant Dashboard fit mobile without horizontal overflow')
  await c.page.setViewportSize({ width: 1440, height: 1040 })
  await m.page.setViewportSize({ width: 1440, height: 1040 })
  const quoteOrder = await create('TFT-CHECKOUT')
  await c.page.goto(base + '#/customer/orders/detail?id=' + quoteOrder.order_id)
  await c.page.getByRole('link', { name: 'Tiến hành thanh toán' }).click()
  await c.page.getByText('26.10 MyUSD', { exact: true }).waitFor()
  await until(() => c.page.getByRole('button', { name: 'Cho phép sử dụng MyUSD', exact: true }).isEnabled(), Boolean)
  assert.equal(await c.page.getByRole('button', { name: 'Thanh toán 26.10 MyUSD', exact: true }).count(), 0)
  await c.page.screenshot({ path: fileURLToPath(new URL('customer-checkout-desktop.png', screenshots)), fullPage: true })
  await c.page.setViewportSize({ width: 390, height: 844 })
  await c.page.screenshot({ path: fileURLToPath(new URL('customer-checkout-mobile.png', screenshots)), fullPage: true })
  assert.equal(await c.page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  pass('New checkout reads the chain Silver quote and still requires allowance; no automatic Pay')
  assert.deepEqual(errors, [])
  writeFileSync(new URL('result.json', directory), JSON.stringify({ checks, errors, notes, scope: 'Real isolated Hardhat/SIWE/API/listener/PostgreSQL/PDF/AES-GCM/IPFS; no MetaMask extension/Sepolia.' }, null, 2))
} catch (error) {
  writeFileSync(new URL('failure.json', directory), JSON.stringify({ error: error.message, checks,
    pages: await Promise.all(browser.contexts().map(async context => { const page = context.pages()[0]; return { url: page?.url(), text: page ? await page.locator('body').innerText() : '' } })) }, null, 2))
  throw error
} finally { await browser.close(); provider.destroy() }
