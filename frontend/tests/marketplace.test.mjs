import test from 'node:test'
import assert from 'node:assert/strict'
import { createMarketplaceApi, mapMarketplace } from '../src/integrations/api/marketplaceApi.js'
import { createMarketplaceResource } from '../src/features/marketplace/model/marketplaceResource.js'
import { observeOrderPayment, orderInvoiceLink, ownedRows, requestKey, marketplaceLink } from '../src/features/marketplace/model/marketplace.js'
import { resolveRoute } from '../src/app/routes/routes.js'

const uuid = n => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const customer = '0x' + '11'.repeat(20), merchant = '0x' + '22'.repeat(20), gateway = '0x' + '33'.repeat(20)
const row = () => ({ request_id: uuid(1), product_id: uuid(2), customer_wallet: customer, merchant_wallet: merchant,
  price_snapshot: '9007199254740993.01', product_snapshot: { name: 'TFT' }, status: 'PENDING', order_id: null })
const order = () => ({ ...row(), order_id: uuid(3), draft_id: uuid(4), expected_payer: customer,
  chain_id: 31337, gateway_address: gateway, invoice_id: '9007199254740993', status: 'AWAITING_PAYMENT' })
const manifest = { chainId: 31337, contracts: { PaymentGateway: { address: gateway } } }
const response = (value, status = 200) => ({ ok: status < 400, status, json: async () => value })

test('request wire sends only product/idempotency and uses same-origin SIWE; money stays a string', async () => {
  let received
  const api = createMarketplaceApi({ fetchImpl: async (url, options) => { received = { url, options }; return response(row(), 201) } })
  assert.equal((await api.create(uuid(2), uuid(5))).price_snapshot, '9007199254740993.01')
  assert.equal(received.url, '/api/purchase-requests')
  assert.equal(received.options.credentials, 'same-origin')
  assert.equal(received.options.redirect, 'error')
  assert.deepEqual(JSON.parse(received.options.body), { product_id: uuid(2), idempotency_key: uuid(5) })
})
test('FastAPI nested E1, documented E1, expired SIWE and invalid links fail closed', async () => {
  for (const body of [{ error: { code: 'reservation_conflict' } }, { detail: { error: { code: 'reservation_conflict' } } }]) {
    const api = createMarketplaceApi({ fetchImpl: async () => response(body, 409) })
    await assert.rejects(api.cancel(uuid(1)), { code: 'reservation_conflict', status: 409 })
  }
  const api = createMarketplaceApi({ fetchImpl: async () => response({ detail: 'expired' }, 401) })
  await assert.rejects(api.requests(), { code: 'auth_required' })
  await assert.rejects(api.request('../secrets'), { code: 'invalid_request' })
  for (const bad of [{ ...row(), price_snapshot: 29 }, { ...row(), status: 'Paid' }, { ...order(), invoice_id: null }]) {
    assert.throws(() => mapMarketplace(bad, bad.draft_id ? 'order' : 'request'), { code: 'invalid_response' })
  }
})
test('Checkout link requires a mapped invoice on the active deployment and never includes payment-review', () => {
  const link = orderInvoiceLink(order(), manifest)
  assert.equal(resolveRoute(link).invoiceId, '9007199254740993')
  for (const change of [{ status: 'AWAITING_INVOICE' }, { status: 'PAYMENT_REVIEW' }, { chain_id: 1 }, { gateway_address: customer }]) {
    assert.equal(orderInvoiceLink({ ...order(), ...change }, manifest), null)
  }
  assert.throws(() => ownedRows([row()], merchant, 'customer'))
  assert.equal(resolveRoute(marketplaceLink('customer', 'order', uuid(3))).page, 'order-detail')
  assert.equal(resolveRoute(marketplaceLink('merchant', 'request', uuid(1))).page, 'request-detail')
})
test('ambiguous create reuses the same idempotency reference, scoped per wallet/product', () => {
  const values = new Map(), storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) }
  const first = requestKey(customer, 31337, uuid(2), storage, () => uuid(9))
  assert.equal(requestKey(customer, 31337, uuid(2), storage, () => uuid(10)).key, first.key)
  assert.notEqual(requestKey(merchant, 31337, uuid(2), storage, () => uuid(10)).key, first.key)
  first.clear()
  assert.equal(requestKey(customer, 31337, uuid(2), storage, () => uuid(11)).key, uuid(11))
})
test('late reads and mutations cannot republish private data after wallet/scope changes', async () => {
  const resource = createMarketplaceResource()
  let finish
  const slow = resource.load('old-wallet', () => new Promise(resolve => { finish = resolve }))
  await resource.load('new-wallet', async () => [order()])
  finish([row()]); await slow
  assert.equal(resource.getSnapshot().key, 'new-wallet')
  assert.equal(resource.getSnapshot().data[0].order_id, uuid(3))
  let done
  const mutation = resource.mutate(() => new Promise(resolve => { done = resolve }))
  assert.equal(await resource.mutate(() => { throw Error('Must not send twice') }), undefined)
  resource.clear('logged-out'); done({ status: 'APPROVED' })
  assert.equal(await mutation, undefined)
  assert.equal(resource.getSnapshot().data, null)
})

test('paid chain observation suppresses payment before Marketplace proof is recorded', async () => {
  const waiting = order()
  const invoice = { invoiceId: waiting.invoice_id, orderId: waiting.request_id, merchant, originalAmount: waiting.price_snapshot,
    chainId: waiting.chain_id, gatewayAddress: gateway, status: 'Withdrawn' }
  const observed = await observeOrderPayment(waiting, manifest, async id => {
    assert.equal(id, waiting.invoice_id)
    return invoice
  })
  assert.equal(observed.status, 'AWAITING_PAYMENT')
  assert.equal(observed.paymentStatus, 'RECONCILING_PAYMENT')
  assert.equal((await observeOrderPayment(waiting, manifest, async () => ({ ...invoice, orderId: uuid(55) }))).paymentStatus, 'CHECKING_INVOICE')
  assert.equal((await observeOrderPayment(waiting, manifest, async () => { throw Error('RPC timeout') })).paymentStatus, 'CHECKING_INVOICE')
  assert.equal(await observeOrderPayment(waiting, manifest, async () => ({ ...invoice, status: 'Unpaid' })), waiting)
})

test('background refresh keeps data visible and does not interrupt an explicit action', async () => {
  const resource = createMarketplaceResource()
  await resource.load('wallet', async () => order())
  let finishRead, finishAction
  const check = resource.load('wallet', () => new Promise(resolve => { finishRead = resolve }), { background: true })
  assert.equal(resource.getSnapshot().status, 'ready')
  assert.equal(resource.getSnapshot().data.status, 'AWAITING_PAYMENT')
  await resource.load('wallet', () => { assert.fail('Overlapping refresh') }, { background: true })
  const action = resource.mutate(() => new Promise(resolve => { finishAction = resolve }))
  finishRead({ ...order(), status: 'PAID' })
  await check
  await resource.load('wallet', () => { assert.fail('Poll during action') }, { background: true })
  assert.equal(resource.getSnapshot().data.status, 'AWAITING_PAYMENT')
  finishAction('saved')
  assert.equal(await action, 'saved')
  await resource.load('wallet', async () => ({ ...order(), status: 'PAID' }), { background: true })
  assert.equal(resource.getSnapshot().data.status, 'PAID')
  await resource.load('wallet', async () => { throw Object.assign(Error(), { status: 403 }) }, { background: true })
  assert.equal(resource.getSnapshot().data, null)
})
