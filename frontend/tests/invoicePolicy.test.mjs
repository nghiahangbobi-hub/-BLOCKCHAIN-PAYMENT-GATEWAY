import test from 'node:test'
import assert from 'node:assert/strict'
import { quantityIsOne, referenceVnd } from '../src/features/invoices/model/invoicePolicy.js'
import { draftTotal } from '../src/features/invoices/model/draft.js'

test('Quantity-A rejects invalid quantities and allows multiple distinct account rows', () => {
  for (const quantity of [undefined, null, 1, '0', '-1', '0.5', '2', 'NaN', '', '1e0']) {
    assert.equal(quantityIsOne(quantity), false)
    assert.equal(draftTotal([{ quantity, unitPrice: '29.00' }]), null)
  }
  assert.equal(draftTotal([{ quantity: '1', unitPrice: '29.00' }, { quantity: '1', unitPrice: '1.50' }]), '30.50')
  assert.equal(draftTotal([{ quantity: '1', unitPrice: '-1' }, { quantity: '1', unitPrice: '29' }]), null)
})

test('VND uses supplied snapshot only, rounds half up and keeps large exact values', () => {
  assert.equal(referenceVnd('29.00', '25000.00'), '725000')
  assert.equal(referenceVnd('0.01', '50.00'), '1')
  assert.equal(referenceVnd('0.01', '49.99'), '0')
  assert.equal(referenceVnd('9007199254740993.01', '25000.00'), '225179981368524825250')
  for (const rate of [undefined, '0', '-1', '25000.001', 'Infinity', '10000000000000000']) {
    assert.throws(() => referenceVnd('29.00', rate))
  }
})
