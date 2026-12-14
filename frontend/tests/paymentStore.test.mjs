import test from 'node:test'
import assert from 'node:assert/strict'
import { createPaymentStore } from '../src/app/runtime/createPaymentStore.js'
import { referenceCache } from '../src/features/transactions/model/recoveryContext.js'
import { showRecovery } from '../src/features/transactions/model/transactionModel.js'

const wallet = '0x' + '11'.repeat(20)
const gateway = '0x' + 'aa'.repeat(20)
const deployment = { chainId: 11155111, contracts: { PaymentGateway: { address: gateway }, MyUSD: { address: '0x' + 'bb'.repeat(20) } } }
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

for (const operation of ['create', 'approve', 'pay', 'withdraw']) {
  test(`automatic ${operation} verification refreshes state without signing a second transaction`, async () => {
    const { store, client, calls } = fixture()
    const row = { operation, attempt_id: 'pending', wallet_address: wallet, draft_id: 'draft', invoice_id: '7', status: 'Pending' }
    let status = 'Pending', sends = 0, checks = 0
    client.transactions = callback => ({ send: async () => {
      sends++
      callback({ wallet, gateway, chainId: 11155111, operation, attemptId: 'pending', txHash: '0x' + 'ab'.repeat(32) })
      return row
    }, refresh: async reference => { assert.equal(reference.attemptId, 'pending'); checks++; return { ...row, status } } })
    client.checkout = async id => observation(id, status === 'Success' ? operation === 'withdraw' ? 'Withdrawn' : 'Paid' : 'Unpaid')
    client.assets = async () => ({ myusd: '1000', ethWei: '1', allowance: '500', nftCount: operation === 'pay' ? '1' : '0' })
    await store.actions.connect()
    await store.actions.readInvoice('7')
    store.actions.setWorkflowGame('gta6')
    await store.actions.transact(operation, { items: [], total: '29.00' })
    assert.equal(store.getSnapshot().workflow.state, 'pending')
    assert.equal(store.getSnapshot().workflow.game, 'gta6')
    store.actions.dismissWorkflow()
    await store.actions.followPending()
    assert.equal(store.getSnapshot().workflowHidden, true)
    assert.equal(sends, 1)
    status = 'Success'
    await store.actions.followPending()
    const state = store.getSnapshot()
    assert.equal(checks, 2)
    assert.equal(sends, 1)
    assert.equal(state.workflow, null)
    assert.equal(state.reference, null)
    assert.equal(state.revision, 1)
    assert.equal(state.assets.myusd, '1000')
    assert.equal(state.view.invoice.status, operation === 'withdraw' ? 'Withdrawn' : 'Paid')
    if (operation === 'create') assert.equal(state.createdInvoice.draftId, 'draft')
    assert.equal(calls.filter(([kind]) => kind === 'send').length, 0)
  })
}

test('verification errors keep the reference, stop automatic retries and permit an explicit read-only recovery', async () => {
  const { store, client } = fixture()
  let checks = 0
  client.transactions = () => ({ refresh: async () => { checks++; throw Object.assign(Error('private URL'), { code: 'rpc_timeout' }) } })
  await store.actions.connect()
  store.actions.chooseAttempt({ operation: 'pay', attempt_id: 'pending', wallet_address: wallet, gateway_address: gateway, chain_id: 11155111, invoice_id: '7', status: 'Unknown' })
  await store.actions.followPending()
  assert.equal(store.getSnapshot().workflow.state, 'error')
  assert.equal(store.getSnapshot().workflow.error, 'rpc_timeout')
  assert.equal(store.getSnapshot().reference.attemptId, 'pending')
  await store.actions.followPending()
  assert.equal(checks, 1)
  client.transactions = () => ({ refresh: async () => ({ status: 'Success', operation: 'pay', attempt_id: 'pending', invoice_id: '7' }) })
  await store.actions.recover()
  assert.equal(store.getSnapshot().workflow, null)
  assert.equal(store.getSnapshot().reference, null)
})

test('API mutations publish one invalidation, reject double clicks and discard a completion after logout', async () => {
  const { store } = fixture()
  await store.actions.connect()
  let release, writes = 0
  const first = store.actions.perform(() => { writes++; return new Promise(resolve => { release = resolve }) }, { game: 'tft', label: 'Purchase' })
  assert.equal(store.getSnapshot().workflow.game, 'tft')
  assert.equal(await store.actions.perform(() => { writes++ }), undefined)
  release({ order: '1' })
  assert.deepEqual(await first, { order: '1' })
  assert.equal(writes, 1)
  assert.equal(store.getSnapshot().revision, 1)
  const late = store.actions.perform(() => new Promise(resolve => { release = resolve }))
  await store.actions.logout()
  release({ private: true })
  assert.equal(await late, undefined)
  assert.equal(store.getSnapshot().workflow, null)
})

test('an API conflict displays a safe recoverable popup and never embeds backend details', async () => {
  const { store } = fixture()
  await store.actions.connect()
  await assert.rejects(store.actions.perform(() => { throw Object.assign(Error('secret debug text'), { status: 409 }) }))
  assert.equal(store.getSnapshot().workflow.error, 'conflict')
  assert.ok(!JSON.stringify(store.getSnapshot().workflow).includes('secret'))
})

test('a rejected SIWE Origin does not claim that the Merchant wallet lacks permissions', async () => {
  const { store, client } = fixture()
  await store.actions.connect()
  client.signIn = async () => { throw Object.assign(Error(), { status: 403, code: 'origin_not_allowed' }) }
  await store.actions.authenticate()
  assert.equal(store.getSnapshot().workflow.error, 'origin_not_allowed')
})

test('a definitive prepare conflict clears only an unbroadcast reference; a hash attachment conflict retains it', async () => {
  for (const sent of [false, true]) {
    const { store, client } = fixture()
    client.transactions = callback => ({ send: async () => {
      callback({ wallet, gateway, chainId: 11155111, attemptId: 'new-attempt', operation: 'create',
        ...(sent ? { txHash: '0x' + 'ab'.repeat(32) } : { phase: 'preparing' }) })
      throw Object.assign(Error(), { status: 409 })
    } })
    await store.actions.connect()
    await store.actions.transact('create', { items: [], total: '29.00' })
    assert.equal(Boolean(store.getSnapshot().reference), sent)
    assert.equal(store.getSnapshot().workflow.error, 'conflict')
  }
})

test('allowance confirmation refreshes the actual remaining limit automatically without another approval', async () => {
  const { store, client } = fixture()
  let writes = 0, status = 'pending'
  client.allowance = () => ({ set: async () => { writes++; return { txHash: '0x' + 'ab'.repeat(32), amount: '500.00' } }, check: async () => status })
  client.assets = async () => ({ myusd: '10000', ethWei: '1', allowance: '50000', nftCount: '0' })
  await store.actions.connect()
  await store.actions.setAllowance('500.00')
  assert.equal(store.getSnapshot().workflow.state, 'pending')
  await store.actions.followPending()
  assert.equal(store.getSnapshot().workflow.state, 'pending')
  status = 'confirmed'
  await store.actions.followPending()
  assert.equal(writes, 1)
  assert.equal(store.getSnapshot().allowancePending, null)
  assert.equal(store.getSnapshot().assets.allowance, '50000')
  assert.equal(store.getSnapshot().workflow, null)
})

test('changing wallets during automatic verification drops the old result and popup', async () => {
  const { store, client, listeners } = fixture()
  let release
  store.start(); await flush()
  store.actions.chooseAttempt({ operation: 'pay', attempt_id: 'old', invoice_id: '7', wallet_address: wallet, gateway_address: gateway, chain_id: 11155111, status: 'Unknown' })
  client.transactions = () => ({ refresh: () => new Promise(resolve => { release = resolve }) })
  const pending = store.actions.followPending()
  listeners.accountsChanged([])
  release({ status: 'Success', operation: 'pay', attempt_id: 'old', invoice_id: '7' })
  await pending
  assert.equal(store.getSnapshot().wallet, null)
  assert.equal(store.getSnapshot().workflow, null)
  assert.equal(store.getSnapshot().attempt, null)
  assert.equal(store.getSnapshot().revision, 0)
  store.stop()
})

test('confirmed payment with a failed display refresh never restores the old payable quote or waits for NFT metadata', async () => {
  const { store, client } = fixture({ result: { operation: 'pay', status: 'Success', attempt_id: 'attempt-1', invoice_id: '7' } })
  await store.actions.connect()
  await store.actions.readInvoice('7')
  client.checkout = async () => { throw Object.assign(Error(), { code: 'rpc_timeout' }) }
  client.nfts = () => assert.fail('NFT metadata must not block a verified payment')
  await store.actions.transact('pay')
  assert.equal(store.getSnapshot().reference, null)
  assert.equal(store.getSnapshot().view, null)
  assert.equal(store.getSnapshot().workflow, null)
  assert.equal(store.getSnapshot().attempt.status, 'Success')
})

test('a late asset refresh cannot republish private data after SIWE expires', async () => {
  const { store, client } = fixture({ result: { operation: 'pay', status: 'Success', attempt_id: 'attempt-1', invoice_id: '7' } })
  await store.actions.connect()
  await store.actions.readInvoice('7')
  let release
  client.assets = () => new Promise(resolve => { release = resolve })
  const payment = store.actions.transact('pay')
  await flush()
  client.session = async () => { throw Object.assign(Error(), { status: 401 }) }
  await assert.rejects(store.actions.withDocumentSession(() => assert.fail('No private read after expiry')))
  release({ myusd: 'private', ethWei: '1' })
  await payment
  assert.equal(store.getSnapshot().authenticated, false)
  assert.equal(store.getSnapshot().assets, null)
  assert.equal(store.getSnapshot().workflow, null)
  assert.equal(store.getSnapshot().sessionNotice.reason, 'expired')
})

test('verified create publishes its JSON as the authenticated Merchant without opening invoice detail', async () => {
  const { store, client } = fixture({ result: { operation: 'create', status: 'Success', invoice_id: '10', attempt_id: 'attempt-1', wallet_address: wallet } })
  let uploads = 0
  client.publishInvoice = async (id, address) => { uploads++; assert.equal(id, '10'); assert.equal(address, wallet); return { cid: 'stored' } }
  await store.actions.connect()
  await store.actions.transact('create', { items: [], total: '29.00' })
  await flush()
  assert.equal(uploads, 1)
  assert.equal(store.getSnapshot().invoicePublication.status, 'ready')
  assert.equal(store.getSnapshot().documentRevision, 1)
  assert.equal(store.getSnapshot().workflow, null)
})

test('failed JSON publication never changes verified create success and late upload results are discarded after logout', async () => {
  const { store, client } = fixture({ result: { operation: 'create', status: 'Success', invoice_id: '10', attempt_id: 'attempt-1', wallet_address: wallet } })
  client.publishInvoice = async () => { throw Object.assign(Error(), { status: 503 }) }
  await store.actions.connect()
  await store.actions.transact('create', { items: [], total: '29.00' })
  await flush()
  assert.equal(store.getSnapshot().attempt.status, 'Success')
  assert.equal(store.getSnapshot().invoicePublication.status, 'error')
  assert.equal(store.getSnapshot().workflow, null)
  let release
  client.publishInvoice = () => new Promise(resolve => { release = resolve })
  await store.actions.transact('create', { items: [], total: '29.00' })
  await store.actions.logout()
  release({ cid: 'late' }); await flush()
  assert.equal(store.getSnapshot().invoicePublication, null)
  assert.equal(store.getSnapshot().documentRevision, 0)
})

test('each wallet switch produces a dismissible notice without requesting a signature', async () => {
  const { store, client, listeners, calls } = fixture()
  store.start(); await flush()
  const other = '0x' + '34'.repeat(20)
  client.wallet = async () => other
  listeners.accountsChanged([other])
  await flush()
  const first = store.getSnapshot().sessionNotice
  assert.equal(first.reason, 'account')
  assert.equal(store.getSnapshot().authenticated, false)
  store.actions.dismissSessionNotice()
  store.actions.selectRoute({ role: 'customer', page: 'account' })
  await flush()
  assert.equal(store.getSnapshot().sessionNotice, null)
  client.wallet = async () => wallet
  listeners.accountsChanged([wallet]); await flush()
  assert.ok(store.getSnapshot().sessionNotice.id > first.id)
  assert.equal(calls.filter(([kind, request]) => kind === 'wallet' && request).length, 0)
  assert.equal(calls.filter(([kind]) => kind === 'send').length, 0)
  store.stop()
})

test('an expired session opens one notice, repeated unauthorized reads do not reopen it', async () => {
  const { store, client } = fixture()
  await store.actions.connect()
  client.session = async () => { throw Object.assign(Error(), { status: 401 }) }
  await store.actions.checkSession()
  assert.equal(store.getSnapshot().authenticated, false)
  assert.equal(store.getSnapshot().sessionNotice.reason, 'expired')
  store.actions.dismissSessionNotice()
  await store.actions.checkSession()
  assert.equal(store.getSnapshot().sessionNotice, null)
})

test('session expiry timer clears private data and shows its notice', async () => {
  const { store, client } = fixture()
  client.session = async () => ({ wallet, chain_id: 11155111, expires_at: new Date(Date.now() + 100).toISOString() })
  await store.actions.connect()
  assert.equal(store.getSnapshot().authenticated, true)
  await new Promise(resolve => setTimeout(resolve, 140))
  assert.equal(store.getSnapshot().authenticated, false)
  assert.equal(store.getSnapshot().sessionNotice.reason, 'expired')
  assert.equal(store.getSnapshot().assets, null)
  assert.deepEqual(store.getSnapshot().invoices, [])
  store.stop()
})

for (const operation of ['create', 'approve', 'pay', 'withdraw']) {
  test(`successful ${operation} clears its reference and recovery display immediately`, async () => {
    const { store, memory } = fixture({ result: { attempt_id: 'attempt-1', operation, status: 'Success', invoice_id: '1', wallet_address: wallet } })
    await store.actions.connect()
    await store.actions.transact(operation, { items: [], total: '29.00' })
    const { reference, unresolved, attempt } = store.getSnapshot()
    assert.equal(reference, null)
    assert.equal(memory.size, 0)
    assert.equal(showRecovery(reference, unresolved, attempt), false)
  })
}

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

function missingPreparationFixture({ reference: update = {}, index = {}, invoice = {}, status = 404 } = {}) {
  const f = fixture()
  const cache = referenceCache(deployment, {
    getItem: key => f.memory.get(key), setItem: (key, value) => f.memory.set(key, value), removeItem: key => f.memory.delete(key),
  })
  const reference = { attemptId: 'missing-prepare', operation: 'create', phase: 'preparing', draftId: 'existing-draft',
    wallet, gateway, chainId: deployment.chainId, ...update }
  const row = {
    index: { draft_id: 'existing-draft', chain_id: deployment.chainId, gateway_address: gateway, merchant_address: wallet,
      invoice_id: '10', order_id: 'existing-order', original_amount: '29.00', ...index },
    invoice: { ...observation('10', 'Paid').invoice, merchant: wallet, orderId: 'existing-order', ...invoice },
  }
  const result = { invoices: [row], unresolved: [] }
  f.client.api = async path => { f.calls.push(['api', path]); throw Object.assign(Error(), { status }) }
  f.client.merchant = async () => result
  f.store.actions.selectRoute({ role: 'merchant', page: 'orders', hash: '#/merchant/orders' })
  cache.save(reference)
  return { ...f, cache, reference, result }
}

test('restore releases a missing pre-signing create only after its exact draft has a verified invoice', async () => {
  const { store, cache, calls } = missingPreparationFixture()
  await store.actions.connect()
  assert.equal(store.getSnapshot().authenticated, true)
  assert.equal(store.getSnapshot().reference, null)
  assert.equal(cache.read(wallet), null)
  assert.equal(store.getSnapshot().invoices[0].invoice.status, 'Paid')
  await store.actions.connect()
  assert.equal(calls.filter(([kind]) => kind === 'api').length, 1, 'Reload must not restore the orphan again')
  assert.equal(calls.filter(([kind]) => ['send', 'refresh'].includes(kind)).length, 0)
})

for (const [name, options] of [
  ['temporary backend outage', { status: 503 }],
  ['broadcast hash', { reference: { txHash: '0x' + 'ab'.repeat(32) } }],
  ['wallet rejection awaiting evidence', { reference: { phase: 'wallet_rejected' } }],
  ['withdraw operation', { reference: { operation: 'withdraw', invoiceId: '10' } }],
  ['another draft', { index: { draft_id: 'another-draft' } }],
  ['another chain', { index: { chain_id: 1 } }],
  ['another Gateway', { index: { gateway_address: '0x' + 'bb'.repeat(20) } }],
  ['another Merchant', { invoice: { merchant: '0x' + '22'.repeat(20) } }],
  ['another Order ID', { invoice: { orderId: 'another-order' } }],
  ['another invoice', { invoice: { invoiceId: '11' } }],
  ['different amount', { invoice: { originalAmount: '30.00' } }],
  ['unverified invoice', { invoice: { status: 'Unknown' } }],
]) {
  test(`missing preparation remains blocked with ${name}`, async () => {
    const { store, cache, reference, calls } = missingPreparationFixture(options)
    await store.actions.connect()
    assert.equal(store.getSnapshot().reference.attemptId, reference.attemptId)
    assert.equal(cache.read(wallet).attemptId, reference.attemptId)
    assert.equal(calls.filter(([kind]) => ['send', 'refresh'].includes(kind)).length, 0)
  })
}

test('releasing a superseded preparation retains genuine unresolved attempts and their write guard', async () => {
  const { store, cache, result, calls } = missingPreparationFixture()
  const pending = { attempt_id: 'real-withdraw', operation: 'withdraw', invoice_id: '10', status: 'Pending',
    wallet_address: wallet, gateway_address: gateway, chain_id: deployment.chainId }
  result.unresolved = [pending]
  await store.actions.connect()
  assert.equal(cache.read(wallet), null)
  assert.deepEqual(store.getSnapshot().unresolved, [pending])
  await store.actions.transact('withdraw')
  assert.equal(store.getSnapshot().issue.code, 'unresolved')
  assert.equal(calls.filter(([kind]) => kind === 'send').length, 0)
})

test('late invoice evidence after disconnect cannot clear a cached preparation', async () => {
  const { store, client, cache, reference, result } = missingPreparationFixture()
  let release
  client.merchant = () => new Promise(resolve => { release = resolve })
  const connecting = store.actions.connect()
  await flush()
  store.actions.clearLocalSession()
  release(result)
  await connecting
  assert.equal(store.getSnapshot().authenticated, false)
  assert.equal(cache.read(wallet).attemptId, reference.attemptId)
})

test('explicit recovery releases a superseded preparation without sending another create or withdraw', async () => {
  const { store, client, cache, reference, calls } = missingPreparationFixture()
  // Start with an authenticated runtime, then reproduce a lost prepare response.
  cache.clear(wallet)
  await store.actions.connect()
  client.checkout = async id => observation(id, 'Paid')
  await store.actions.readInvoice('10')
  client.transactions = onReference => ({
    send: async () => { onReference(reference); throw Object.assign(Error(), { status: 503 }) },
    refresh: async () => { throw Object.assign(Error(), { status: 404 }) },
  })
  await store.actions.transact('create', { items: [], total: '29.00' })
  assert.equal(store.getSnapshot().reference.attemptId, reference.attemptId)
  await store.actions.recover()
  const state = store.getSnapshot()
  assert.equal(state.reference, null)
  assert.equal(cache.read(wallet), null)
  assert.equal(state.workflow, null)
  assert.equal(state.view.invoice.status, 'Paid')
  assert.equal(state.busy, false)
  assert.equal(calls.filter(([kind]) => kind === 'send').length, 0)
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
