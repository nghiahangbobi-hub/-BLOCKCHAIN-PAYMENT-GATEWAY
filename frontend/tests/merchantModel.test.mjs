import test from 'node:test'
import assert from 'node:assert/strict'
import { draftTotal, invoiceStatusFor, scenarioFromHash, scenarioHash } from '../src/dev/merchant/scenarios.js'

test('withdraw pending and failed retain Paid; only confirmed fixture is Withdrawn', () => {
  for (const id of ['M04', 'M04a', 'M04c', 'M03b', 'M03c']) {
    assert.equal(invoiceStatusFor(scenarioFromHash(scenarioHash(id))), 'Paid')
  }
  assert.equal(invoiceStatusFor(scenarioFromHash(scenarioHash('M04b'))), 'Withdrawn')
  assert.equal(invoiceStatusFor(scenarioFromHash(scenarioHash('M03'))), 'Unpaid')
})

test('invalid or cross-page scenario does not silently expose another page', () => {
  assert.equal(scenarioFromHash('#/merchant/profile?view=M03'), null)
  assert.equal(scenarioFromHash('#/checkout/invented'), null)
  assert.equal(scenarioFromHash('').id, 'M01')
})

test('draft money sum stays exact beyond Number safe integer and decimal precision', () => {
  assert.equal(draftTotal([{ quantity: '1', unitPrice: '9007199254740993.29' },
    { quantity: '1', unitPrice: '0.10' }]), '9007199254740993.39')
  assert.equal(draftTotal([{ quantity: '1', unitPrice: '29.00' }]), '29.00')
  assert.equal(draftTotal([{ quantity: '0.5', unitPrice: '29.00' }]), null)
})

test('invalid input, overprecision and nonpositive total cannot pass review', () => {
  for (const unitPrice of ['29.001', 'NaN', '', '1e3', 'Infinity']) {
    assert.equal(draftTotal([{ quantity: '1', unitPrice }]), null)
  }
  assert.equal(draftTotal([]), null)
  assert.equal(draftTotal([{ quantity: '0', unitPrice: '29.00' }]), null)
  assert.equal(draftTotal([{ quantity: '0.001', unitPrice: '29.00' }]), null)
})
