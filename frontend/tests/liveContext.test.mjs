import test from 'node:test'
import assert from 'node:assert/strict'
import { invoiceLink, matchesDeployment, referenceCache } from '../src/features/transactions/model/recoveryContext.js'

const manifest = { chainId: 11155111, contracts: { PaymentGateway: { address: '0x' + 'aa'.repeat(20) } } }
const first = '0x' + '11'.repeat(20), second = '0x' + '22'.repeat(20)
test('Checkout links carry canonical chain/gateway/invoice and reject foreign context', () => {
  const link = invoiceLink(manifest, '9007199254740993')
  assert.equal(matchesDeployment(manifest, link), true)
  assert.equal(new URLSearchParams(link.split('?')[1]).get('invoice'), '9007199254740993')
  assert.equal(matchesDeployment(manifest, link.replace('11155111', '31337')), false)
  assert.equal(matchesDeployment(manifest, '#/customer/live?gateway=bad'), false)
})
test('attempt cache isolates wallets/deployments and clearing one keeps the other', () => {
  const map = new Map(), storage = { getItem: k => map.get(k), setItem: (k,v) => map.set(k,v), removeItem: k => map.delete(k) }
  const cache = referenceCache(manifest, storage)
  const row = wallet => ({ wallet, gateway: manifest.contracts.PaymentGateway.address, chainId: manifest.chainId, attemptId: wallet })
  cache.save(row(first)); cache.save(row(second))
  assert.equal(cache.read(first).attemptId, first)
  cache.clear(first)
  assert.equal(cache.read(first), null)
  assert.equal(cache.read(second).attemptId, second)
  assert.equal(referenceCache({ ...manifest, chainId: 31337 }, storage).read(second), null)
})
