import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createTransactions, operationsClient } from '../src/integrations/web3/transactions.js'

const manifest = JSON.parse(readFileSync(new URL('../../contracts/ignition/deployments/payments-11155111-sepolia-v1.manifest.json', import.meta.url)))
const wallet = '0x1212121212121212121212121212121212121212'
const hash = `0x${'11'.repeat(32)}`
function fixture() {
  const calls = [], references = []
  const provider = { send: async () => [wallet], getNetwork: async () => ({ chainId: 11155111n }),
    getSigner: async () => ({ isSigner: true }), getCode: async () => '0x01', call() {},
    getBlock: async () => ({ number: 10, hash: `0x${'22'.repeat(32)}` }) }
  const api = async (path, body, method) => {
    calls.push({ path, body, method })
    if (path === 'session') return { wallet, chain_id: 11155111 }
    if (path === 'prepare-create') return {
      snapshot: { ...body, chain_id: 11155111, merchant_address: wallet, exchange_rate: '25000.00' },
      attempt: { ...body, operation: 'create', wallet_address: wallet, chain_id: 11155111, status: 'Pending', tx_hash: null },
    }
    if (path === 'attempts') return { ...body, wallet_address: wallet, chain_id: 11155111, status: 'Pending', tx_hash: null }
    return { status: 'Unknown' }
  }
  const read = value => { const f = async () => value; f.staticCall = f; return f }
  const contractFactory = (address, abi, runner) => runner.isSigner ? Object.fromEntries(
    ['createInvoice', 'approve', 'payInvoice', 'withdrawFunds'].map(method => [method, async (...args) => {
      calls.push({ path: 'SIGN', method, args }); return { hash }
    }])) : {
    myUsd: read(manifest.contracts.MyUSD.address), loyalty: read(manifest.contracts.MyUSDLoyaltyNFT.address), decimals: read(2n),
    getInvoice: read([wallet, 'order', 2900n, 0n, '0x' + '00'.repeat(20), 0n, 0n]),
    quoteInvoice: read([2900n, 0n, 2900n, 0n]), allowance: read(2900n), balanceOf: read(10000n),
  }
  let id = 0
  return { calls, references, provider, api, contractFactory, uuid: () => `id-${++id}`,
    onReference: ref => references.push(ref) }
}
const input = { operation: 'create', wallet, orderId: 'order',
  items: [{ name: 'acc', quantity: '1', unit_price: '29.00' }], total: '29.00' }

test('create commits snapshot and attempt before signing, caches hash before attach and reconciles', async () => {
  const f = fixture()
  await createTransactions({ manifest, ...f }).send(input)
  assert.ok(f.calls.findIndex(c => c.path === 'prepare-create') < f.calls.findIndex(c => c.path === 'SIGN'))
  const attach = f.calls.find(c => c.path.endsWith('/hash'))
  assert.equal(attach.method, 'PUT')
  assert.equal(attach.body.tx_hash, hash)
  assert.equal(f.references.at(-1).txHash, hash)
})

test('explicit create after cancellation retains the original draft ID with a new attempt', async () => {
  const f = fixture()
  await createTransactions({ manifest, ...f }).send({ ...input, existingDraftId: 'original-draft' })
  const prepared = f.calls.find(call => call.path === 'prepare-create').body
  assert.equal(prepared.draft_id, 'original-draft')
  assert.equal(prepared.attempt_id, 'id-1')
  assert.equal(f.references.at(-1).draftId, 'original-draft')
  assert.equal(f.calls.filter(call => call.path === 'SIGN').length, 1)
})

test('auth failure, commit failure and altered snapshot never open signer', async () => {
  for (const failure of ['auth', 'commit', 'snapshot']) {
    const f = fixture(), original = f.api
    f.api = async (path, ...args) => {
      if (path === (failure === 'auth' ? 'session' : 'prepare-create') && failure !== 'snapshot') throw Error('unavailable')
      const value = await original(path, ...args)
      if (path === 'prepare-create' && failure === 'snapshot') value.snapshot.total_amount = '30.00'
      return value
    }
    await assert.rejects(createTransactions({ manifest, ...f }).send(input))
    assert.equal(f.calls.some(c => c.path === 'SIGN'), false)
  }
})

test('changed quote and sufficient allowance never reserve or sign an unnecessary payment', async () => {
  const f = fixture(), flow = createTransactions({ manifest, ...f })
  await assert.rejects(flow.send({ operation: 'pay', wallet, invoiceId: '1', confirmedPaidRaw: '2800' }), { code: 'quote_changed' })
  assert.equal((await flow.send({ operation: 'approve', wallet, invoiceId: '1', confirmedPaidRaw: '2900' })).status, 'allowance_sufficient')
  assert.equal(f.calls.some(c => c.path === 'attempts' || c.path === 'SIGN'), false)
})

test('refresh only reattaches cached hash and requests backend verification; never signs', async () => {
  const f = fixture()
  await createTransactions({ manifest, ...f }).refresh({ wallet, chainId: 11155111,
    gateway: manifest.contracts.PaymentGateway.address, attemptId: 'existing', txHash: hash }, wallet)
  assert.equal(f.calls.some(c => c.path === 'SIGN' || c.path === 'prepare-create' || c.path === 'attempts'), false)
  assert.equal(f.calls.at(-1).path, 'attempts/existing/reconcile')
})

test('operations client uses same-origin cookie and exact PUT hash route', async () => {
  let options
  const api = operationsClient({ fetchImpl: async (url, init) => { options = init; return { ok: true, json: async () => ({}) } } })
  await api('attempts/id/hash', { tx_hash: hash }, 'PUT')
  assert.equal(options.credentials, 'same-origin')
  assert.equal(options.method, 'PUT')
})

test('SIWE Origin rejection is distinct from wallet permissions and never reveals arbitrary error text', async () => {
  for (const [detail, code] of [['Origin is not allowed', 'origin_not_allowed'], ['private diagnostic data', 'api_error']]) {
    const api = operationsClient({ base: '/api/auth', fetchImpl: async () => ({ ok: false, status: 403, json: async () => ({ detail }) }) })
    await assert.rejects(api('challenge', {}), error => error.status === 403 && error.code === code && !error.message.includes(detail))
  }
})

test('pay and approve sign only after their persisted attempts; no automatic pay after approve', async () => {
  for (const operation of ['pay', 'approve']) {
    const f = fixture(), original = f.contractFactory
    if (operation === 'approve') f.contractFactory = (...args) => {
      const contract = original(...args)
      if (!args[2].isSigner) contract.allowance = async () => 0n
      return contract
    }
    await createTransactions({ manifest, ...f }).send({ operation, wallet, invoiceId: '1', confirmedPaidRaw: '2900' })
    assert.ok(f.calls.findIndex(c => c.path === 'attempts') < f.calls.findIndex(c => c.path === 'SIGN'))
    assert.deepEqual(f.calls.filter(c => c.path === 'SIGN').map(c => c.method), [operation === 'pay' ? 'payInvoice' : 'approve'])
  }
})

test('wallet changes after commit stop signing but keep recovery reference', async () => {
  const f = fixture()
  let read = 0
  f.provider.send = async () => [++read === 1 ? wallet : '0x' + '34'.repeat(20)]
  await assert.rejects(createTransactions({ manifest, ...f }).send(input))
  assert.equal(f.references.length, 2)
  assert.equal(f.calls.some(c => c.path === 'SIGN'), false)
})

test('lost prepare response keeps stable IDs for lookup without opening wallet', async () => {
  const f = fixture(), original = f.api
  f.api = async (path, ...args) => {
    if (path === 'prepare-create') throw Error('lost response after commit')
    return original(path, ...args)
  }
  await assert.rejects(createTransactions({ manifest, ...f }).send(input))
  assert.equal(f.references[0].phase, 'preparing')
  assert.ok(f.references[0].draftId)
  assert.ok(f.references[0].attemptId)
  assert.equal(f.calls.some(c => c.path === 'SIGN'), false)
})

test('wallet rejection is reported as metadata and never retried or declared chain failure', async () => {
  const f = fixture(), original = f.contractFactory
  f.contractFactory = (...args) => args[2].isSigner ? { createInvoice: async () => { throw Object.assign(Error('rejected'), { code: 'ACTION_REJECTED' }) } } : original(...args)
  await assert.rejects(createTransactions({ manifest, ...f }).send(input))
  assert.equal(f.references.at(-1).phase, 'wallet_rejected')
  assert.ok(f.calls.some(c => c.path.endsWith('/wallet-rejection')))
  assert.equal(f.calls.some(c => c.path.endsWith('/hash')), false)
})
