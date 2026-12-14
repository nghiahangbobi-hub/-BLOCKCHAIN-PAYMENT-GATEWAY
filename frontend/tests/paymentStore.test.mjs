import test from 'node:test'
import assert from 'node:assert/strict'
import { createPaymentStore } from '../src/app/runtime/createPaymentStore.js'
import { referenceCache } from '../src/features/transactions/model/recoveryContext.js'
import { showRecovery } from '../src/features/transactions/model/transactionModel.js'

const wallet = '0x' + '11'.repeat(20)
const gateway = '0x' + 'aa'.repeat(20)
const deployment = { chainId: 11155111, contracts: { PaymentGateway: { address: gateway } } }
const flush = () => new Promise(resolve => setImmediate(resolve))

test('reconnecting clears prior asset and Merchant snapshots before another read', async () => {
  const { store, client } = fixture()
  client.assets = async () => ({ myusd: '2900', allowance: '0', ethWei: '1', nftCount: '1' })
  await store.actions.connect()
  await store.actions.readAssets()
  assert.equal(store.getSnapshot().assets.myusd, '2900')
  await store.actions.connect()
  assert.equal(store.getSnapshot().assets, null)
  assert.equal(store.getSnapshot().merchantLoaded, false)
})

test('public invoice without a wallet never authenticates or opens a signer', async () => {
  const invoice = { invoiceId: '2', status: 'Unpaid' }
  const store = createPaymentStore({ ethereum: null, deployment,
    createApi: () => { throw Error('Wallet must not be used') },
    readPublicInvoice: async () => invoice })
  await store.actions.readInvoice('2')
  assert.deepEqual(store.getSnapshot().view, { state: 'public', invoice })
  assert.equal(store.getSnapshot().authenticated, false)
  await store.actions.transact('pay')
  assert.equal(store.getSnapshot().authenticated, false)
})

test('a no-wallet checkout reads again after the development lifecycle restarts', async () => {
  const store = createPaymentStore({ ethereum: null, deployment,
    createApi: () => { throw Error('No wallet') },
    readPublicInvoice: async id => ({ invoiceId: id, status: 'Unpaid' }) })
  store.actions.selectRoute({ role: 'customer', page: 'checkout', invoiceId: '2', hash: '#/customer/checkout?invoice=2' })
  store.start(); store.stop(); store.start()
  await flush()
  assert.equal(store.getSnapshot().view.invoice.invoiceId, '2')
  store.stop()
})

test('verified cancellation restores the immutable draft without signing or re-sending', async () => {
  const { store, client, calls } = fixture()
  await store.actions.connect()
  const row = { attempt_id: 'rejected-create', operation: 'create', wallet_address: wallet,
    chain_id: deployment.chainId, gateway_address: gateway, status: 'Unknown', error_category: 'wallet_rejected_unverified' }
  store.actions.chooseAttempt(row)
  const snapshot = { order_id: 'original-order', items: [{ name: 'Original item', quantity: '1', unit_price: '29.00' }] }
  client.api = async path => {
    assert.equal(path, 'attempts/rejected-create/cancel-create')
    return { attempt: { ...row, status: 'Rejected', error_category: 'create_cancelled_before_hash' }, snapshot }
  }
  await store.actions.cancelCreate()
  assert.equal(store.getSnapshot().reference, null)
  assert.equal(store.getSnapshot().draft.orderId, 'original-order')
  assert.equal(store.getSnapshot().draft.items[0].unitPrice, '29.00')
  assert.equal(calls.filter(row => row[0] === 'send').length, 0)
})

test('conflicting cancellation retains the attempt and cannot unlock a second create', async () => {
  const { store, client, calls } = fixture()
  await store.actions.connect()
  store.actions.chooseAttempt({ attempt_id: 'a', operation: 'create', wallet_address: wallet,
    chain_id: deployment.chainId, gateway_address: gateway, status: 'Unknown' })
  client.api = async () => { throw Object.assign(Error(), { status: 409 }) }
  await store.actions.cancelCreate()
  assert.equal(store.getSnapshot().reference.attemptId, 'a')
  await store.actions.transact('create')
  assert.equal(calls.filter(row => row[0] === 'send').length, 0)
})

test('successful create clears the editor while retaining the verified invoice reference', async () => {
  const { store } = fixture({ result: { operation: 'create', status: 'Success', invoice_id: '3', wallet_address: wallet, attempt_id: 'attempt-1' } })
  await store.actions.connect()
  store.actions.updateDraft({ orderId: 'old-order', draftId: 'saved-draft', items: [] })
  await store.actions.transact('create', { orderId: 'old-order', items: [], total: '29.00' })
  assert.equal(store.getSnapshot().draft.orderId, '')
  assert.equal(store.getSnapshot().draft.draftId, undefined)
  assert.equal(store.getSnapshot().createdInvoice.invoiceId, '3')
})
const observation = (id, status = 'Unpaid') => ({ state: 'consistent', invoice: { invoiceId: id, status, originalAmount: '29.00', paidAmount: status === 'Unpaid' ? null : '29.00' } })
function fixture(options = {}) {
  const calls = [], listeners = {}, memory = new Map()
  const ethereum = { on: (event, handler) => { listeners[event] = handler }, removeListener: event => { delete listeners[event] } }
  const client = {
    wallet: async request => { calls.push(['wallet', request]); return wallet },
    provider: { getBalance: async () => 1n },
    session: async () => { calls.push(['session']); if (options.noAuth) throw Object.assign(Error(), { status: 401 }); return { wallet, chain_id: 11155111 } },
    merchant: async () => { calls.push(['merchant']); return { invoices: [], unresolved: [] } },
    unresolved: async () => { calls.push(['unresolved']); return [] },
    checkout: options.checkout ?? (async id => { calls.push(['checkout', id]); return observation(id) }),
    api: async () => ({}),
    transactions: callback => ({ send: async args => { calls.push(['send', args.operation]); callback({ wallet, chainId: 11155111, gateway, attemptId: 'attempt-1', operation: args.operation }); return options.result ?? { status: 'Success', invoice_id: '1' } },
      refresh: async () => { calls.push(['refresh']); return { status: 'Unknown', invoice_id: '1' } } }),
    nfts: async () => ({ count: '0', discountBps: 0, tokens: [] }),
  }
  const store = createPaymentStore({ createApi: () => client, signOut: async () => { calls.push(['logout']) }, ethereum, deployment,
    readPublicInvoice: options.readPublicInvoice,
    storage: { getItem: key => memory.get(key), setItem: (key, value) => memory.set(key, value), removeItem: key => memory.delete(key) } })
  return { store, calls, listeners, memory, client }
}
test('background invoice probe updates confirmed status without signing and discards old routes', async () => {
  let status = 'Unpaid', finish
  const { store, calls, client } = fixture({ readPublicInvoice: id => {
    if (status === 'pending') return new Promise(resolve => { finish = resolve })
    return Promise.resolve({ invoiceId: id, status })
  } })
  client.checkout = async id => { calls.push(['checkout', id]); return observation(id, status) }
  const checkout = id => store.actions.selectRoute({ role: 'customer', page: 'checkout', invoiceId: id, hash: '#/customer/checkout?invoice=' + id })
  await store.actions.connect()
  checkout('1')
  await flush()
  await store.actions.refreshInvoice()
  assert.deepEqual(calls.filter(([kind]) => kind === 'checkout'), [['checkout', '1']])
  status = 'Paid'
  await store.actions.refreshInvoice()
  assert.equal(store.getSnapshot().view.invoice.status, 'Paid')
  status = 'pending'
  const old = store.actions.refreshInvoice()
  store.actions.selectRoute({ role: 'customer', page: 'orders', hash: '#/customer/orders' })
  finish({ invoiceId: '1', status: 'Withdrawn' })
  await old
  assert.equal(store.getSnapshot().view, null)
  assert.deepEqual(calls.filter(([kind]) => kind === 'checkout'), [['checkout', '1'], ['checkout', '1']])
  assert.ok(calls.every(([kind]) => kind !== 'send'))
})
test('Customer session reads recovery only, never Merchant invoices; role navigation retains verified session', async () => {
  const { store, calls } = fixture()
  await store.actions.connect()
  assert.equal(store.getSnapshot().authenticated, true)
  assert.equal(calls.filter(row => row[0] === 'merchant').length, 0)
  store.actions.selectRoute({ role: 'merchant', page: 'invoices', hash: '#/merchant/invoices' })
  await flush()
  assert.equal(calls.filter(row => row[0] === 'merchant').length, 1)
  store.actions.selectRoute({ role: 'customer', page: 'account', hash: '#/customer/account' })
  assert.equal(store.getSnapshot().wallet.address, wallet)
  assert.equal(store.getSnapshot().authenticated, true)
  assert.equal(calls.filter(row => row[0] === 'send').length, 0)
})
test('missing auth never enables writes, and passive session restore never requests permission', async () => {
  const { store, calls } = fixture({ noAuth: true })
  store.start(); await flush()
  assert.deepEqual(calls.find(row => row[0] === 'wallet'), ['wallet', false])
  assert.equal(store.getSnapshot().authenticated, false)
  assert.equal(store.getSnapshot().wallet.address, wallet)
  await store.actions.transact('create', { items: [] })
  assert.equal(calls.filter(row => row[0] === 'send').length, 0)
  assert.equal(calls.filter(row => row[0] === 'merchant').length, 0)
  store.stop()
})
test('wallet/network events clear private rows, quote and UI draft; late invoice response is discarded', async () => {
  let release
  const { store, listeners } = fixture({ checkout: id => new Promise(resolve => { release = () => resolve(observation(id, 'Paid')) }) })
  store.start(); await flush()
  store.actions.updateDraft({ orderId: 'private-order', items: [] })
  const read = store.actions.readInvoice('1')
  await flush(); listeners.accountsChanged()
  release(); await read
  const state = store.getSnapshot()
  assert.equal(state.wallet, null); assert.equal(state.authenticated, false)
  assert.equal(state.view, null); assert.equal(state.snapshot, null)
  assert.equal(state.draft.orderId, ''); assert.deepEqual(state.invoices, [])
  store.stop()
})
test('switching accounts connects the new address and waits for explicit SIWE', async () => {
  const { store, calls, client, listeners, memory } = fixture()
  const newWallet = '0x' + '34'.repeat(20)
  memory.set(`bpg-attempt:11155111:${gateway}:${newWallet}`, JSON.stringify({
    wallet: newWallet, gateway, chainId: 11155111, attemptId: 'previous-attempt',
  }))
  store.start()
  await flush()
  assert.equal(store.getSnapshot().authenticated, true)
  store.actions.updateDraft({ orderId: 'private', items: [] })
  let signatures = 0
  client.wallet = async request => { assert.equal(request, false); return newWallet }
  client.signIn = async address => {
    assert.equal(address, newWallet)
    signatures++
    return { wallet: newWallet, chain_id: 11155111 }
  }
  const checks = calls.filter(([kind]) => kind === 'session').length
  listeners.accountsChanged([newWallet])
  assert.equal(store.getSnapshot().authenticated, false)
  assert.equal(store.getSnapshot().draft.orderId, '')
  await flush()
  assert.equal(store.getSnapshot().wallet.address, newWallet)
  assert.equal(store.getSnapshot().reference, null)
  assert.deepEqual(store.getSnapshot().walletChange, { reason: 'account', hadSession: true })
  assert.equal(calls.filter(([kind]) => kind === 'session').length, checks)
  assert.equal(signatures, 0)
  await store.actions.authenticate()
  assert.equal(store.getSnapshot().authenticated, true)
  assert.equal(store.getSnapshot().walletChange, null)
  assert.equal(store.getSnapshot().reference.attemptId, 'previous-attempt')
  assert.equal(signatures, 1)
  store.stop()
})
test('changing route during a read queues only the latest invoice and suppresses stale data', async () => {
  let release
  const readIds = []
  const { store } = fixture({ checkout: async id => {
    readIds.push(id)
    if (id === '1') await new Promise(resolve => { release = resolve })
    return observation(id)
  } })
  const first = store.actions.readInvoice('1')
  store.actions.readInvoice('2')
  assert.equal(store.getSnapshot().view, null)
  release(); await first; await flush()
  assert.deepEqual(readIds, ['1', '2'])
  assert.equal(store.getSnapshot().view.invoice.invoiceId, '2')
})
test('failed withdrawal does not overwrite an independently verified Paid invoice', async () => {
  const { store } = fixture({ checkout: async id => observation(id, 'Paid'), result: { status: 'Failed', invoice_id: '1' } })
  await store.actions.connect(); await store.actions.readInvoice('1')
  await store.actions.transact('withdraw')
  assert.equal(store.getSnapshot().attempt.status, 'Failed')
  assert.equal(store.getSnapshot().view.invoice.status, 'Paid')
  assert.equal(store.getSnapshot().view.invoice.paidAmount, '29.00')
})
test('backend recovery reads only and keeps Unknown blocked across page changes', async () => {
  const { store, calls } = fixture()
  await store.actions.connect()
  store.actions.chooseAttempt({ attempt_id: 'attempt-1', invoice_id: '1', chain_id: 11155111, gateway_address: gateway, wallet_address: wallet, operation: 'pay', status: 'Unknown' })
  store.actions.selectRoute({ role: 'customer', page: 'history', hash: '#/customer/history' })
  await store.actions.recover()
  assert.equal(store.getSnapshot().attempt.status, 'Unknown')
  assert.ok(store.getSnapshot().reference)
  assert.equal(calls.filter(row => row[0] === 'send').length, 0)
  assert.equal(calls.filter(row => row[0] === 'refresh').length, 1)
})
for (const [role, operation] of [['customer', 'pay'], ['merchant', 'withdraw']]) {
  test(`restoring a verified ${operation} clears its cached recovery reference`, async () => {
    const { store, client, memory, calls } = fixture()
    const cache = referenceCache(deployment, {
      getItem: key => memory.get(key), setItem: (key, value) => memory.set(key, value),
      removeItem: key => memory.delete(key),
    })
    cache.save({ attemptId: 'settled', operation, invoiceId: '6',
      wallet, chainId: deployment.chainId, gateway })
    client.api = async (path, body) => {
      assert.equal(path, 'attempts/settled/recovery')
      assert.equal(body, undefined)
      return { attempt: { attempt_id: 'settled', operation, status: 'Success' } }
    }
    store.actions.selectRoute({ role, page: 'orders', hash: `#/${role}/orders` })
    await store.actions.connect()
    const { reference, unresolved, attempt } = store.getSnapshot()
    assert.equal(cache.read(wallet), null)
    assert.equal(showRecovery(reference, unresolved, attempt), false)
    assert.equal(calls.filter(([kind]) => ['send', 'refresh'].includes(kind)).length, 0)
  })
}

test('restoring recovery keeps a cached attempt when verification is temporarily unavailable', async () => {
  const { store, client } = fixture()
  store.actions.chooseAttempt({ attempt_id: 'still-open', invoice_id: '1',
    chain_id: deployment.chainId, gateway_address: gateway, wallet_address: wallet, operation: 'pay' })
  client.api = async () => { throw Object.assign(Error(), { status: 503 }) }
  await store.actions.connect()
  assert.equal(store.getSnapshot().reference.attemptId, 'still-open')
})

test('local disconnect clears the UI without claiming to revoke a server session', async () => {
  const { store, calls } = fixture()
  await store.actions.connect(); store.actions.clearLocalSession()
  assert.equal(store.getSnapshot().authenticated, false)
  assert.equal(store.getSnapshot().wallet, null)
  assert.equal(calls.filter(row => row[0] === 'send').length, 0)
})

test('SIWE requires an explicit action, rejected signing cannot authenticate, and logout revokes remotely', async () => {
  const { store, calls, client } = fixture({ noAuth: true })
  await store.actions.connect()
  client.signIn = async () => { calls.push(['signIn']); throw Object.assign(Error(), { code: 'ACTION_REJECTED' }) }
  assert.equal(calls.filter(row => row[0] === 'signIn').length, 0)
  await store.actions.authenticate()
  assert.equal(store.getSnapshot().authenticated, false)
  client.signIn = async () => ({ wallet, chain_id: 11155111 })
  await store.actions.authenticate()
  assert.equal(store.getSnapshot().authenticated, true)
  await store.actions.logout()
  assert.equal(store.getSnapshot().authenticated, false)
  assert.equal(calls.filter(row => row[0] === 'logout').length, 1)
  assert.equal(calls.filter(row => row[0] === 'send').length, 0)
})

test('document reads check the session and discard responses after logout or wallet changes', async () => {
  const { store, client, listeners } = fixture()
  store.start(); await flush()
  let release
  const read = store.actions.withDocumentSession(() => new Promise(resolve => { release = resolve }))
  await flush(); await store.actions.logout(); release({ private: true })
  assert.equal(await read, undefined)
  await store.actions.connect()
  const late = store.actions.withDocumentSession(() => new Promise(resolve => { release = resolve }))
  await flush(); listeners.accountsChanged(); release({ private: true })
  assert.equal(await late, undefined)
  await store.actions.connect()
  assert.equal(store.getSnapshot().authenticated, false)
  client.signIn = async () => ({ wallet, chain_id: 11155111 })
  await store.actions.authenticate()
  client.session = async () => { throw Object.assign(Error(), { status: 401 }) }
  await assert.rejects(store.actions.withDocumentSession(() => assert.fail('must not read resource')), { status: 401 })
  assert.equal(store.getSnapshot().authenticated, false)
  store.stop()
})

test('catalog navigation never reads an invoice or sends a transaction', async () => {
  const { store, calls } = fixture()
  for (const page of ['home', 'catalog', 'product']) store.actions.selectRoute({ role: 'customer', page, hash: '#/customer/' + page })
  await flush()
  assert.equal(calls.length, 0)
})

test('an already expired server session cannot enable private operations', async () => {
  const { store, client } = fixture()
  client.session = async () => ({ wallet, chain_id: 11155111, expires_at: '2000-01-01T00:00:00Z' })
  await store.actions.connect()
  assert.equal(store.getSnapshot().authenticated, false)
})

test('price change survives automatic read and never resubmits the transaction', async () => {
  const { store, client, calls } = fixture()
  await store.actions.connect()
  await store.actions.readInvoice('8')
  let submissions = 0
  client.transactions = () => ({ send: async () => {
    submissions++
    throw Object.assign(Error('private'), { code: 'quote_changed' })
  } })
  await store.actions.transact('pay', undefined, '2900')
  await flush()
  assert.equal(submissions, 1)
  assert.equal(calls.filter(([key]) => key === 'checkout').length, 2)
  assert.equal(store.getSnapshot().issue.code, 'quote_changed')
  assert.equal(store.getSnapshot().issue.invoiceId, '8')
  await store.actions.readInvoice('9')
  assert.equal(store.getSnapshot().issue, null)
})

test('a late failure cannot replace a newer invoice with an error screen', async () => {
  let rejectRead
  const { store } = fixture({ checkout: id => id === '8'
    ? new Promise((_, reject) => { rejectRead = reject }) : observation(id) })
  const first = store.actions.readInvoice('8')
  await store.actions.readInvoice('9')
  rejectRead(Object.assign(Error(), { code: 'invoice_not_found' }))
  await first
  await flush()
  assert.equal(store.getSnapshot().view.invoice.invoiceId, '9')
  assert.equal(store.getSnapshot().issue, null)
})

test('only an explicit consistent invoice refresh dismisses the failure on that invoice', async () => {
  const { store, calls } = fixture({ result: { operation: 'pay', status: 'Failed', invoice_id: '7', attempt_id: 'attempt-1' } })
  await store.actions.connect()
  await store.actions.readInvoice('7')
  await store.actions.transact('pay')
  assert.equal(store.getSnapshot().attempt.status, 'Failed')
  await store.actions.readInvoice('2')
  assert.equal(store.getSnapshot().attempt.status, 'Failed')
  await store.actions.readInvoice('7')
  assert.equal(store.getSnapshot().attempt, null)
  assert.equal(calls.filter(([name]) => name === 'send').length, 1)
})

test('navigation drops stale wallet errors, including a late rejection, without dropping recovery', async () => {
  const { store, client } = fixture()
  const navigate = page => store.actions.selectRoute({ role: 'customer', page, hash: '#/customer/' + page })
  navigate('home')
  client.wallet = async () => { throw Object.assign(Error(), { code: 'missing_wallet' }) }
  await store.actions.connect()
  assert.equal(store.getSnapshot().issue.code, 'missing_wallet')
  navigate('catalog')
  assert.equal(store.getSnapshot().message, null)
  const pending = store.actions.connect()
  navigate('home')
  await pending
  assert.equal(store.getSnapshot().issue, null)
  store.actions.chooseAttempt({ operation: 'pay', attempt_id: 'pending', wallet_address: wallet, chain_id: deployment.chainId, gateway_address: gateway })
  navigate('orders')
  assert.equal(store.getSnapshot().reference.attemptId, 'pending')
})
