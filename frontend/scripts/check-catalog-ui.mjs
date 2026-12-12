// Live read-only catalog check; failure/empty scenarios are intercepted in this browser only.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const base = process.env.CATALOG_UI_URL || 'http://127.0.0.1:5175/'
const output = new URL('../../docs/local/catalog-integration-20261211/', import.meta.url)
mkdirSync(output, { recursive: true })
const browser = await chromium.launch({ channel: 'msedge', headless: true })
const context = await browser.newContext()
const page = await context.newPage()
page.setDefaultTimeout(20000)
page.setDefaultNavigationTimeout(20000)
const errors = [], writes = [], checks = []
page.on('pageerror', error => errors.push(error.message))
page.on('request', request => {
  if (new URL(request.url()).pathname.startsWith('/api/') && request.method() !== 'GET') writes.push(request.method() + ' ' + new URL(request.url()).pathname)
})
const pass = label => { checks.push(label); console.log('PASS ' + label) }
const open = async hash => { await page.goto(base + hash) }
const overflow = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
async function noInvoicePrompt() {
  assert.equal(await page.getByText('Bạn đã có hóa đơn?', { exact: true }).count(), 0)
  assert.equal(await page.locator('main a[href="#/customer/checkout"]').count(), 0)
}
async function loading(game, width) {
  const panel = page.locator('.catalog-loading')
  await panel.getByRole('heading', { name: 'Đang tải tài khoản ' + game, exact: true }).waitFor()
  const image = panel.getByRole('img', { name: game === 'TFT' ? 'Sion tạo dáng' : 'Jason tại Vice City' })
  await image.evaluate(img => img.decode())
  await panel.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)))
  assert.equal(await panel.locator('i').count(), 3)
  await overflow()
  await page.screenshot({ path: fileURLToPath(new URL(`loading-${game.replace(' ', '')}-${width}.png`, output)), fullPage: true })
  await panel.waitFor({ state: 'hidden' })
}
async function api(path) {
  const response = await context.request.get(base + 'api/catalog/' + path)
  assert.equal(response.status(), 200)
  return response.json()
}
try {
  const [games, all, tft, gta] = await Promise.all([api('games'), api('products'), api('products?game=tft'), api('products?game=gta6')])
  assert.equal(games.items.length, 2)
  assert.equal(all.total, 18); assert.equal(tft.total, 12); assert.equal(gta.total, 6)
  pass('Live API: 2 games, 18 products, TFT 12 / GTA6 6')
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 960 })
    await open('#/customer/home')
    await page.getByRole('link', { name: 'Xem tài khoản TFT', exact: true }).waitFor()
    assert.equal(await page.locator('.game-card').count(), 2)
    await noInvoicePrompt()
    await page.getByRole('button', { name: 'Kết nối MetaMask', exact: true }).click()
    await page.getByRole('heading', { name: 'Chưa tìm thấy MetaMask', exact: true }).waitFor()
    const start = Date.now()
    await page.getByRole('link', { name: 'Xem tài khoản TFT', exact: true }).click()
    await loading('TFT', width)
    assert.ok(Date.now() - start >= 1500)
    assert.equal(await page.locator('.wallet-feedback').count(), 0)
    await noInvoicePrompt()
    await page.getByText('12 tài khoản', { exact: true }).waitFor()
    assert.equal(await page.locator('.catalog-product').count(), 12)
    await overflow()
    await page.getByRole('link', { name: 'Xem chi tiết', exact: true }).first().click()
    await page.getByRole('heading', { name: tft.items[0].name, exact: true }).waitFor()
    await page.getByText(tft.items[0].price_myusd + ' MyUSD', { exact: true }).waitFor()
    await page.getByText('Ảnh minh họa', { exact: true }).waitFor()
    await page.reload()
    await page.getByRole('heading', { name: tft.items[0].name, exact: true }).waitFor()
    await overflow()
    await page.screenshot({ path: fileURLToPath(new URL(`detail-${width}.png`, output)), fullPage: true })
    await page.getByRole('button', { name: 'Đặt mua tài khoản', exact: true }).waitFor()
    await open('#/customer/checkout')
    assert.equal(new URL(page.url()).hash, '#/customer/checkout')
    assert.equal(await page.getByLabel('Mã hóa đơn từ người bán', { exact: true }).inputValue(), '')
    await open('#/customer/catalog?game=gta6')
    await loading('GTA 6', width)
    await noInvoicePrompt()
    await page.getByText('6 tài khoản', { exact: true }).waitFor()
    assert.equal(await page.locator('.catalog-product').count(), 6)
    await page.evaluate(() => {
      for (const img of document.images) img.loading = 'eager'
    })
    await page.waitForFunction(() => [...document.querySelectorAll('.catalog-product img')].every(img => img.complete && img.naturalWidth > 0))
    assert.equal(await page.locator('.catalog-product img').evaluateAll(imgs => imgs.every(img => img.naturalWidth > 0)), true)
    await overflow()
    await page.screenshot({ path: fileURLToPath(new URL(`gta6-${width}.png`, output)), fullPage: true })
    await page.getByRole('link', { name: 'Tất cả', exact: true }).click()
    await page.getByText('18 tài khoản', { exact: true }).waitFor()
    assert.equal(await page.locator('.catalog-product').count(), 18)
    await overflow()
    pass(`Live home/list/detail/refresh/images/checkout isolation at ${width}px`)
  }
  await open('#/customer/product?game=gta6&product=TFT-DEMO-001')
  await page.getByRole('heading', { name: 'Không tìm thấy tài khoản game', exact: true }).waitFor()
  await open('#/customer/product?product=TFT-DEMO-001')
  await page.getByRole('heading', { name: 'Không tìm thấy tài khoản game', exact: true }).waitFor()
  pass('Cross-game and ambiguous product links are not found')

  const fail = route => route.fulfill({ status: 503, contentType: 'application/json', body: '{"detail":"unavailable"}' })
  await page.route('**/api/catalog/products?*', fail)
  await open('#/customer/catalog')
  await page.getByRole('heading', { name: 'Chưa tải được danh mục', exact: true }).waitFor()
  assert.equal(await page.locator('.catalog-product').count(), 0)
  await page.unroute('**/api/catalog/products?*', fail)
  await page.getByRole('button', { name: 'Thử tải lại', exact: true }).click()
  await page.getByText('18 tài khoản', { exact: true }).waitFor()
  pass('Browser-only simulated 503: explicit error, no mock fallback, retry restores live data')

  const empty = route => route.fulfill({ status: 200, contentType: 'application/json', body: '{"items":[],"total":0,"limit":24,"offset":0}' })
  await page.route('**/api/catalog/products?*', empty)
  await open('#/customer/catalog?game=gta6')
  await page.getByRole('heading', { name: 'Chưa có tài khoản GTA 6', exact: true }).waitFor()
  assert.equal(await page.locator('.catalog-product').count(), 0)
  await page.unroute('**/api/catalog/products?*', empty)
  pass('Browser-only empty catalog response has an explicit empty state')
  assert.deepEqual(errors, [])
  assert.deepEqual(writes, [])
  writeFileSync(new URL('browser-result.json', output), JSON.stringify({ checks, errors, writes, liveCounts: { games: 2, tft: 12, gta6: 6 } }, null, 2))
} finally { await browser.close() }
