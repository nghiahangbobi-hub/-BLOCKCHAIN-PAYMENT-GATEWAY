import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveInvoiceOrder } from '../src/features/marketplace/model/invoiceOrder.js'

const uuid = n => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const address = '0x' + '11'.repeat(20), gateway = '0x' + '22'.repeat(20)
const deployment = { chainId: 31337, contracts: { PaymentGateway: { address: gateway } } }
const invoice = { invoiceId: '7', orderId: uuid(1), merchant: address, originalAmount: '29.00' }
const index = { invoice_id: '7', order_id: uuid(1), merchant_address: address, chain_id: 31337, gateway_address: gateway, draft_id: uuid(3) }
const order = { order_id: uuid(2), request_id: uuid(1), draft_id: uuid(3), invoice_id: '7', merchant_wallet: address,
  chain_id: 31337, gateway_address: gateway, price_snapshot: '29.00' }
const api = { merchantRequests: async () => [{ request_id: uuid(1), order_id: uuid(2), merchant_wallet: address }], order: async () => order }
const input = { api, index, invoice, deployment, address }

test('invoice list, Dashboard and explicit order links resolve the same persisted Marketplace Order', async () => {
  assert.equal(await resolveInvoiceOrder(input), order)
  assert.equal(await resolveInvoiceOrder({ ...input, orderId: uuid(2) }), order)
})
test('UUID-like manual invoice ID alone cannot attach an unrelated product or order', async () => {
  assert.equal(await resolveInvoiceOrder({ ...input, index: { ...index, draft_id: uuid(9) } }), null)
  assert.equal(await resolveInvoiceOrder({ ...input, index: undefined }), null)
  await assert.rejects(resolveInvoiceOrder({ ...input, orderId: uuid(2), index: { ...index, draft_id: uuid(9) } }))
})
test('mismatched identity/price or foreign-owned responses fail closed', async () => {
  for (const changed of [{ invoiceId: '8' }, { originalAmount: '28.00' }, { merchant: gateway }, { orderId: uuid(8) }]) {
    await assert.rejects(resolveInvoiceOrder({ ...input, invoice: { ...invoice, ...changed } }))
  }
  await assert.rejects(resolveInvoiceOrder({ ...input, api: { ...api, order: async () => ({ ...order, merchant_wallet: gateway }) } }))
})
test('lookup failure is an error, never silently presented as a manual invoice', async () => {
  await assert.rejects(resolveInvoiceOrder({ ...input, api: { ...api, merchantRequests: async () => { throw Error('unavailable') } } }), /unavailable/)
})
