import assert from 'node:assert/strict'
import test from 'node:test'
import { assessCheckout } from '../src/features/checkout/model/checkoutPolicy.js'

const input = {
  invoiceExists: true,
  invoiceStatus: 'Unpaid',
  walletConnected: true,
  networkMatches: true,
  paymentPending: false,
  amountDueRaw: 100n,
  balanceRaw: 100n,
  allowanceRaw: 100n,
}
const assess = overrides => assessCheckout({ ...input, ...overrides })

test('only a known existing Unpaid invoice can proceed', () => {
  for (const invoiceExists of [false, null, undefined]) {
    assert.equal(assess({ invoiceExists }).step, 'blocked')
  }
  for (const invoiceStatus of ['Paid', 'Withdrawn', null, 'unknown']) {
    assert.equal(assess({ invoiceStatus }).step, 'blocked')
  }
})

test('pending and unresolved attempt evidence blocks repeat payment', () => {
  for (const paymentPending of [true, null, undefined]) {
    assert.equal(assess({ paymentPending }).reason, 'attempt_unresolved')
  }
})

test('wallet connection and matching network are required', () => {
  assert.equal(assess({ walletConnected: false }).step, 'connect_wallet')
  for (const networkMatches of [false, null, undefined]) {
    assert.equal(assess({ networkMatches }).step, 'blocked')
  }
})

test('missing, lossy or negative token values fail closed', () => {
  for (const key of ['amountDueRaw', 'balanceRaw', 'allowanceRaw']) {
    for (const value of [undefined, null, 100, '100', -1n]) {
      assert.equal(assess({ [key]: value }).reason, 'token_reads_unresolved')
    }
  }
})

test('insufficient balance blocks even when allowance is sufficient', () => {
  assert.equal(assess({ balanceRaw: 99n }).reason, 'insufficient_balance')
})

test('approve is needed only when allowance is below current contract quote', () => {
  assert.equal(assess({ allowanceRaw: 99n }).step, 'approve_required')
  assert.equal(assess({ allowanceRaw: 100n }).step, 'preflight_ready')
  assert.equal(assess({ allowanceRaw: 101n }).step, 'preflight_ready')
})

test('quote and allowance must be re-read after approval', () => {
  assert.equal(assess({ allowanceRaw: 99n }).step, 'approve_required')
  // Approval of the old quote cannot authorize payment at the changed quote.
  assert.equal(assess({ amountDueRaw: 101n, balanceRaw: 200n }).step, 'approve_required')
  assert.equal(assess({ amountDueRaw: 101n, balanceRaw: 200n, allowanceRaw: 101n }).step,
    'preflight_ready')
})

test('large raw values retain exact allowance comparison without assuming decimals', () => {
  const amountDueRaw = 90071992547409930000001n
  assert.equal(assess({ amountDueRaw, balanceRaw: amountDueRaw,
    allowanceRaw: amountDueRaw - 1n }).step, 'approve_required')
})

test('assessment never mutates invoice status or marks payment Paid', () => {
  const frozen = Object.freeze({ ...input })
  const result = assessCheckout(frozen)
  assert.equal(frozen.invoiceStatus, 'Unpaid')
  assert.deepEqual(result, { step: 'preflight_ready', reason: 'explicit_user_action_required' })
  assert.equal(Object.isFrozen(result), true)
})
