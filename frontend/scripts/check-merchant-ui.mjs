// Optional browser verification. Uses an existing Playwright installation;
// no browser download or project dependency installation is performed.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { scenarios, scenarioHash } from '../src/dev/merchant/scenarios.js'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const base = process.env.MERCHANT_BASE_URL || 'http://127.0.0.1:5173/dev.html'
const output = new URL('../visual-checks/', import.meta.url)
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ channel: 'msedge', headless: true })
const page = await browser.newPage()
const errors = []
const failedAssets = []
const unexpectedRequests = []
page.on('request', request => {
  if (new URL(request.url()).origin !== new URL(base).origin || request.method() !== 'GET') {
    unexpectedRequests.push(`${request.method()} ${request.url()}`)
  }
})
page.on('pageerror', error => errors.push(error.message))
page.on('response', response => { if (response.status() >= 400) failedAssets.push(`${response.status()} ${response.url()}`) })
const checks = []

async function open(id) {
  await page.goto(base + scenarioHash(id))
  await page.locator(`main[data-figma-node="${scenarios.find(s => s.id === id).node}"]`).waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => Promise.all([...document.images].map(image => image.decode())))
}

try {
  for (const width of [1440, 1024, 390, 320]) {
    await page.setViewportSize({ width, height: width > 700 ? 1160 : 844 })
    for (const scenario of scenarios) {
      await open(scenario.id)
      const metrics = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        images: [...document.images].map(img => ({ loaded: img.complete && img.naturalWidth > 0,
          width: img.getBoundingClientRect().width, height: img.getBoundingClientRect().height })),
        fontReady: document.fonts.check('16px Inter'),
      }))
      assert.equal(metrics.overflow, false, `${width}px ${scenario.id}: page overflow`)
      assert.equal(metrics.fontReady, true)
      for (const image of metrics.images) {
        assert.equal(image.loaded, true, `${scenario.id}: unloaded asset`)
        assert(image.width > 0 && image.height > 0)
      }
      checks.push(`${width}px/${scenario.id}`)
    }
  }

  await page.setViewportSize({ width: 1440, height: 1160 })
  await open('M01')
  await page.getByRole('button', { name: 'Tạo hóa đơn', exact: true }).click()
  await page.getByLabel('Order ID', { exact: true }).fill('ORDER-EDITED')
  await page.getByLabel('Đơn giá MyUSD').fill('29.001')
  await page.getByRole('button', { name: 'Kiểm tra hóa đơn', exact: true }).isDisabled().then(value => assert(value))
  await page.getByLabel('Đơn giá MyUSD').fill('29.00')
  await page.getByRole('button', { name: 'Kiểm tra hóa đơn', exact: true }).click()
  assert(await page.getByText('ORDER-EDITED', { exact: true }).isVisible())
  await page.getByRole('button', { name: 'Ký tạo hóa đơn', exact: true }).click()
  await page.getByRole('button', { name: 'Kiểm tra trạng thái', exact: true }).click()
  assert.match(await page.locator('main').innerText(), /Pending/)
  await page.getByRole('button', { name: 'Kiểm tra trạng thái', exact: true }).click()
  await page.getByText('ORDER-EDITED', { exact: true }).waitFor()
  await open('M02c')
  await page.reload()
  assert.match(await page.locator('main').innerText(), /Pending/)
  checks.push('create/review/snapshot/pending-refresh/read-result')

  await open('M03b')
  await page.getByRole('button', { name: 'Rút tiền', exact: true }).click()
  assert(await page.getByRole('dialog').isVisible())
  await page.keyboard.press('Escape')
  assert.equal(await page.getByRole('dialog').count(), 0)
  await page.getByRole('button', { name: 'Rút tiền', exact: true }).click()
  await page.getByRole('button', { name: 'Xác nhận rút tiền', exact: true }).click()
  assert.match(await page.locator('main').innerText(), /Đã thanh toán · Paid/)
  assert(await page.getByRole('button', { name: 'Rút tiền', exact: true }).isDisabled())
  await page.reload()
  assert.match(await page.locator('main').innerText(), /Giao dịch rút · Pending/)
  await page.getByRole('button', { name: 'Kiểm tra trạng thái', exact: true }).click()
  assert.match(await page.locator('main').innerText(), /Withdrawn/)
  checks.push('receipt-unavailable/withdraw/dialog-escape/pending-refresh/confirmed')

  await open('M05')
  await page.getByLabel('Thông tin nhận diện').fill('GameVault kiểm thử')
  await page.getByRole('button', { name: 'Kiểm tra hồ sơ', exact: true }).click()
  await page.getByRole('button', { name: 'Upload hồ sơ', exact: true }).click()
  await page.getByRole('button', { name: 'Kiểm tra trạng thái', exact: true }).click()
  await page.getByRole('button', { name: 'Xem hồ sơ', exact: true }).click()
  assert(await page.getByRole('heading', { name: 'GameVault kiểm thử' }).isVisible())
  checks.push('profile/review/upload-fixture/view')

  await open('D02')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Tải tài liệu', exact: true }).click()
  assert.match((await download).suggestedFilename(), /MOCK\.json$/)
  checks.push('mock-json-download')

  await open('M03')
  // Start a fresh Unpaid fixture: navigation now preserves shared Customer/Merchant state.
  await page.reload()
  await page.getByRole('button', { name: 'Xem thông tin giao dịch', exact: true }).click()
  assert.match(await page.locator('main').innerText(), /Chưa thanh toán · Unpaid/)
  await page.reload()
  assert.match(await page.locator('main').innerText(), /Chưa thanh toán · Unpaid/)
  checks.push('transaction-details-never-promote-unpaid')
  await open('M03')
  await page.getByRole('button', { name: 'Xem hóa đơn', exact: true }).click()
  await page.getByRole('button', { name: 'Quay lại', exact: true }).click()
  assert.match(await page.locator('main').innerText(), /Chưa thanh toán · Unpaid/)
  checks.push('document-roundtrip-keeps-invoice-status')

  for (const [id, width, filename] of [
    ['M01', 1440, 'desktop'], ['M02', 1440, 'create'], ['M03', 1440, 'detail'],
    ['M04', 1440, 'withdraw-dialog'], ['M01', 390, 'mobile'], ['M03', 390, 'mobile-detail'],
  ]) {
    await page.setViewportSize({ width, height: width > 700 ? 1160 : 844 })
    await open(id)
    await page.screenshot({ path: fileURLToPath(new URL(`${filename}.png`, output)), fullPage: true })
  }
  assert.deepEqual(errors, [], 'browser runtime errors')
  assert.deepEqual(failedAssets, [], 'asset HTTP errors')
  assert.deepEqual(unexpectedRequests, [], 'no API, external request or transaction submission')
  const report = { mockOnly: true, browser: 'headless Microsoft Edge',
    viewports: [1440, 1024, 390, 320], scenarioChecks: 132, interactionChecks: checks.slice(132),
    runtimeErrors: errors, failedAssets, unexpectedRequests, screenshots: ['desktop', 'create', 'detail', 'withdraw-dialog', 'mobile', 'mobile-detail'] }
  await writeFile(new URL('report.json', output), JSON.stringify(report, null, 2) + '\n')
  console.log(JSON.stringify(report, null, 2))
} finally {
  await browser.close()
}
