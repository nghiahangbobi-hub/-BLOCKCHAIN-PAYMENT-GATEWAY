// Opt-in browser integration on a DISPOSABLE Hardhat + API + PostgreSQL stack.
// Does not read .env, bypass SIWE, use MetaMask or sign on Sepolia.
import assert from 'node:assert/strict'
import { writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { JsonRpcProvider } from 'ethers'

assert.equal(process.env.MARKETPLACE_TEST_ISOLATED, '1', 'Explicit disposable-stack opt-in required')
assert(process.env.PLAYWRIGHT_MODULE, 'Set PLAYWRIGHT_MODULE to an installed Playwright module URL')
const rpc = new URL(process.env.MARKETPLACE_RPC_URL)
assert.equal(rpc.hostname, '127.0.0.1')
assert.equal(rpc.protocol, 'http:')
assert(!rpc.username && !rpc.password)
const base = process.env.MARKETPLACE_UI_URL
assert(base && new URL(base).hostname === '127.0.0.1', 'Set a dedicated loopback MARKETPLACE_UI_URL')
const directory = new URL('../../docs/local/phase1-verification/', import.meta.url)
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
    } else if (entry.type() === 'error' && !/401|net::ERR_FAILED|net::ERR_CONNECTION/.test(entry.text())) errors.push(`${entry.text()} (${location})`)
  })
  await page.goto(base + `#/${role}/${role === 'merchant' ? 'purchase-requests' : 'orders'}`)
  await page.getByRole('button', { name: 'Đăng nhập bằng ví', exact: true }).click()
  await page.getByRole('button', { name: 'Ký xác thực MetaMask' }).click()
  await page.getByRole('button', { name: 'Tải lại', exact: true }).waitFor()
  return { page, context }
}
const pass = label => { checks.push(label); console.log('PASS ' + label) }
try {
  const c = await actorPage(customer, 'customer'), m = await actorPage(merchant, 'merchant')
  pass('Real SIWE authentication for two isolated Hardhat accounts')
  async function place() {
    await c.page.goto(base + '#/customer/product?game=tft&product=TFT-PHASE1')
    await c.page.getByRole('button', { name: 'Đặt mua tài khoản', exact: true }).click()
    await c.page.getByRole('dialog').getByRole('button', { name: 'Gửi yêu cầu', exact: true }).click()
    await c.page.getByRole('button', { name: 'Hủy yêu cầu mua', exact: true }).waitFor()
  }
  await place()
  await c.page.getByRole('button', { name: 'Hủy yêu cầu mua', exact: true }).click()
  await c.page.getByText('Đã hủy', { exact: true }).waitFor()
  assert.equal(await c.page.getByRole('link', { name: 'Tiến hành thanh toán' }).count(), 0)
  pass('Customer cancels only a PENDING request; no invoice/payment is created')
  await place()
  await m.page.getByRole('button', { name: 'Tải lại', exact: true }).click()
  await m.page.getByRole('button', { name: 'Chờ duyệt', exact: true }).click()
  await m.page.getByRole('link', { name: 'Xem chi tiết', exact: true }).click()
  await m.page.getByRole('button', { name: 'Từ chối', exact: true }).click()
  await m.page.getByText('Đã từ chối', { exact: true }).waitFor()
  await c.page.reload()
  await c.page.getByText('Đã từ chối', { exact: true }).waitFor()
  assert.equal(sentTransactions, 0)
  pass('Merchant rejects PENDING; Customer reads REJECTED without a chain transaction')
  await m.page.goto(base + '#/merchant/purchase-requests')
  await c.page.goto(base + '#/customer/product?game=tft&product=TFT-PHASE1')
  await c.page.getByRole('button', { name: 'Đặt mua tài khoản', exact: true }).click()
  let firstPost = true
  await c.page.route('**/api/purchase-requests', async route => {
    if (route.request().method() === 'POST' && firstPost) {
      firstPost = false
      await route.fetch() // Persist once, deliberately lose only this response.
      await route.abort('connectionfailed')
    } else await route.continue()
  })
  await c.page.getByRole('dialog').getByRole('button', { name: 'Gửi yêu cầu', exact: true }).click()
  await c.page.getByRole('dialog').getByRole('alert').waitFor()
  await c.page.getByRole('dialog').getByRole('button', { name: 'Gửi yêu cầu', exact: true }).click()
  await c.page.getByRole('button', { name: 'Hủy yêu cầu mua', exact: true }).waitFor()
  await c.page.unroute('**/api/purchase-requests')
  const mine = await (await c.page.request.get(base + 'api/purchase-requests/mine')).json()
  assert.equal(mine.items.filter(row => row.status === 'PENDING').length, 1)
  pass('Lost POST response + explicit retry reuses idempotency key and creates one request')
  const requestId = new URLSearchParams(new URL(c.page.url()).hash.split('?')[1]).get('id')
  pass('Catalog → explicit confirmation → persisted PENDING request')
  await m.page.getByRole('button', { name: 'Tải lại', exact: true }).click()
  await m.page.getByRole('button', { name: 'Chờ duyệt', exact: true }).click()
  await m.page.getByRole('link', { name: 'Xem chi tiết', exact: true }).click()
  await m.page.getByRole('button', { name: 'Duyệt và tạo hóa đơn', exact: true }).waitFor()
  await m.page.locator('main .marketplace-product img').waitFor()
  await m.page.screenshot({ path: fileURLToPath(new URL('merchant-request-desktop.png', screenshots)), fullPage: true })
  await m.page.getByRole('button', { name: 'Duyệt và tạo hóa đơn', exact: true }).click()
  await m.page.getByRole('button', { name: 'Ký và tạo hóa đơn', exact: true }).waitFor()
  const marketplaceOrderId = new URLSearchParams(new URL(m.page.url()).hash.split('?')[1]).get('order')
  assert.equal(await m.page.locator('input').count(), 0)
  assert.equal(sentTransactions, 0)
  pass('Merchant approval → reservation/order/immutable draft; no automatic signature')
  await m.page.getByRole('button', { name: 'Ký và tạo hóa đơn', exact: true }).click()
  await m.page.getByRole('link', { name: 'Mở hóa đơn đã xác minh', exact: true }).first().waitFor()
  pass('Explicit create transaction → real chain verification → Order AWAITING_PAYMENT')
  await c.page.reload()
  await c.page.getByRole('link', { name: 'Tiến hành thanh toán', exact: true }).waitFor()
  const payLink = await c.page.getByRole('link', { name: 'Tiến hành thanh toán', exact: true }).getAttribute('href')
  const paymentIdentity = new URLSearchParams(payLink.split('?')[1])
  assert.match(paymentIdentity.get('invoice'), /^[1-9]\d*$/)
  assert.equal(await c.page.getByRole('button', { name: 'Hủy yêu cầu mua', exact: true }).count(), 0)
  await c.page.screenshot({ path: fileURLToPath(new URL('customer-order-desktop.png', screenshots)), fullPage: true })
  pass('Customer refresh receives verified invoice automatically; approved request cannot cancel')
  await c.page.goto(base + '#/customer/orders')
  await c.page.getByRole('link', { name: 'Thanh toán', exact: true }).waitFor()
  await c.page.setViewportSize({ width: 390, height: 844 })
  await c.page.screenshot({ path: fileURLToPath(new URL('customer-orders-mobile.png', screenshots)), fullPage: true })
  assert.equal(await c.page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  await m.page.goto(base + '#/merchant/purchase-requests')
  await m.page.getByRole('link', { name: 'Xem chi tiết', exact: true }).first().waitFor()
  await m.page.setViewportSize({ width: 390, height: 844 })
  await m.page.screenshot({ path: fileURLToPath(new URL('merchant-requests-mobile.png', screenshots)), fullPage: true })
  assert.equal(await m.page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  pass('Customer/Merchant desktop and mobile render without horizontal overflow')
  const forbidden = await c.page.request.get(base + 'api/merchant/orders/' + marketplaceOrderId)
  assert.equal(forbidden.status(), 403)
  pass('Real authenticated Customer cannot read the Merchant-only order resource')
  assert.equal(sentTransactions, 1)
  await c.page.route('**/api/orders/mine', route => route.abort('connectionfailed'))
  await c.page.getByRole('button', { name: 'Tải lại', exact: true }).click()
  await c.page.getByRole('alert').waitFor()
  assert.equal(await c.page.getByRole('link', { name: 'Thanh toán', exact: true }).count(), 0)
  await c.page.unroute('**/api/orders/mine')
  await c.page.getByRole('button', { name: 'Tải lại trạng thái', exact: true }).click()
  await c.page.getByRole('link', { name: 'Thanh toán', exact: true }).waitFor()
  assert.equal(sentTransactions, 1)
  pass('Read failure hides stale payment actions; retry/refresh never resends a transaction')
  await c.page.evaluate(() => fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: '{}' }))
  await c.page.getByRole('button', { name: 'Tải lại', exact: true }).click()
  await c.page.getByRole('button', { name: 'Đăng nhập bằng ví', exact: true }).waitFor()
  assert.equal(await c.page.getByRole('link', { name: 'Thanh toán', exact: true }).count(), 0)
  pass('Revoked SIWE clears private order data and requires explicit authentication')
  await c.page.getByRole('button', { name: 'Mở menu khách hàng', exact: true }).click()
  await c.page.getByRole('dialog').getByRole('link', { name: 'Đơn hàng của tôi', exact: true }).waitFor()
  await c.page.keyboard.press('Escape')
  assert.equal(await c.page.getByRole('dialog').count(), 0)
  pass('Mobile menu exposes Orders and closes by keyboard without changing roles')
  assert.deepEqual(errors, [])
  writeFileSync(new URL('result.json', directory), JSON.stringify({ checks, errors, notes, requestId, scope: 'Isolated Hardhat + real SIWE/API/PostgreSQL. No MetaMask/Sepolia payment test.' }, null, 2))
  console.log('All scoped browser checks passed.')
} finally { await browser.close(); provider.destroy() }
