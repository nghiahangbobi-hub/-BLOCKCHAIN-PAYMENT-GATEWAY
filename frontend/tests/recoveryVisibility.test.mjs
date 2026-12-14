import test from 'node:test'
import assert from 'node:assert/strict'
import { showRecovery } from '../src/features/transactions/model/transactionModel.js'

test('completed older transactions do not look like the current checkout; unresolved references stay visible', () => {
  const route = { page: 'checkout', invoiceId: '2' }
  assert.equal(showRecovery(null, [], { status: 'Success', invoice_id: '1', operation: 'pay' }, route), false)
  assert.equal(showRecovery(null, [], { status: 'Failed', invoice_id: '1', operation: 'pay' }, route), false)
  assert.equal(showRecovery(null, [], { status: 'Failed', invoice_id: '2', operation: 'pay' }, route), true)
  assert.equal(showRecovery({ attemptId: 'unknown-old' }, [], null, route), true)
  assert.equal(showRecovery(null, [{ status: 'Unknown' }], null, route), true)
})

test('a verified success suppresses its stale reference but preserves another unresolved transaction', () => {
  const success = { attempt_id: 'done', status: 'Success', invoice_id: '2', operation: 'pay' }
  assert.equal(showRecovery({ attemptId: 'done' }, [{ attempt_id: 'done' }], success), false)
  assert.equal(showRecovery({ attemptId: 'other' }, [], success), true)
  assert.equal(showRecovery(null, [{ attempt_id: 'other', status: 'Unknown' }], success), true)
})
