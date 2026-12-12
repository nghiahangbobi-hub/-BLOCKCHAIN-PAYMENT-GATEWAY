import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveRoute, menus, invoiceRoute } from '../src/app/routes/routes.js'
import { checkoutState } from '../src/features/checkout/model/checkoutState.js'

const manifest = { chainId: 11155111, contracts: { PaymentGateway: { address: '0x' + '11'.repeat(20) } } }
test('public routes never enable demo state; old Checkout links preserve invoice identity', () => {
  for (const query of ['?demo=1', '?view=M01', '?view=M03a&demo=1']) {
    const route = resolveRoute('#/merchant/invoices' + query)
    assert.equal(route.page, 'invoices'); assert.equal(route.hash, '#/merchant/invoices')
  }
  const old = resolveRoute('#/customer/live?invoice=9007199254740993&chain=11155111&gateway=' + manifest.contracts.PaymentGateway.address + '&demo=1')
  assert.equal(old.page, 'checkout'); assert.equal(old.invoiceId, '9007199254740993')
  assert.match(old.hash, /^#\/customer\/checkout\?/)
  assert.equal(resolveRoute(invoiceRoute('merchant', manifest, '12')).invoiceId, '12')
})
test('two role menus and unknown routes are explicit; history cannot carry an unrelated invoice', () => {
  assert.equal(resolveRoute('').role, 'customer')
  assert.equal(resolveRoute('#/customer/success?demo=1').page, 'not-found')
  assert.equal(resolveRoute('#/customer/loading').page, 'not-found')
  assert.equal(resolveRoute('#/customer/history?invoice=1').invoiceId, '')
  assert.equal(resolveRoute('#/merchant/create').page, 'create')
  assert.equal(resolveRoute('#/merchant/account').role, 'merchant')
  assert.ok(menus.customer.some(item => item.path === '/customer/orders'))
  assert.ok(menus.merchant.some(item => item.path === '/merchant/purchase-requests'))
  assert.ok(menus.customer.every(item => item.path.startsWith('/customer/')))
  assert.ok(menus.merchant.every(item => item.path.startsWith('/merchant/')))
})
test('Paid and Withdrawn complete payment even with no session/allowance; documents remain separate', () => {
  for (const status of ['Paid', 'Withdrawn']) {
    const result = checkoutState({ view: { state: 'consistent', invoice: { status }, quote: { paidRaw: '999' }, allowance: 0n }, authenticated: false })
    assert.equal(result.paid, true); assert.equal(result.step, 3)
    assert.equal(result.quote, null); assert.equal(result.canApprove, false); assert.equal(result.canPay, false)
  }
  assert.equal(checkoutState({ view: { state: 'synchronizing', invoice: { status: 'Paid' } } }).paid, false)
})
test('checkout preserves auth, quote, allowance, balance and unresolved guards', () => {
  const base = { authenticated: true, view: { state: 'consistent', invoice: { status: 'Unpaid' }, quote: { paidRaw: '2900' }, allowance: 0n, balance: 10000n } }
  assert.equal(checkoutState(base).canApprove, true)
  assert.equal(checkoutState({ ...base, view: { ...base.view, allowance: 2900n } }).canPay, true)
  for (const change of [{ authenticated: false }, { busy: true }, { reference: { phase: 'wallet_rejected' } }, { unresolved: [{}] }]) {
    assert.equal(checkoutState({ ...base, ...change }).canApprove, false)
    assert.equal(checkoutState({ ...base, ...change }).canPay, false)
  }
  assert.equal(checkoutState({ ...base, view: { ...base.view, allowance: 2900n, balance: 1n } }).canPay, false)
})
