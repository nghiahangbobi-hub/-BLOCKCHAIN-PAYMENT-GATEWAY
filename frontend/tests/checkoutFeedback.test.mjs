import test from 'node:test'
import assert from 'node:assert/strict'
import { checkoutState } from '../src/features/checkout/model/checkoutState.js'
import { checkoutFeedback, orderStep } from '../src/features/checkout/model/checkoutFeedback.js'
import { displayError } from '../src/features/transactions/model/transactionModel.js'
import { marketplaceMessage } from '../src/integrations/api/marketplaceApi.js'

const view = { state: 'consistent', invoice: { status: 'Unpaid', invoiceId: '7' },
  quote: { paidRaw: '12000' }, balance: 12000n, allowance: 12000n }
const state = checkoutState({ view, authenticated: true })
test('checkout keeps errors local to one invoice and never replaces a confirmed payment', () => {
  const payment = { issue: { invoiceId: '7', code: 'invoice_not_found' } }
  assert.equal(checkoutFeedback(payment, '7', state).title, 'Không tìm thấy hóa đơn')
  assert.equal(checkoutFeedback(payment, '8', state), null)
  for (const status of ['Paid', 'Withdrawn']) {
    const paid = checkoutState({ view: { ...view, invoice: { status } } })
    assert.equal(checkoutFeedback(payment, '7', paid), null)
    assert.equal(paid.canPay, false)
  }
})

test('step and signing controls reflect wallet, exact balance and allowance', () => {
  const payment = { authenticated: true, view }
  assert.equal(orderStep({ authenticated: false }, state), 0)
  assert.equal(orderStep(payment, { quote: null }), 1)
  assert.equal(orderStep(payment, { ...state, enough: false }), 2)
  assert.equal(orderStep(payment, state), 3)
  assert.equal(state.canPay, true)
  const low = { ...payment, view: { ...view, balance: 11999n } }
  assert.equal(checkoutFeedback(low, '7', checkoutState(low)).balance, true)
  assert.equal(checkoutState(low).canPay, false)
  const attempt = { invoice_id: '7', status: 'Failed' }
  assert.equal(checkoutState({ ...payment, attempt }).canPay, false)
  assert.equal(checkoutState({ ...payment, attempt: { ...attempt, invoice_id: '8' } }).canPay, true)
})

test('provider and transport errors have safe descriptions without raw exception text', () => {
  for (const code of ['rpc_timeout', 'rpc_unavailable']) {
    const message = displayError({ code, message: 'private' })
    assert.match(message, /blockchain/)
    assert.equal(checkoutFeedback({ issue: { code, invoiceId: '7' }, message }, '7', state).body, message)
  }
  assert.doesNotMatch(marketplaceMessage(Error('private')), /private/)
  assert.equal(typeof displayError({ code: 'constructor' }), 'string')
})
