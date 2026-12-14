// UI/component fixtures only. Does not test SIWE, blockchain, backend or MetaMask.
// All /api traffic is intercepted; no configured backend or wallet is contacted.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = fileURLToPath(new URL('../../docs/local/phase45-ui-verification-20261212/', import.meta.url))
const manifestPath = resolve(root, '../contracts/ignition/deployments/payments-11155111-sepolia-v1.manifest.json')
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const checks = [], errors = [], writes = []
const uuid = n => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const merchant = '0x' + '11'.repeat(20), customer = '0x' + '22'.repeat(20)
const order = { request_id: uuid(1), order_id: uuid(2), draft_id: uuid(3), product_id: uuid(4), customer_wallet: customer, merchant_wallet: merchant,
  expected_payer: customer, actual_payer: customer, price_snapshot: '120.00', status: 'PAID', invoice_id: '7', chain_id: manifest.chainId,
  gateway_address: manifest.contracts.PaymentGateway.address, verified_tx_hash: '0x' + 'ab'.repeat(32),
  product_snapshot: { name: 'Cánh cụt hoàng gia', code: 'TFT-01', game_code: 'tft', game_name: 'GameVault' } }
let server, browser
try {
  const harness = { name: 'phase45-review-only', configureServer(vite) {
    vite.middlewares.use('/__phase45-review.html', async (_req, res, next) => {
      try {
        const html = await vite.transformIndexHtml('/__phase45-review.html', '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Phase 4–5 UI fixture</title></head><body><div id="root"></div><script type="module" src="/scripts/fixtures/phase45Ui.jsx"></script></body></html>')
        res.setHeader('Content-Type', 'text/html'); res.end(html)
      } catch (error) { next(error) }
    })
  } }
  server = await createServer({ configFile: false, root, plugins: [react(), harness], resolve: { alias: { '#gamevault-manifest': manifestPath } },
    server: { host: '127.0.0.1', port: 15178, strictPort: true, proxy: {} }, logLevel: 'error' })
  await server.listen()
  browser = await chromium.launch({ channel: 'msedge', headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 1040 } })
  await context.route(/^https:\/\/(gateway\.pinata\.cloud|ipfs\.io)\/ipfs\//, route =>
    route.fulfill({ contentType: 'image/png', path: resolve(root, 'public/catalog/tft-royal-pengu.png') }))
  const page = await context.newPage()
  page.setDefaultTimeout(7000)
  let catalogRetry = false
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() !== 'error') return
    const expected = message.location().url.startsWith('http://127.0.0.1:15178/api/') &&
      /^Failed to load resource: the server responded with a status of (403|404|503) /.test(message.text())
    if (!expected) errors.push(`${message.text()} (${message.location().url})`)
  })
  page.on('response', response => { if (response.status() >= 400 && !new URL(response.url()).pathname.startsWith('/api/')) console.error('UI resource', response.status(), new URL(response.url()).pathname) })
  let chainPaid = false, orderProjected = false, receiptIssued = false, receiptRetries = 0
  let invoicePublished = false, storageRecovered = false
  const syncOrder = () => orderProjected ? order : { ...order, status: 'AWAITING_PAYMENT', actual_payer: null, verified_tx_hash: null }
  await context.route('**/api/**', async route => {
    const request = route.request(), path = new URL(request.url()).pathname
    if (!path.startsWith('/api/')) return route.continue()
    const scenario = new URL(request.frame().page().url()).searchParams.get('scenario')
    if (request.method() !== 'GET' && !(request.method() === 'PUT' && scenario === 'receipt-retry'
      && path === `/api/documents/receipts/${manifest.contracts.PaymentGateway.address}/7`)) writes.push({ method: request.method(), path })
    const reply = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })
    if (scenario === 'invoice-published' && path.startsWith('/api/documents/invoices/')) {
      if (!invoicePublished) return reply({}, 404)
      return reply({ chain_id: manifest.chainId, gateway_address: order.gateway_address, invoice_id: '7', cid: 'fixture-invoice',
        document: { order_id: order.order_id, total_myusd: '120.00', vnd_per_myusd: '25000.00',
          items: [{ name: 'Published invoice snapshot', quantity: '1', unit_price: '120.00' }] } })
    }
    if (scenario === 'receipt-recovered' && path.startsWith('/api/documents/receipts/')) {
      if (!storageRecovered) return reply({}, 503)
      return reply({ chain_id: manifest.chainId, gateway_address: order.gateway_address, invoice_id: '7',
        receipt_id: uuid(10), cid: 'fixture-receipt' })
    }
    if (scenario === 'order-sync') {
      if (path === '/api/purchase-requests/mine') return reply({ items: [] })
      if (path === '/api/orders/mine') return reply({ items: [syncOrder()] })
      if (path === '/api/merchant/orders/' + uuid(2)) return reply(syncOrder())
      if (path === '/api/invoices') return reply({ chain_id: manifest.chainId, gateway_address: manifest.contracts.PaymentGateway.address,
        invoice_id: '7', merchant, order_id: uuid(1), amount_base_units: '12000', amount: '120.00', decimals: 2,
        status: chainPaid ? 'paid' : 'unpaid' })
    }
    if (path === '/api/purchase-requests/' + uuid(1)) {
      if (scenario === 'denied') return reply({ detail: 'private' }, 403)
      if (scenario === 'missing') return reply({ detail: 'private' }, 404)
      return reply({ ...order, order_id: null, status: scenario.toUpperCase(), created_at: '2026-12-10T00:00:00Z' })
    }
    if (path.startsWith('/api/documents/receipts/')) {
      if (scenario === 'receipt-unavailable') return reply({}, 503)
      if (scenario === 'receipt-denied') return reply({}, 403)
      if (scenario === 'receipt-retry') {
        if (request.method() === 'PUT') { receiptIssued = true; receiptRetries++ }
        if (!receiptIssued) return reply({}, 404)
        if (path.endsWith('/pdf')) return route.fulfill({ status: 200, contentType: 'application/pdf', body: '%PDF-1.4\n% fixture\n%%EOF' })
        return reply({ chain_id: manifest.chainId, gateway_address: order.gateway_address, invoice_id: order.invoice_id,
          receipt_id: uuid(10), cid: 'fixture-receipt' })
      }
    }
    if (path === '/api/catalog/games') return reply({ items: [{ code: 'tft', name: 'TFT', description: null, cover_image_url: null }] })
    if (path === '/api/catalog/products') {
      if (!catalogRetry) { catalogRetry = true; return reply({}, 503) }
      return reply({ items: [], total: 0, limit: 24, offset: 0 })
    }
    if (path === '/api/orders/' + uuid(2) && ['approve', 'pay', 'insufficient', 'quote_changed', 'pending', 'failed', 'unknown', 'rejected'].includes(scenario)) {
      return reply({ ...order, status: 'AWAITING_PAYMENT', actual_payer: null, verified_tx_hash: null })
    }
    if (path === '/api/merchant/purchase-requests') {
      if (scenario === 'mapping-error') return reply({ detail: { error: { code: 'dependency_unavailable' } } }, 503)
      return reply({ items: [{ ...order, status: 'APPROVED' }] })
    }
    if (path === '/api/merchant/orders/' + uuid(2) || path === '/api/orders/' + uuid(2)) return reply(scenario === 'review' ? { ...order, status: 'PAYMENT_REVIEW', actual_payer: merchant } : order)
    if (path === '/api/catalog/games/tft/products/TFT-01') return reply({ product_id: uuid(4), code: 'TFT-01', name: 'Cánh cụt hoàng gia', game_code: 'tft', game_name: 'GameVault', description: null,
      is_demo: true, attributes: {}, price_myusd: '120.00', primary_image: { image_url: '/catalog/tft-royal-pengu.png', alt_text: 'Cánh cụt hoàng gia', caption: null } })
    if (path.startsWith('/api/catalog/')) return reply({ detail: 'not_found' }, 404)
    return reply({ detail: 'not_found' }, 404) // Documents remain explicitly unavailable in this fixture.
  })
  const base = 'http://127.0.0.1:15178/__phase45-review.html'
  const identity = new URLSearchParams({ invoice: '7', chain: String(manifest.chainId), gateway: manifest.contracts.PaymentGateway.address })
  const goto = async (path, scenario = 'standard') => { await page.goto(`${base}?scenario=${scenario}#${path}`); try { await page.locator('h1').waitFor({ timeout: 10000 }); await page.evaluate(() => { window.__reviewActions = [] }) } catch (error) { console.error((await page.content()).slice(0, 2000)); throw error } }
  const pass = name => checks.push(name)
  await goto('/customer/orders', 'order-sync')
  const merchantTab = await context.newPage()
  merchantTab.on('pageerror', error => errors.push(error.message))
  await merchantTab.goto(`${base}?scenario=order-sync#/merchant/orders`)
  await page.getByRole('link', { name: 'Thanh toán', exact: true }).waitFor()
  await merchantTab.locator('.marketplace-order-card').getByText('Chờ thanh toán', { exact: true }).waitFor()
  chainPaid = true
  for (const actor of [page, merchantTab]) {
    await actor.bringToFront()
    await actor.getByText('Đang đối soát thanh toán', { exact: true }).waitFor({ timeout: 16000 })
  }
  assert.equal(await page.getByRole('link', { name: 'Thanh toán', exact: true }).count(), 0)
  orderProjected = true
  for (const actor of [page, merchantTab]) {
    await actor.bringToFront()
    await actor.locator('.marketplace-order-card').getByText('Đã thanh toán', { exact: true }).waitFor({ timeout: 16000 })
  }
  assert.deepEqual(writes, [])
  await merchantTab.close()
  pass('Customer and Merchant read current order status without reloading or sending a transaction')
  mkdirSync(output, { recursive: true })
  for (const [scenario, label, value] of [['standard', 'Silver', 0], ['silver', 'Gold', 66], ['gold', 'Diamond', 80], ['diamond', 'Diamond', 100]]) {
    await goto('/customer/nft', scenario)
    await page.getByRole('progressbar', { name: scenario === 'diamond' ? 'Hạng Diamond' : `Tiến độ lên ${label}` }).waitFor()
    assert.equal(await page.locator('progress').getAttribute('value'), String(value))
    assert.equal(await page.locator('.vip-current').count(), 1)
    pass(`C10 ${scenario}: correct current tier and approved progress`)
  }
  await goto('/customer/nft', 'inconsistent'); await page.getByText('Chưa đối chiếu được tiến độ', { exact: true }).waitFor(); assert.equal(await page.locator('progress').count(), 0); pass('C10 inconsistent count/BPS never invents progress')
  for (const [scenario, text] of [['disconnected', 'Kết nối ví để xem NFT'], ['loading', 'Đang đọc NFT và hạng…'], ['nft-error', 'Chưa tải được NFT']]) {
    await goto('/customer/nft', scenario); await page.getByRole('heading', { name: text, exact: true }).waitFor(); assert.equal(await page.locator('.vip-current').count(), 0); pass(`C10 ${scenario} has explicit state without a fabricated tier`)
  }
  for (const role of ['customer', 'merchant']) {
    await goto(`/${role}/account`); await page.getByRole('heading', { name: 'Thông tin ví & phiên đăng nhập' }).waitFor()
    assert.equal(await page.locator('.account-balances > .card').count(), 2)
    assert.equal(await page.getByRole('button', { name: /Cập nhật Allowance|Thu hồi quyền/ }).count(), 0)
    await page.getByRole('button', { name: 'Đăng xuất', exact: true }).click()
    assert.deepEqual(await page.evaluate(() => window.__reviewActions), ['logout'])
    pass(`${role} account: balances, owned context, logout action; no unapproved allowance write`)
  }
  await goto('/merchant/invoices'); await page.getByRole('button', { name: 'Unpaid', exact: true }).click()
  await page.getByRole('heading', { name: 'Không có hóa đơn ở trạng thái này' }).waitFor()
  await page.getByRole('button', { name: 'Paid', exact: true }).click(); await page.getByRole('link', { name: 'Xem chi tiết', exact: true }).click()
  await page.getByRole('heading', { name: 'Cánh cụt hoàng gia', exact: true }).waitFor()
  await page.getByRole('link', { name: uuid(2), exact: true }).waitFor()
  pass('M06 → M07 generic invoice link resolves persisted Marketplace Order and request')
  await page.getByRole('button', { name: 'Rút tiền', exact: true }).click(); const modal = page.getByRole('dialog')
  await modal.waitFor(); const box = await modal.boundingBox(); assert.ok(Math.abs(box.y - (1040 - box.height) / 2) < 3, 'Dialog must be vertically centered')
  await page.screenshot({ path: resolve(output, 'withdraw-modal-1440.png'), fullPage: true }); await page.keyboard.press('Escape'); assert.equal(await modal.count(), 0)
  assert.equal(await page.getByRole('button', { name: 'Rút tiền', exact: true }).evaluate(el => document.activeElement === el), true)
  assert.deepEqual(await page.evaluate(() => window.__reviewActions), []); pass('M08 accessible confirmation: Escape restores focus, cancel never transacts')
  await goto(`/merchant/detail?${identity}&order=${uuid(2)}`); await page.getByRole('heading', { name: 'Cánh cụt hoàng gia', exact: true }).waitFor(); pass('M07 explicit Order entry has the same product context')
  await goto(`/merchant/detail?${identity}`, 'manual'); await page.getByRole('heading', { name: 'Hóa đơn thủ công', exact: true }).waitFor(); assert.equal(await page.getByRole('heading', { name: 'Cánh cụt hoàng gia', exact: true }).count(), 0); pass('M07 manual invoice with colliding request UUID retains its own draft')
  await goto(`/merchant/detail?${identity}`, 'mapping-error'); await page.getByRole('button', { name: 'Thử tải lại', exact: true }).waitFor(); assert.equal(await page.getByRole('button', { name: 'Rút tiền', exact: true }).isEnabled(), true); pass('M07 mapping service failure is visible, independent of verified settlement')
  for (const scenario of ['standard', 'success', 'reward-error', 'reward-pending', 'review']) {
    await goto(`/customer/checkout?${identity}&order=${uuid(2)}`, scenario)
    await page.getByRole('heading', { name: scenario === 'review' ? 'Cần kiểm tra thanh toán' : 'Thanh toán thành công', exact: true }).waitFor()
    if (scenario !== 'review') await page.getByText(['standard', 'success'].includes(scenario) ? 'Đã nhận 1 NFT · #7' : scenario === 'reward-pending' ? 'Đang đọc kết quả NFT thưởng…' : 'Chưa xác minh được NFT thưởng. Đọc lại trạng thái; không thanh toán lại.', { exact: true }).waitFor()
    else assert.equal(await page.getByText('Đã nhận 1 NFT · #7', { exact: true }).count(), 0)
    assert.equal(await page.getByRole('button', { name: /^(Thanh toán |Cấp quyền )/ }).count(), 0)
    assert.equal(await page.locator('.transaction-feedback').count(), 0)
    assert.equal(await page.getByRole('heading', { name: 'Trạng thái giao dịch', exact: true }).count(), 0)
    if (scenario === 'success') {
      await page.reload()
      await page.getByRole('heading', { name: 'Thanh toán thành công', exact: true }).waitFor()
      assert.equal(await page.locator('.transaction-feedback').count(), 0)
    }
    pass(`C08 ${scenario}: payment outcome, per-invoice NFT evidence, no second payment action`)
  }
  for (const [scenario, text] of Object.entries({
    missing_wallet: 'Chưa tìm thấy MetaMask', wallet_changed: 'Ví hoặc mạng đã thay đổi',
    network_mismatch: 'Chuyển sang Sepolia', session_expired: 'Phiên đăng nhập đã hết hạn', ACTION_REJECTED: 'Bạn đã từ chối ký',
  })) {
    await goto('/customer/account', scenario)
    await page.getByRole('heading', { name: text, exact: true }).waitFor()
    assert.equal(await page.locator(scenario === 'session_expired' ? 'dialog.wallet-change-notice' : '.wallet-feedback').count(), 1)
    if (scenario === 'session_expired') {
      await page.getByRole('button', { name: 'Đến tài khoản', exact: true }).click()
      assert.equal(await page.getByRole('dialog').count(), 0)
    }
    assert.deepEqual(await page.evaluate(() => window.__reviewActions), [])
    pass(`Wallet ${scenario} shows one message and does not request a signature`)
  }
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1040 })
    for (const role of ['customer', 'merchant']) {
      await page.goto('about:blank')
      await goto(`/${role}/account`, 'session_expired')
      const dialog = page.getByRole('dialog', { name: 'Phiên đăng nhập đã hết hạn', exact: true })
      await dialog.waitFor()
      const box = await dialog.boundingBox()
      assert.ok(box.x >= 0 && box.x + box.width <= width && box.y >= 0 && box.y + box.height <= 1040)
      await page.screenshot({ path: resolve(output, `session-popup-${role}-${width}.png`), fullPage: true })
      await dialog.getByRole('button', { name: 'Đến tài khoản', exact: true }).click()
      assert.equal(await page.getByRole('dialog').count(), 0)
      assert.equal(new URL(page.url()).hash, `#/${role}/account`)
      assert.deepEqual(await page.evaluate(() => window.__reviewActions), [])
      pass(`${role} expiry popup fits ${width}px, closes and navigates without signing`)
    }
  }
  await page.setViewportSize({ width: 1440, height: 1040 })
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1040 })
    for (const [role, scenario] of [['merchant', 'workflow-tft'], ['customer', 'workflow-tft'], ['customer', 'workflow-gta']]) {
      await page.goto('about:blank')
      await goto(`/${role}/account`, scenario)
      const dialog = page.getByRole('dialog', { name: 'Đang xác minh giao dịch', exact: true })
      await dialog.waitFor()
      if (role === 'merchant') assert.equal(await dialog.getByRole('img', { name: 'Tí Nị đồng hành cùng người bán' }).count(), 1)
      else await dialog.getByRole('img', { name: scenario === 'workflow-gta' ? 'Đang xử lý tài khoản GTA 6' : 'Đang xử lý tài khoản TFT' }).waitFor()
      const box = await dialog.boundingBox()
      assert.ok(box.x >= 0 && box.x + box.width <= width && box.y >= 0 && box.y + box.height <= 1040)
      assert.equal(await page.locator('.transaction-feedback').count(), 0)
      await page.screenshot({ path: resolve(output, `${role}-${scenario}-${width}.png`), fullPage: true })
      await dialog.getByRole('button', { name: 'Tiếp tục xem trang', exact: true }).click()
      assert.equal(await page.getByRole('dialog').count(), 0)
      await page.getByRole('button', { name: 'Tiếp tục xử lý yêu cầu', exact: true }).click()
      await dialog.waitFor()
      await page.keyboard.press('Escape')
      assert.equal(await page.getByRole('dialog').count(), 0)
      assert.deepEqual(await page.evaluate(() => window.__reviewActions), [])
      pass(`${role} ${scenario} fits ${width}px, preserves themed artwork and dismiss/reopen without sending`)
    }
  }
  await page.setViewportSize({ width: 1440, height: 1040 })
  await goto('/customer/nft', 'metadata')
  await page.getByRole('heading', { name: 'Chưa tải được thông tin của một số NFT' }).waitFor()
  await page.getByText('1 NFT sở hữu', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'Đọc lại NFT / hạng' }).click()
  assert.deepEqual(await page.evaluate(() => window.__reviewActions), ['readNfts'])
  pass('Missing token details preserve confirmed balance and support read-only refresh')
  await goto('/customer/catalog?game=tft', 'catalog-error')
  await page.getByRole('heading', { name: 'Chưa tải được danh mục' }).waitFor()
  await page.getByRole('button', { name: 'Thử tải lại' }).click()
  await page.getByRole('heading', { name: 'Chưa có tài khoản TFT' }).waitFor()
  pass('Catalog unavailable, read-only retry, empty listing')
  const checkout = `/customer/checkout?${identity}&order=${uuid(2)}`
  for (const [scenario, title] of Object.entries({
    denied: 'Ví không có quyền truy cập', missing: 'Không tìm thấy đơn hàng',
    rejected: 'Người bán đã từ chối yêu cầu', cancelled: 'Yêu cầu mua đã hủy',
  })) {
    await goto(`/customer/purchase-requests/detail?id=${uuid(1)}`, scenario)
    await page.getByRole('heading', { name: title, exact: true }).waitFor()
    assert.equal(await page.getByRole('link', { name: 'Tiến hành thanh toán' }).count(), 0)
    assert.doesNotMatch(await page.locator('main').innerText(), /private/)
    pass(`Request ${scenario} has no checkout action`)
  }
  for (const [scenario, title] of [['receipt-denied', 'Ví hiện tại không có quyền xem biên lai'],
    ['receipt-unavailable', 'Dịch vụ biên lai chưa khả dụng'], ['standard', 'Biên lai chưa sẵn sàng']]) {
    await goto(checkout, scenario)
    await page.getByRole('heading', { name: title, exact: true }).waitFor()
    await page.getByRole('heading', { name: 'Thanh toán thành công', exact: true }).waitFor()
    assert.equal(await page.getByRole('button', { name: 'Thử tạo lại biên lai' }).count(), scenario === 'receipt-denied' ? 0 : 1)
    assert.equal(await page.getByRole('button', { name: 'Xem biên lai PDF', exact: true }).isDisabled(), true)
    assert.equal(await page.getByRole('button', { name: 'Tải biên lai PDF', exact: true }).isDisabled(), true)
    assert.equal(await page.getByRole('button', { name: /^(Thanh toán |Cấp quyền )/ }).count(), 0)
    pass(`Document ${scenario} retains payment and permissions`)
  }
  await goto(checkout, 'receipt-retry')
  await page.getByRole('heading', { name: 'Biên lai chưa sẵn sàng', exact: true }).waitFor()
  await page.getByRole('button', { name: 'Thử tạo lại biên lai', exact: true }).click()
  await page.getByRole('heading', { name: 'Biên lai đã sẵn sàng', exact: true }).waitFor()
  await page.getByRole('button', { name: 'Xem biên lai PDF', exact: true }).click()
  await page.getByRole('dialog', { name: 'Biên lai hóa đơn #7', exact: true }).waitFor()
  await page.getByRole('button', { name: 'Đóng PDF', exact: true }).click()
  const receiptDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Tải biên lai PDF', exact: true }).click()
  assert.equal((await receiptDownload).suggestedFilename(), 'receipt-7.pdf')
  assert.equal(receiptRetries, 1)
  assert.deepEqual(await page.evaluate(() => window.__reviewActions), [])
  pass('PDF actions unlock only after canonical receipt metadata; retry sends one document request and no payment')
  await goto(checkout, 'invoice-published')
  await page.getByText('Hóa đơn điện tử chưa sẵn sàng.', { exact: true }).waitFor()
  invoicePublished = true
  await page.getByText('Xem nội dung hóa đơn', { exact: true }).click({ timeout: 16000 })
  await page.getByText('Published invoice snapshot', { exact: false }).waitFor()
  assert.equal(await page.getByRole('button', { name: 'Tải lên hóa đơn JSON', exact: true }).count(), 0)
  pass('Customer re-reads JSON after Merchant publication without uploading or refreshing the page')
  await goto(checkout, 'receipt-recovered')
  await page.getByRole('heading', { name: 'Dịch vụ biên lai chưa khả dụng', exact: true }).waitFor()
  storageRecovered = true
  await page.getByRole('heading', { name: 'Biên lai đã sẵn sàng', exact: true }).waitFor({ timeout: 16000 })
  assert.equal(await page.getByRole('button', { name: 'Xem biên lai PDF', exact: true }).isEnabled(), true)
  pass('Receipt metadata recovers from a storage 503 through GET polling, with no document or payment mutation')
  for (const [scenario, title] of Object.entries({
    invoice_not_found: 'Không tìm thấy hóa đơn', rpc_timeout: 'Chưa đọc được blockchain',
    pending: 'Đang xác minh giao dịch', unknown: 'Chưa hoàn tất yêu cầu',
    failed: 'Chưa hoàn tất yêu cầu', rejected: 'Bạn đã từ chối ký',
    quote_changed: 'Số tiền đã thay đổi', withdrawn: 'Thanh toán thành công',
  })) {
    await goto(checkout, scenario)
    await page.getByRole('heading', { name: title, exact: true }).waitFor()
    await page.getByRole('heading', { name: 'Kiểm tra và thanh toán', exact: true, includeHidden: true }).or(page.getByRole('heading', { name: 'Thanh toán hóa đơn', exact: true, includeHidden: true })).waitFor()
    await page.getByText('Đang tải yêu cầu và đơn hàng…').waitFor({ state: 'hidden' })
    if (scenario !== 'quote_changed') assert.equal(await page.getByRole('button', { name: /^(Thanh toán |Cấp quyền )/ }).count(), 0, scenario)
    if (scenario === 'invoice_not_found') {
      assert.equal(await page.locator('.checkout-pengu, .progress-compact').count(), 0)
      assert.equal(await page.getByRole('alert').count(), 1)
    }
    if (scenario === 'withdrawn') await page.getByText('Người bán đã rút tiền').waitFor()
    if (scenario === 'unknown') {
      await page.getByRole('button', { name: 'Thử xác minh lại' }).click()
      assert.deepEqual(await page.evaluate(() => window.__reviewActions), ['recover'])
    } else assert.deepEqual(await page.evaluate(() => window.__reviewActions), [])
    pass(`Customer checkout ${scenario} preserves transaction boundaries`)
  }
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1040 })
    for (const scenario of ['insufficient', 'approve', 'pay']) {
      await goto(checkout, scenario)
      if (scenario === 'insufficient') {
        await page.getByRole('heading', { name: 'Số dư MyUSD chưa đủ' }).waitFor()
        assert.equal(await page.getByRole('button', { name: /^(Thanh toán |Cấp quyền )/ }).count(), 0)
        await page.getByText('10.00 MyUSD', { exact: true }).waitFor()
      } else {
        const approving = scenario === 'approve'
        await page.getByRole('button', { name: approving ? 'Cấp quyền 108.00 MyUSD' : 'Thanh toán 120.00 MyUSD', exact: true }).waitFor()
        await page.getByText('Hạn mức MyUSD còn lại', { exact: true }).waitFor()
        const step = page.locator('.progress-compact [aria-current="step"]')
        assert.match(await step.innerText(), approving ? /Cấp quyền/ : /Thanh toán/)
        await page.waitForFunction(() => [...document.querySelectorAll('.checkout-pengu img')].every(img => img.naturalWidth > 0))
        assert.equal(await step.locator('.checkout-pengu img').count(), 4)
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${scenario} overflow at ${width}`)
      await page.screenshot({ path: resolve(output, `${scenario}-${width}.png`), fullPage: true })
      if (scenario === 'insufficient') {
        await page.getByRole('button', { name: 'Thử đọc số dư' }).click()
        assert.deepEqual(await page.evaluate(() => window.__reviewActions), ['readInvoice'])
      }
    }
    pass(`Low balance, read-only retry and both active payment steps at ${width}px`)
    for (const [name, path] of [['loyalty', '/customer/nft'], ['customer-account', '/customer/account'], ['merchant-account', '/merchant/account'], ['invoices', '/merchant/invoices'], ['invoice', `/merchant/detail?${identity}`], ['result', `/customer/checkout?${identity}&order=${uuid(2)}`]]) {
      await goto(path, name === 'loyalty' ? 'gold' : 'standard')
      if (name === 'invoice') await page.getByRole('heading', { name: 'Cánh cụt hoàng gia', exact: true }).waitFor()
      if (name === 'invoice') await page.locator('.marketplace-product > img').waitFor()
      if (name === 'result') await page.getByRole('heading', { name: 'Thanh toán thành công', exact: true }).waitFor()
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await page.evaluate(() => document.fonts.check('16px Inter')), true, 'Local Inter font must load')
      if (name === 'invoice') {
        await page.waitForFunction(() => document.querySelector('.marketplace-product > img')?.naturalWidth > 0)
        const image = await page.locator('.marketplace-product > img').boundingBox()
        assert.equal(image.width, 144); assert.equal(image.height, 81)
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `${name} ${width}px overflow`)
      await page.screenshot({ path: resolve(output, `${name}-${width}.png`), fullPage: true })
    }
    pass(`Six affected pages fit ${width}px without horizontal overflow`)
  }
  await goto(`/merchant/detail?${identity}`); await page.getByRole('heading', { name: 'Cánh cụt hoàng gia', exact: true }).waitFor()
  assert.match(await page.locator('.invoice-financial').innerText(), /Giá gốc quy đổi \(tham khảo\)\s+3000000 VND/)
  await page.getByRole('button', { name: 'Rút tiền', exact: true }).click(); await modal.waitFor()
  const small = await modal.boundingBox(); assert.ok(small.x >= 0 && small.x + small.width <= 320 && small.y >= 0 && small.y + small.height <= 1040)
  await page.screenshot({ path: resolve(output, 'withdraw-modal-320.png'), fullPage: true }); await page.keyboard.press('Escape')
  pass('M08 modal fits 320px; keyboard cancel remains usable')
  assert.deepEqual(writes, [], 'Review must never write to an API')
  assert.deepEqual(errors, [])
  writeFileSync(resolve(output, 'result.json'), JSON.stringify({ scope: 'UI fixture only; API reads intercepted; not authentication/payment/MetaMask E2E.', checks, errors, writes }, null, 2))
  console.log(JSON.stringify({ passed: checks.length, screenshots: 53, output, scope: 'UI fixtures; no live backend or wallet' }, null, 2))
} catch (error) {
  console.error(JSON.stringify({ completedChecks: checks, errors, failure: error.message }, null, 2))
  throw error
} finally { await browser?.close(); await server?.close() }
