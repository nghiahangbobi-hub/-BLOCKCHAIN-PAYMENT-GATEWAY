import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { customerViews } from '../src/dev/customer/views.js'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const browser = await chromium.launch({ channel: 'msedge', headless: true })
const page = await browser.newPage()
const errors = []
const unexpectedRequests = []
page.on('request', request => {
  if (new URL(request.url()).origin !== 'http://127.0.0.1:5173' || request.method() !== 'GET') unexpectedRequests.push(`${request.method()} ${request.url()}`)
})
page.on('pageerror', error => errors.push(error.message))
page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`) })
const checks = []
const base = 'http://127.0.0.1:5173/dev.html'
const output = new URL('../visual-checks/customer/', import.meta.url)
await mkdir(output, { recursive: true })
try {
  for (const width of [1440, 1024, 390, 320]) {
    await page.setViewportSize({ width, height: 960 })
    for (const view of customerViews) {
      await page.goto(`${base}#/customer/${view}?demo=1`)
      await page.locator(`[data-customer-view="${view}"]`).waitFor()
      await page.evaluate(() => document.fonts.ready)
      await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())))
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${view} overflow at ${width}`)
      if (['home', 'catalog', 'product', 'checkout', 'pending', 'paid', 'withdrawn', 'unknown', 'insufficient', 'preparing', 'unavailable', 'forbidden', 'missing', 'expired'].includes(view) && [1440, 390].includes(width)) await page.screenshot({ path: fileURLToPath(new URL(`${view}-${width}.png`, output)), fullPage: true })
      checks.push({ view, width })
    }
  }
  async function inspectDialog(filename) {
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 960 })
      const dialog = page.getByRole('dialog')
      await dialog.waitFor()
      const geometry = await dialog.evaluate(element => ({ width: element.getBoundingClientRect().width, overflow: element.scrollWidth > element.clientWidth }))
      assert.equal(geometry.overflow, false, `${filename} dialog overflow at ${width}`)
      assert.equal(Math.round(geometry.width), Math.min(560, width - 32))
      await dialog.screenshot({ path: fileURLToPath(new URL(`${filename}-${width}.png`, output)) })
    }
  }
  await page.goto(`${base}#/customer/home?demo=1`)
  const gta = page.getByAltText('GTA 6 — xe thể thao tại Vice City lúc hoàng hôn')
  await gta.evaluate(img => img.decode())
  assert.equal(await gta.evaluate(img => img.naturalWidth > 0 && Math.round(img.getBoundingClientRect().height) === 160), true)
  await page.goto(`${base}#/customer/checkout?demo=1`)
  await page.getByRole('button', { name: 'Đăng nhập bằng ví', exact: true }).last().click()
  await inspectDialog('wallet-connect')
  await page.keyboard.press('Escape')
  assert.equal(await page.getByRole('dialog').count(), 0)
  await page.getByRole('button', { name: 'Đăng nhập bằng ví', exact: true }).last().click()
  await page.getByRole('button', { name: 'Kết nối MetaMask', exact: true }).click()
  await page.getByRole('button', { name: 'Ký thông điệp', exact: true }).click()
  await inspectDialog('wallet-sign')
  await page.getByRole('button', { name: 'Ký thông điệp đăng nhập', exact: true }).click()
  await page.getByRole('button', { name: 'Cho phép sử dụng MyUSD', exact: true }).click()
  await inspectDialog('wallet-approve')
  await page.getByRole('button', { name: 'Kiểm tra lại trạng thái', exact: true }).click()
  await page.getByRole('button', { name: 'Thanh toán 29.00 MyUSD', exact: true }).click()
  await inspectDialog('wallet-pay')
  await page.getByRole('button', { name: 'Quay lại Checkout', exact: true }).click()
  await page.getByRole('button', { name: 'Thanh toán 29.00 MyUSD', exact: true }).click()
  await page.getByRole('button', { name: 'Kiểm tra lại trạng thái', exact: true }).click()
  await page.evaluate(() => { window.location.hash = '#/customer/checkout?demo=1' })
  assert(await page.getByRole('button', { name: 'Đang chờ xác minh', exact: true }).isDisabled())
  await page.evaluate(() => { window.location.hash = '#/customer/pending?demo=1' })
  await page.getByRole('button', { name: 'Xác minh thành công (mẫu)', exact: true }).click()
  for (const [view, action] of [['preparing', 'Kiểm tra biên nhận'], ['unavailable', 'Thử tải lại'], ['missing', 'Kiểm tra lại']]) {
    await page.evaluate(next => { window.location.hash = `#/customer/${next}?demo=1` }, view)
    await page.getByRole('button', { name: action, exact: true }).click()
    await page.getByText('Hóa đơn: Paid · invoice-01-DEMO', { exact: true }).waitFor()
  }
  await page.evaluate(() => { window.location.hash = '#/customer/unknown?demo=1' })
  await page.getByRole('button', { name: 'Kiểm tra lại trạng thái', exact: true }).click()
  assert(await page.getByRole('button', { name: 'Đang khóa gửi lại', exact: true }).isDisabled())
  await page.getByRole('link', { name: 'Merchant (mẫu)', exact: true }).click()
  await page.getByRole('button', { name: 'Xem chi tiết', exact: true }).click()
  await page.getByRole('button', { name: 'Rút tiền', exact: true }).waitFor()
  await page.getByRole('button', { name: 'Rút tiền', exact: true }).click()
  await page.getByRole('button', { name: 'Xác nhận rút tiền', exact: true }).click()
  await page.getByRole('button', { name: 'Kiểm tra trạng thái', exact: true }).click()
  await page.getByRole('link', { name: 'Customer (mẫu)', exact: true }).click()
  await page.getByRole('button', { name: 'Hóa đơn đã thanh toán', exact: true }).click()
  await page.getByText('Đã rút tiền · Withdrawn').waitFor()
  await page.getByRole('button', { name: 'Xem hóa đơn', exact: true }).click()
  await page.getByRole('button', { name: 'Xem biên nhận', exact: true }).click()
  await page.getByText('BẢN XEM TRƯỚC MINH HỌA', { exact: true }).waitFor()
  assert.deepEqual(errors, [])
  assert.deepEqual(unexpectedRequests, [])
  await writeFile(new URL('report.json', output), JSON.stringify({ checks, dialogChecks: 12, flow: 'Customer login/approve/pay/verify → document retry preserves Paid → Merchant withdraw → Customer receipt', errors, unexpectedRequests }, null, 2))
  console.log(`${checks.length} responsive checks; 12 dialog checks; shared payment/withdraw/receipt flow passed`)
} finally { await browser.close() }
