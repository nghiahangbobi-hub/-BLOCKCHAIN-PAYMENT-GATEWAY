import { referenceCache, matchesDeployment } from '../../features/transactions/model/recoveryContext.js'
import { displayError, recoveryState } from '../../features/transactions/model/transactionModel.js'
import { newDraft } from '../../features/invoices/model/draft.js'

// One application lifetime, with injected boundaries for regression tests.
// Backend evidence remains authoritative; this store only coordinates observations.
export function createPaymentStore({ createApi, signOut = async () => {}, ethereum = globalThis.window?.ethereum,
  storage = globalThis.localStorage, deployment, readPublicInvoice } = {}) {
  const listeners = new Set()
  const empty = () => ({ wallet: null, authenticated: false, view: null, snapshot: null, invoices: [], merchantLoaded: false, unresolved: [],
    reference: null, attempt: null, nfts: null, assets: null, createdInvoice: null, busy: false, activity: null, message: null, issue: null, draft: newDraft() })
  let state = empty(), generation = 0, locked = false, selected = null, queuedRead = null, role = 'customer', running = false, restorePending = false
  let activeRoute = null, navigation = 0
  const cache = () => referenceCache(deployment, storage)
  function patch(values) {
    state = { ...state, ...('message' in values ? { issue: null } : {}), ...values }
    for (const listener of listeners) listener()
  }
  function feedback(code, activity, invoiceId = null) {
    return { issue: { code, activity, invoiceId }, message: displayError({ code }) }
  }
  const api = () => createApi(ethereum)
  let expiryTimer = null, sessionVersion = 0
  const clearPrivate = () => {
    sessionVersion++; clearTimeout(expiryTimer); expiryTimer = null
    patch({ authenticated: false, invoices: [], merchantLoaded: false, unresolved: [], snapshot: null, reference: null, attempt: null, createdInvoice: null, assets: null, nfts: null })
  }
  function acceptSession(session) {
    const expires = Date.parse(session?.expires_at)
    if (Number.isFinite(expires) && expires <= Date.now()) throw Object.assign(Error(), { code: 'auth_required' })
    patch({ authenticated: true })
    clearTimeout(expiryTimer)
    if (Number.isFinite(expires)) expiryTimer = setTimeout(() => {
      generation++; locked = false; queuedRead = null; restorePending = false
      clearPrivate(); patch({ busy: false, activity: null, ...feedback('session_expired', 'session') })
    }, Math.max(0, expires - Date.now()))
  }
  function acceptAttempt(row) {
    patch({ attempt: row, ...(row.operation === 'create' && row.status === 'Success' && row.invoice_id
      ? { draft: newDraft(), createdInvoice: { invoiceId: row.invoice_id, attemptId: row.attempt_id, wallet: row.wallet_address } } : {}) })
  }
  function reset(message = null, issue = null) {
    sessionVersion++; clearTimeout(expiryTimer); expiryTimer = null
    generation++; locked = false; selected = null; queuedRead = null; restorePending = false
    state = empty(); patch({ message, issue })
  }
  async function run(activity, action, { silent = false } = {}) {
    if (locked) return
    locked = true
    patch({ busy: true, activity, message: null })
    const invoiceId = selected
    const startRoute = navigation
    const epoch = generation
    const current = () => epoch === generation
    try { return await action(current) }
    catch (error) {
      if (current()) {
        if (error.status === 401 || ['auth_required', 'session_mismatch'].includes(error.code)) clearPrivate()
        const code = error.status === 401 ? 'session_expired' : error.code ?? 'unknown'
        const invoiceAction = ['invoice', 'transaction', 'recovery'].includes(activity)
        if (invoiceAction && invoiceId !== selected) return
        if (invoiceId && role === 'customer' && activity === 'transaction' && !state.reference && state.view?.invoice?.status === 'Unpaid') {
          // Never leave a pre-signing quote actionable after a failed read or a price change.
          patch({ view: null })
        }
        if (code === 'quote_changed' && selected) queuedRead = selected
        if (!silent && (invoiceAction || startRoute === navigation)) patch(feedback(code, activity, invoiceAction ? invoiceId : null))
      }
    } finally {
      if (current()) {
        locked = false; patch({ busy: false, activity: null })
        const next = queuedRead; queuedRead = null
        const changedPrice = state.issue?.code === 'quote_changed' && state.issue.invoiceId === next
        if (restorePending) {
          restorePending = false
          queueMicrotask(() => { if (generation === epoch && running) void connect(false) })
        } else if (next && selected === next) queueMicrotask(() => { if (generation === epoch && selected === next) void actions.readInvoice(next, changedPrice) })
      }
    }
  }
  async function collections(client, address, current) {
    if (role === 'merchant') {
      const result = await client.merchant(address)
      if (current()) patch({ invoices: result.invoices, merchantLoaded: true, unresolved: result.unresolved })
    } else {
      const unresolved = await client.unresolved(address)
      if (current()) patch({ unresolved })
    }
  }
  async function snapshotFor(client, id, current) {
    if (!state.authenticated) return
    const row = state.invoices.find(item => item.index.invoice_id === id)
    if (!row?.index.draft_id) return
    try {
      const snapshot = await client.api(`drafts/${row.index.draft_id}`)
      if (current() && selected === id) patch({ snapshot })
    } catch { /* Missing private metadata cannot invent a historical R or change payment. */ }
  }
  async function connect(request) {
    const startRoute = navigation
    return run('wallet', async current => {
      const client = api(), address = await client.wallet(request)
      if (!current()) return
      // Wallet connection is distinct from server authentication.
      patch({ wallet: { address, ethWei: null }, authenticated: false, invoices: [], merchantLoaded: false, assets: null, unresolved: [], snapshot: null,
        nfts: null, reference: cache().read(address), attempt: null, view: null })
      const balance = await client.provider.getBalance(address)
      if (!current()) return
      patch({ wallet: { address, ethWei: balance.toString() } })
      try {
        const session = await client.session(address)
        if (!current()) return
        acceptSession(session)
        await collections(client, address, current)
      } catch (error) {
        if (current()) {
          clearPrivate()
          if (error.status !== 401 && startRoute === navigation) patch(feedback(error.code, 'wallet'))
        }
      }
      if (current() && selected) queuedRead = selected
    }, { silent: !request })
  }
  const actions = {
    connect: () => connect(true),
    authenticate: () => run('session', async current => {
      const client = api(), address = state.wallet?.address
      if (!address) throw Object.assign(Error(), { code: 'missing_wallet' })
      const session = await client.signIn(address, current)
      if (!current() || !session) return
      acceptSession(session); patch({ reference: cache().read(address) })
      await collections(client, address, current)
      if (current() && selected) queuedRead = selected
    }),
    logout: () => run('session', async () => {
      clearPrivate()
      await signOut()
    }),
    async withDocumentSession(action) {
      const address = state.wallet?.address, version = sessionVersion, epoch = generation
      if (!state.authenticated || !address) return
      const current = () => version === sessionVersion && epoch === generation
      try {
        const session = await api().session(address)
        if (!current()) return
        acceptSession(session)
        const result = await action(address)
        if (current()) return result
      } catch (error) {
        if (!current()) return
        if (error.status === 401 || ['session_mismatch', 'auth_required'].includes(error.code)) {
          clearPrivate(); patch(feedback('session_expired', 'session'))
        }
        throw error
      }
    },
    checkSession: () => run('session', async current => {
      if (!state.wallet) throw Object.assign(Error(), { code: 'missing_wallet' })
      const client = api(), address = state.wallet.address
      const session = await client.session(address)
      if (!current()) return
      acceptSession(session)
      await collections(client, address, current)
    }),
    clearLocalSession: () => reset('Đã ngắt kết nối trên giao diện. Phiên máy chủ không bị thu hồi bởi thao tác này.'),
    updateDraft: update => patch({ draft: typeof update === 'function' ? update(state.draft) : update }),
    clearInvoice: () => { selected = null; queuedRead = null; patch({ view: null, snapshot: null, message: null }) },
    selectRoute(route) {
      const key = route.key ?? route.hash ?? `${route.role}/${route.page}`
      if (activeRoute !== key) {
        navigation++
        activeRoute = key
        if (state.message) patch({ message: null })
      }
      role = route.role
      const id = ['checkout', 'detail'].includes(route.page) && matchesDeployment(deployment, route.hash) ? route.invoiceId : null
      if (selected !== id) {
        selected = id || null; queuedRead = null; patch({ view: null, snapshot: null, message: null })
        if (id) void actions.readInvoice(id)
      }
      if (route.page === 'invoices' && state.authenticated && !locked) void actions.readMerchant()
    },
    // Independent public-chain evidence: never acquires the transaction/busy lock.
    readInvoiceReward: invoice => api().invoiceReward(invoice),
    readInvoice(id, changedPrice = false) {
      selected = id
      patch({ view: null, snapshot: null })
      if (locked) { queuedRead = id; return }
      return run('invoice', async current => {
        if (!ethereum && readPublicInvoice) {
          const invoice = await readPublicInvoice(id)
          if (current() && selected === id) patch({ view: { state: 'public', invoice } })
          return
        }
        const client = api()
        const result = await client.checkout(id, state.wallet?.address)
        if (!current() || selected !== id) return
        patch({ view: result })
        if (result.state === 'consistent' && state.attempt?.status === 'Failed' && state.attempt.invoice_id === id && role === 'customer') {
          patch({ attempt: null })
        }
        if (result.state !== 'consistent') patch(feedback('synchronizing', 'invoice', id))
        else if (changedPrice && result.invoice?.status === 'Unpaid') patch(feedback('quote_changed', 'invoice', id))
        await snapshotFor(client, id, current)
        return result
      })
    },
    readMerchant: () => run('invoices', async current => {
      const client = api(), address = state.wallet?.address
      const session = await client.session(address)
      if (!current()) return
      const rows = await client.merchant(address)
      if (current()) { acceptSession(session); patch({ invoices: rows.invoices, merchantLoaded: true, unresolved: rows.unresolved }) }
    }),
    transact: (operation, draft, confirmedPaidRaw) => run('transaction', async current => {
      const client = api(), address = state.wallet?.address
      if (!address || !state.authenticated) throw Object.assign(Error(), { code: 'auth_required' })
      if (state.reference || state.unresolved.length) throw Object.assign(Error(), { code: 'unresolved' })
      const id = state.view?.invoice?.invoiceId
      const flow = client.transactions(value => {
        const reference = ['approve', 'pay'].includes(operation) ? { ...value, invoiceId: id } : value
        cache().save(reference)
        if (current()) patch({ reference })
      })
      patch({ attempt: null })
      const result = await flow.send({ operation, wallet: address, invoiceId: id,
        orderId: draft?.orderId, items: draft?.items.map(item => ({ name: item.name, quantity: item.quantity, unit_price: item.unitPrice })),
        total: draft?.total, existingDraftId: draft?.draftId, confirmedPaidRaw: confirmedPaidRaw ?? state.view?.quote?.paidRaw })
      if (!current() || !result) return
      if (result.status === 'allowance_sufficient') {
        if (id && selected === id) queuedRead = id
        patch({ message: 'Quyền sử dụng MyUSD đã đủ. Kiểm tra lại số tiền trước khi thanh toán.' })
        return result
      }
      const row = result.attempt ?? result
      acceptAttempt(row)
      patch({ assets: null, nfts: null })
      if (['Success', 'Failed'].includes(row.status)) { cache().clear(address); patch({ reference: null }) }
      // An attempt is not an invoice. Only a fresh, consistent observation changes invoice status.
      if (row.invoice_id && selected === row.invoice_id) {
        const view = await client.checkout(row.invoice_id, address)
        if (current() && selected === row.invoice_id) patch({ view })
      }
      await collections(client, address, current)
      if (current() && selected === row.invoice_id) await snapshotFor(client, row.invoice_id, current)
      return row
    }),
    recover: (candidate = state.reference, manualHash = '') => run('recovery', async current => {
      const client = api(), address = state.wallet?.address
      const reference = manualHash ? { ...candidate, txHash: manualHash } : candidate
      if (!reference) return
      const result = await client.transactions(() => {}).refresh(reference, address)
      if (!current()) return
      const row = result.attempt ?? result
      acceptAttempt(row)
      patch({ assets: null, nfts: null })
      if (recoveryState(reference, row).terminal) { cache().clear(address); patch({ reference: null }) }
      else { cache().save(reference); patch({ reference }) }
      if (row.invoice_id && selected === row.invoice_id) {
        const view = await client.checkout(row.invoice_id, address)
        if (current() && selected === row.invoice_id) patch({ view })
      }
      await collections(client, address, current)
      if (current() && selected === row.invoice_id) await snapshotFor(client, row.invoice_id, current)
      return row
    }),
    cancelCreate: (candidate = state.reference) => run('recovery', async current => {
      const client = api(), address = state.wallet?.address
      if (!candidate || candidate.operation !== 'create' || !address || !state.authenticated) {
        throw Object.assign(Error(), { code: 'auth_required' })
      }
      await client.session(address)
      if (!current()) return
      const result = await client.api(`attempts/${candidate.attemptId}/cancel-create`, {}).catch(error => {
        if (error.status === 409) error.code = 'cancel_create_conflict'
        if ([503, 504].includes(error.status)) error.code = 'cancel_create_unavailable'
        throw error
      })
      if (!current()) return
      const row = result.attempt
      if (row?.attempt_id !== candidate.attemptId || row.operation !== 'create'
        || row.status !== 'Rejected' || row.error_category !== 'create_cancelled_before_hash') throw Error('Invalid cancellation result')
      if (cache().read(address)?.attemptId === candidate.attemptId) cache().clear(address)
      patch({ reference: null, attempt: row, unresolved: state.unresolved.filter(item => item.attempt_id !== candidate.attemptId), snapshot: null })
      // Restore the immutable backend draft only; signing remains an explicit user action.
      const snapshot = result.snapshot
      if (snapshot?.items) patch({ draft: { draftId: snapshot.draft_id, orderId: snapshot.order_id, items: snapshot.items.map(item => ({
        id: crypto.randomUUID(), name: item.name, quantity: item.quantity, unitPrice: item.unit_price,
      })) } })
      return snapshot
    }),
    chooseAttempt(row) {
      const reference = { attemptId: row.attempt_id, draftId: row.draft_id, operation: row.operation,
        invoiceId: row.invoice_id, wallet: row.wallet_address, chainId: row.chain_id, gateway: row.gateway_address, txHash: row.tx_hash }
      cache().save(reference); patch({ reference, attempt: row })
    },
    readNfts: () => run('loyalty', async current => {
      const result = await api().nfts(state.wallet?.address, current)
      if (current()) patch({ nfts: result })
    }),
    readAssets: () => run('assets', async current => {
      const result = await api().assets(state.wallet?.address)
      if (current()) patch({ assets: result, wallet: { ...state.wallet, ethWei: result.ethWei } })
    }),
  }
  function changed() {
    if (state.wallet) void signOut().catch(() => {})
    reset(displayError({ code: 'wallet_changed' }), { code: 'wallet_changed', activity: 'wallet' })
  }
  return {
    actions,
    getSnapshot: () => state,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
    start() {
      if (running) return
      running = true
      ethereum?.on?.('accountsChanged', changed); ethereum?.on?.('chainChanged', changed)
      // Passive restore never requests permission or a signature.
      if (ethereum) { if (locked) restorePending = true; else void connect(false) }
      else if (selected && !locked) void actions.readInvoice(selected)
    },
    stop() {
      clearTimeout(expiryTimer); expiryTimer = null
      running = false; generation++; locked = false; queuedRead = null; restorePending = false
      ethereum?.removeListener?.('accountsChanged', changed); ethereum?.removeListener?.('chainChanged', changed)
      patch({ busy: false, activity: null })
    },
  }
}
