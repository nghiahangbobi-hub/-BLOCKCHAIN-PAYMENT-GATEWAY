import assert from 'node:assert/strict'
import test from 'node:test'
import { Interface } from 'ethers'
import { createAllowanceClient, parseAllowance, storedAllowance } from '../src/integrations/web3/allowance.js'
import { checkoutState } from '../src/features/checkout/model/checkoutState.js'
import { UINT256_MAX, rawToMyusd } from '../src/shared/lib/money.js'

const customer = '0x' + '11'.repeat(20)
const gateway = '0x' + '22'.repeat(20)
const token = '0x' + '33'.repeat(20)
const hash = '0x' + 'aa'.repeat(32)
const manifest = { chainId: 11155111, contracts: { MyUSD: { address: token }, PaymentGateway: { address: gateway } } }
const tokenInterface = new Interface([
  'function approve(address spender, uint256 value) returns (bool)',
  'event Approval(address indexed owner, address indexed spender, uint256 value)',
])

function fixture() {
  const calls = []
  const state = { address: customer, allowed: true, current: 25n, receipt: null }
  const client = createAllowanceClient({
    manifest, session: async () => { if (!state.allowed) throw Error('SIWE invalid') },
    wallet: async () => state.address,
    contract: entry => entry.address === token
      ? { interface: tokenInterface, decimals: async () => 2n, allowance: async () => state.current }
      : { myUsd: async () => token },
    provider: {
      async send(method, [tx]) { calls.push({ method, tx }); return hash },
      async getTransactionReceipt() { return state.receipt },
    },
  })
  return { client, calls, state }
}

test('manual allowance accepts a finite positive MyUSD limit with decimal precision', () => {
  assert.equal(parseAllowance(' 500,50 '), 50050n)
  for (const invalid of ['0', '-1', '1.001', '1e3', rawToMyusd(UINT256_MAX)]) {
    assert.throws(() => parseAllowance(invalid))
  }
})

test('explicit approval submits the exact finite cap to MyUSD for this Gateway only', async () => {
  const { client, calls, state } = fixture()
  assert.equal(await client.set(customer, '0.25', () => true), null)
  assert.equal(await client.set(customer, '500', () => false), null)
  state.allowed = false
  await assert.rejects(client.set(customer, '500', () => true), /SIWE invalid/)
  state.allowed = true
  state.address = gateway
  await assert.rejects(client.set(customer, '500', () => true), { code: 'session_mismatch' })
  assert.equal(calls.length, 0)
  state.address = customer
  assert.deepEqual(await client.set(customer, '500', () => true), { txHash: hash, amount: '500' })
  assert.equal(calls.length, 1)
  const [{ tx, method }] = calls
  assert.equal(method, 'eth_sendTransaction')
  assert.deepEqual({ ...tx, data: undefined }, { from: customer, to: token, chainId: '0xaa36a7', data: undefined })
  assert.deepEqual([...tokenInterface.decodeFunctionData('approve', tx.data)], [gateway, 50000n])
})

test('receipt refresh validates the approval event and does not broadcast', async () => {
  const { client, calls, state } = fixture()
  const reference = { txHash: hash, amount: '500.00' }
  assert.equal(await client.check(customer, reference), 'pending')
  state.receipt = { hash, status: 0, logs: [] }
  assert.equal(await client.check(customer, reference), 'failed')
  state.receipt.status = 1
  await assert.rejects(client.check(customer, reference), { code: 'allowance_unverified' })
  state.receipt.logs = [{ address: token, ...tokenInterface.encodeEventLog('Approval', [customer, gateway, 50000n]) }]
  assert.equal(await client.check(customer, reference), 'confirmed')
  assert.equal(calls.length, 0)
})

test('checkout skips invoice approval while the remaining allowance covers the quoted price', () => {
  const state = { authenticated: true, view: { state: 'consistent', invoice: { status: 'Unpaid' },
    allowance: 50000n, balance: 100000n, quote: { paidRaw: '20000' } } }
  assert.equal(checkoutState(state).canPay, true)
  assert.equal(checkoutState(state).canApprove, false)
  assert.equal(checkoutState({ ...state, allowancePending: { txHash: hash } }).canPay, false)
  state.view.allowance = 15000n
  assert.equal(checkoutState(state).canApprove, true)
})

test('restoring a submitted allowance reference is isolated by wallet and chain', () => {
  const values = new Map()
  const storage = { getItem: k => values.get(k), setItem: (k, v) => values.set(k, v), removeItem: k => values.delete(k) }
  const cache = storedAllowance(manifest, storage, customer)
  cache.save({ txHash: hash, amount: '500.00' })
  assert.equal(cache.read().txHash, hash)
  assert.equal(storedAllowance(manifest, storage, gateway).read(), null)
  assert.equal(storedAllowance({ ...manifest, chainId: 31337 }, storage, customer).read(), null)
  cache.clear()
  assert.equal(cache.read(), null)
})
