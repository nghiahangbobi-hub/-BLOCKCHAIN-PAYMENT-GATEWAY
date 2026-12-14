// Production store/pages with explicit in-browser API/wallet test doubles.
// This does not test real MetaMask, SIWE, a deployed contract or Sepolia.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { mkdirSync, writeFileSync } from 'node:fs'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const root = fileURLToPath(new URL('../', import.meta.url))
const output = resolve(root, '../docs/local/workflow-verification-20261214')
mkdirSync(output, { recursive: true })
const uuid = n => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const errors = [], checks = []
let server, browser, page
try {
  server = await createServer({ configFile: false, root, plugins: [react(), {
    name: 'workflow-fixture-only', configureServer(vite) {
      vite.middlewares.use('/__workflow.html', async (_req, res, next) => {
        try {
          res.setHeader('Content-Type', 'text/html')
          res.end(await vite.transformIndexHtml('/__workflow.html', '<!doctype html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="/scripts/fixtures/workflowUi.jsx"></script></body></html>'))
        } catch (error) { next(error) }
      })
    },
  }], resolve: { alias: { '#gamevault-manifest': resolve(root, '../contracts/ignition/deployments/payments-11155111-sepolia-v1.manifest.json') } },
    server: { host: '127.0.0.1', port: 15179, strictPort: true, proxy: {} }, logLevel: 'error' })
  await server.listen()
  browser = await chromium.launch({ channel: 'msedge', headless: true })
  page = await browser.newPage({ viewport: { width: 1440, height: 1040 } })
  page.setDefaultTimeout(15000)
  page.on('pageerror', error => errors.push(error.message))
  await page.route(url => url.origin !== 'http://127.0.0.1:15179' && /^https?:/.test(url.protocol), route => route.abort())
  await page.route('http://127.0.0.1:15179/api/**', async route => {
    const body = await page.evaluate(({ path, method }) => window.__workflowTest.api({ path, method }),
      { path: new URL(route.request().url()).pathname, method: route.request().method() })
    await route.fulfill({ status: body === null ? 404 : 200, contentType: 'application/json', body: JSON.stringify(body ?? { detail: 'fixture unavailable' }) })
  })
  const go = async (scenario, hash, game = 'tft') => {
    await page.goto(`http://127.0.0.1:15179/__workflow.html?scenario=${scenario}&game=${game}#${hash}`)
    await page.waitForFunction(() => window.__workflowTest && document.querySelector('#workspace')?.getAttribute('aria-busy') === 'false')
    await page.evaluate(() => localStorage.clear())
  }
  const counts = () => page.evaluate(() => window.__workflowTest.counts())
  for (const game of ['tft', 'gta6']) {
    await go('create', `/merchant/create?order=${uuid(2)}`, game)
    await page.getByRole('button', { name: 'Ký và tạo hóa đơn', exact: true }).click()
    await page.getByRole('dialog', { name: 'Đang xác minh giao dịch', exact: true }).waitFor()
    assert.equal(await page.getByRole('button', { name: 'Tải lại trạng thái', exact: true }).count(), 0)
    assert.equal(await page.locator('.transaction-feedback').count(), 0)
    await page.evaluate(() => window.__workflowTest.confirm())
    await page.getByRole('link', { name: 'Mở hóa đơn đã xác minh', exact: true }).waitFor()
    assert.equal(await page.getByRole('dialog').count(), 0)
    assert.equal(await page.getByRole('button', { name: 'Ký và tạo hóa đơn', exact: true }).count(), 0)
    assert.equal((await counts()).sends, 1)
    checks.push(`${game} create → automatic verification → mapped invoice, one signature`)
  }
  await go('create', `/merchant/create?order=${uuid(2)}`)
  await page.getByRole('button', { name: 'Ký và tạo hóa đơn', exact: true }).waitFor()
  await page.evaluate(() => window.__workflowTest.alreadyCreated())
  await page.getByRole('button', { name: 'Ký và tạo hóa đơn', exact: true }).click()
  await page.getByRole('link', { name: 'Mở hóa đơn đã xác minh', exact: true }).waitFor()
  assert.equal((await counts()).sends, 0)
  checks.push('Fresh order preflight replaces stale create form without signing/prepare-create conflict')
  for (const operation of ['approve', 'pay', 'withdraw']) {
    const role = operation === 'withdraw' ? 'merchant' : 'customer'
    const route = operation === 'withdraw' ? 'detail?invoice=7' : `checkout?invoice=7&order=${uuid(2)}`
    await go(operation, `/${role}/${route}`, 'gta6')
    await page.getByRole('button', { name: operation === 'approve' ? 'Cấp quyền 120.00 MyUSD' : operation === 'pay' ? 'Thanh toán 120.00 MyUSD' : 'Rút tiền', exact: true }).click()
    await page.getByRole('dialog').getByRole('button', { name: operation === 'withdraw' ? 'Xác nhận rút' : 'Xác nhận trong MetaMask', exact: true }).click()
    await page.getByRole('dialog', { name: 'Đang xác minh giao dịch', exact: true }).waitFor()
    if (role === 'customer') await page.getByRole('img', { name: 'Đang xử lý tài khoản GTA 6', exact: true }).waitFor()
    await page.evaluate(() => window.__workflowTest.confirm())
    if (operation === 'approve') await page.getByRole('button', { name: 'Thanh toán 120.00 MyUSD', exact: true }).waitFor()
    if (operation === 'pay') { await page.getByRole('heading', { name: 'Thanh toán thành công', exact: true }).waitFor(); await page.getByText('Đã nhận 1 NFT · #7', { exact: true }).waitFor() }
    if (operation === 'withdraw') await page.getByText('Toàn bộ khoản thực thu của hóa đơn đã được rút.', { exact: true }).waitFor()
    assert.equal(await page.getByRole('dialog').count(), 0)
    assert.equal((await counts()).sends, 1)
    await page.screenshot({ path: resolve(output, `${operation}-result.png`), fullPage: true })
    checks.push(`${operation}: automatic result/quote/balance refresh, one signature, no manual refresh`)
  }
  for (const [scenario, button] of [['request-approve', 'Duyệt và tạo hóa đơn'], ['reject', 'Từ chối'], ['cancel', 'Hủy yêu cầu mua']]) {
    const role = scenario === 'cancel' ? 'customer' : 'merchant'
    await go(scenario, `/${role}/purchase-requests/detail?id=${uuid(1)}`)
    await page.getByRole('button', { name: button, exact: true }).click()
    if (scenario === 'request-approve') await page.getByRole('button', { name: 'Ký và tạo hóa đơn', exact: true }).waitFor()
    else await page.getByText(scenario === 'reject' ? 'Đã từ chối' : 'Đã hủy', { exact: true }).waitFor()
    assert.equal((await counts()).writes, 1)
    assert.equal((await counts()).sends, 0)
    assert.equal(await page.getByRole('dialog').count(), 0)
    checks.push(`${scenario}: one API mutation and immediate updated screen, no chain write`)
  }
  await go('purchase', '/customer/product?game=tft&product=TEST-01')
  await page.getByRole('button', { name: 'Đặt mua tài khoản', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Gửi yêu cầu', exact: true }).click()
  await page.getByRole('heading', { name: 'Chi tiết yêu cầu mua', exact: true }).waitFor()
  assert.equal((await counts()).writes, 1)
  assert.equal((await counts()).sends, 0)
  assert.equal(await page.getByRole('dialog').count(), 0)
  checks.push('Customer purchase: one idempotent API request and immediate request detail without payment')
  assert.deepEqual(errors, [])
  writeFileSync(resolve(output, 'result.json'), JSON.stringify({ checks, errors, scope: 'Production FE store/pages with API/wallet doubles; no real SIWE/MetaMask/Sepolia/DB test' }, null, 2))
  console.log(JSON.stringify({ passed: checks.length, scope: 'FE runtime with test boundaries', output }))
} catch (error) {
  console.error(JSON.stringify({ checks, errors, url: page?.url(), body: await page?.locator('body').innerText() }))
  if (page) await page.screenshot({ path: resolve(output, 'failure.png'), fullPage: true })
  throw error
}
finally { await browser?.close(); await server?.close() }
