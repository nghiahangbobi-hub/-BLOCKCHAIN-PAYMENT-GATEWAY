import test from 'node:test'
import assert from 'node:assert/strict'
import { merchantSummary } from '../src/features/marketplace/model/merchantSummary.js'
import { needsPaymentReview, orderMatchesInvoice, vipTier } from '../src/features/marketplace/model/marketplace.js'

test('merchant settlement sums historical actual Paid only, independently of Withdrawn or listing price', () => {
  const invoice = (status, amount) => ({ chain_observation: { status }, invoice: { paidAmount: amount } })
  const data = merchantSummary([{ status: 'PENDING' }, { status: 'APPROVED' }], [
    invoice('Paid', '9007199254740993.01'), invoice('Paid', '0.09'), invoice('Withdrawn', '29.00'), invoice('Unpaid', null),
  ])
  assert.deepEqual(data, { pending: 1, paid: 3, withdrawable: '9007199254740993.10' })
  assert.throws(() => merchantSummary([], [{ chain_observation: { status: 'Paid' } }]))
})
test('order checkout requires the server request identity, owner and original snapshot to match chain', () => {
  const gateway = '0x' + '11'.repeat(20), merchant = '0x' + '22'.repeat(20)
  const deployment = { chainId: 31337, contracts: { PaymentGateway: { address: gateway } } }
  const order = { chain_id: 31337, gateway_address: gateway, invoice_id: '1', request_id: 'request-id', merchant_wallet: merchant, price_snapshot: '29.00' }
  const invoice = { invoiceId: '1', orderId: 'request-id', merchant, originalAmount: '29.00' }
  assert.equal(orderMatchesInvoice(order, invoice, deployment), true)
  for (const change of [{ invoiceId: '2' }, { orderId: 'another' }, { merchant: gateway }, { originalAmount: '28.00' }]) assert.equal(orderMatchesInvoice(order, { ...invoice, ...change }, deployment), false)
  assert.equal(vipTier(1500), 'Gold'); assert.equal(vipTier(undefined), 'Chưa xác định')
  assert.equal(needsPaymentReview({ expected_payer: merchant, status: 'AWAITING_PAYMENT' }, { status: 'Paid', customer: gateway }), true)
  assert.equal(needsPaymentReview({ expected_payer: merchant, status: 'AWAITING_PAYMENT' }, { status: 'Paid', customer: merchant }), false)
})
