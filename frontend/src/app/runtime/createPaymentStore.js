import { referenceCache, matchesDeployment } from '../../features/transactions/model/recoveryContext.js'
import { displayError, recoveryState } from '../../features/transactions/model/transactionModel.js'
import { newDraft } from '../../features/invoices/model/draft.js'
import { storedAllowance } from '../../integrations/web3/allowance.js'

// One application lifetime, with injected boundaries for regression tests.
// Backend evidence remains authoritative; this store only coordinates observations.
export function createPaymentStore({ createApi, signOut = async () => {}, ethereum = globalThis.window?.ethereum,
  storage = globalThis.localStorage, deployment, readPublicInvoice } = {}) {
  const listeners = new Set()
  const empty = () => ({ wallet: null, authenticated: false, view: null, snapshot: null, invoices: [], merchantLoaded: false, unresolved: [],
    reference: null, attempt: null, nfts: null, assets: null, createdInvoice: null, busy: false, activity: null, message: null, issue: null,
    walletChange: null, sessionNotice: null, workflow: null, workflowHidden: false, revision: 0,
    invoicePublication: null, documentRevision: 0,
    allowancePending: null, allowanceStatus: null, draft: newDraft() })
  let state = empty(), generation = 0, locked = false, selected = null, queuedRead = null, role = 'customer', running = false, restorePending = false
  let activeRoute = null, navigation = 0, invoiceProbe = null
  const cache = () => referenceCache(deployment, storage)
  const allowanceCache = address => storedAllowance(deployment, storage, address)
  function patch(values) {
    state = { ...state, ...('message' in values ? { issue: null } : {}), ...values }
    for (const listener of listeners) listener()
  }
  function feedback(code, activity, invoiceId = null) {
    return { issue: { code, activity, invoiceId }, message: displayError({ code }) }
  }
  const api = () => createApi(ethereum)
  let expiryTimer = null, sessionVersion = 0, noticeVersion = 0, workflowVersion = 0, game = null
  function beginWorkflow(kind, { label, resume = false, mutation = true } = {}) {
    if (resume && state.workflow?.kind === kind) {
      patch({ workflow: { ...state.workflow, state: 'working', error: null } })
      return state.workflow.id
    }
    const id = ++workflowVersion
    patch({ workflow: { id, kind, label, game, mutation, state: 'working', phase: 'preparing' }, workflowHidden: false })
    return id
  }
  function workflowStage(phase, values = {}) {
    if (state.workflow) patch({ workflow: { ...state.workflow, ...values, phase } })
  }
  function pendingWorkflow() {
    if (state.workflow) patch({ workflow: { ...state.workflow, state: 'pending', phase: 'verifying' } })
  }
  function finishWorkflow(id) {
    if (state.workflow?.id !== id) return
    patch({ revision: state.revision + (state.workflow.mutation ? 1 : 0), workflow: null, workflowHidden: false })
  }
  function failWorkflow(id, error) {
    if (state.workflow?.id !== id) return
    if (state.sessionNotice) { patch({ workflow: null }); return }
    const code = error.code === 'origin_not_allowed' ? error.code : error.status === 409 ? 'conflict' : error.status === 403 ? 'forbidden'
      : error.status === 404 ? 'missing' : error.code ?? 'unavailable'
    patch({ workflow: { ...state.workflow, state: 'error', error: code }, workflowHidden: false,
      ...(code === 'conflict' ? { revision: state.revision + 1 } : {}) })
  }
  const clearPrivate = () => {
    sessionVersion++; clearTimeout(expiryTimer); expiryTimer = null
    patch({ authenticated: false, invoices: [], merchantLoaded: false, unresolved: [], snapshot: null, reference: null, attempt: null, createdInvoice: null, assets: null, nfts: null,
      allowancePending: null, allowanceStatus: null, workflow: null, workflowHidden: false, invoicePublication: null, documentRevision: 0 })
  }
  function acceptSession(session) {
    const expires = Date.parse(session?.expires_at)
    if (Number.isFinite(expires) && expires <= Date.now()) throw Object.assign(Error(), { code: 'auth_required' })
    const allowancePending = state.allowancePending
      ?? (state.wallet && deployment?.contracts?.MyUSD ? allowanceCache(state.wallet.address).read() : null)
    patch({ authenticated: true, walletChange: null, sessionNotice: null, allowancePending })
    clearTimeout(expiryTimer)
    if (Number.isFinite(expires)) expiryTimer = setTimeout(() => {
      generation++; locked = false; queuedRead = null; restorePending = false
      endSession()
      patch({ busy: false, activity: null })
    }, Math.max(0, expires - Date.now()))
  }
  function endSession() {
    const hadSession = state.authenticated
    clearPrivate()
    if (hadSession) patch({ sessionNotice: { id: ++noticeVersion, reason: 'expired' } })
  }
  function acceptAttempt(row) {
    patch({ attempt: row, ...(row.operation === 'create' && row.status === 'Success' && row.invoice_id
      ? { draft: newDraft(), createdInvoice: { invoiceId: row.invoice_id, attemptId: row.attempt_id, wallet: row.wallet_address, draftId: row.draft_id } } : {}) })
  }
  function reset(message = null, issue = null, walletChange = null) {
    sessionVersion++; clearTimeout(expiryTimer); expiryTimer = null
    invoiceProbe?.abort(); invoiceProbe = null
    generation++; locked = false
    if (!walletChange) selected = null
    queuedRead = null; restorePending = false
    state = empty(); patch({ message, issue, walletChange,
      sessionNotice: walletChange ? { ...walletChange, id: ++noticeVersion } : null })
  }
  async function run(activity, action, { silent = false, workflowKind, resume = false } = {}) {
    if (locked) return
    locked = true
    patch({ busy: true, activity, message: null })
    const invoiceId = selected
    const startRoute = navigation
    const epoch = generation
    const current = () => epoch === generation
    const workflowId = workflowKind ? beginWorkflow(workflowKind, { resume, mutation: !['wallet', 'session'].includes(activity) }) : null
    let failed = false
    try { return await action(current) }
    catch (error) {
      failed = true
      if (current()) {
        if (error.status === 409 && activity === 'transaction' && state.reference?.phase === 'preparing') {
          // A definitive prepare rejection happened before opening a signer.
          // Never clear a reference which may already have been broadcast.
          if (state.wallet) cache().clear(state.wallet.address)
          patch({ reference: null })
        }
        if (error.status === 401 || ['auth_required', 'session_mismatch'].includes(error.code)) endSession()
        if (workflowId) failWorkflow(workflowId, error)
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
        if (workflowId && !failed && state.workflow?.state === 'working') finishWorkflow(workflowId)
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
  async function refreshAfterAttempt(client, address, current, row) {
    workflowStage('refreshing')
    const version = sessionVersion
    const valid = () => current() && state.authenticated && version === sessionVersion
    if (row.operation === 'create' && row.status === 'Success' && row.invoice_id && typeof client.publishInvoice === 'function') {
      const publication = { invoiceId: row.invoice_id, wallet: address, status: 'pending' }
      patch({ invoicePublication: publication })
      // Publish the verified immutable snapshot while the Merchant session still
      // owns the create, regardless of whether they open the invoice detail page.
      // Storage failure cannot change the confirmed chain result.
      void Promise.resolve().then(() => valid() ? client.publishInvoice(row.invoice_id, address) : undefined).then(result => {
        if (valid() && state.invoicePublication === publication && result) {
          patch({ invoicePublication: { ...publication, status: 'ready' }, documentRevision: state.documentRevision + 1 })
        }
      }).catch(() => {
        if (valid() && state.invoicePublication === publication) patch({ invoicePublication: { ...publication, status: 'error' } })
      })
    }
    const reads = [collections(client, address, valid)]
    if (row.invoice_id && selected === row.invoice_id) reads.push((async () => {
      const view = await client.checkout(row.invoice_id, address)
      if (valid() && selected === row.invoice_id) patch({ view })
    })())
    if (typeof client.assets === 'function') reads.push((async () => {
      const assets = await client.assets(address)
      if (valid()) patch({ assets, wallet: { ...state.wallet, ethWei: assets.ethWei } })
    })())
    // Asset reads include NFT count. Optional token metadata is loaded by the
    // NFT page and must never hold the payment/withdraw workflow open.
    // A failed display refresh cannot turn a verified transaction into a failure.
    await Promise.allSettled(reads)
    if (valid() && selected === row.invoice_id) await snapshotFor(client, row.invoice_id, valid)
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
  async function restoreReference(client, address, current) {
    const reference = cache().read(address)
    if (!reference) return
    let attempt
    try {
      const result = await client.api(`attempts/${reference.attemptId}/recovery`)
      attempt = result?.attempt
    } catch (error) {
      if (error.status === 404 && await releaseSupersededPreparation(client, address, reference, current)) return
      // Keep recovery available when the backend cannot confirm the outcome.
    }
    if (!current()) return
    if (attempt?.attempt_id === reference.attemptId && recoveryState(reference, attempt).terminal
      && cache().read(address)?.attemptId === reference.attemptId) cache().clear(address)
    patch({ reference: cache().read(address) })
  }
  async function releaseSupersededPreparation(client, address, reference, current) {
    // A 404 alone never proves a broadcast failed. Only release a pre-signing
    // create when this exact draft already has an indexed, chain-verified invoice.
    const samePreparation = value => value?.attemptId === reference?.attemptId
      && value?.operation === 'create' && value.phase === 'preparing' && !value.txHash && !value.invoiceId
      && typeof value.draftId === 'string' && !!value.draftId && value.draftId === reference.draftId
      && value.chainId === deployment.chainId && value.wallet?.toLowerCase() === address?.toLowerCase()
      && value.gateway?.toLowerCase() === deployment.contracts.PaymentGateway.address.toLowerCase()
    if (!samePreparation(reference) || typeof client.merchant !== 'function') return false
    const version = sessionVersion
    const valid = () => current() && state.authenticated && version === sessionVersion
    let result
    try { result = await client.merchant(address) } catch (error) {
      if (error.status === 401 || ['auth_required', 'session_mismatch'].includes(error.code)) throw error
      return false
    }
    if (!valid() || !Array.isArray(result?.invoices) || !Array.isArray(result.unresolved)) return false
    const matches = result.invoices.filter(({ index, invoice }) => index?.draft_id === reference.draftId
      && index.chain_id === deployment.chainId
      && index.gateway_address?.toLowerCase() === reference.gateway.toLowerCase()
      && index.merchant_address?.toLowerCase() === address.toLowerCase()
      && invoice?.merchant?.toLowerCase() === address.toLowerCase()
      && typeof index.invoice_id === 'string' && /^[1-9]\d*$/.test(index.invoice_id)
      && invoice.invoiceId === index.invoice_id && invoice.orderId === index.order_id
      && typeof index.original_amount === 'string' && invoice.originalAmount === index.original_amount
      && ['Unpaid', 'Paid', 'Withdrawn'].includes(invoice.status))
    if (matches.length !== 1 || !samePreparation(cache().read(address))
      || (state.reference && !samePreparation(state.reference))) return false
    cache().clear(address)
    patch({ reference: null,
      ...(state.attempt?.attempt_id === reference.attemptId ? { attempt: null } : {}),
      ...(role === 'merchant' ? { invoices: result.invoices, merchantLoaded: true, unresolved: result.unresolved } : {}) })
    return true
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
  async function connect(request, expectedAddress) {
    const startRoute = navigation
    return run('wallet', async current => {
      const client = api(), address = await client.wallet(request)
      if (!current()) return
      if (expectedAddress && address.toLowerCase() !== expectedAddress.toLowerCase()) {
        throw Object.assign(Error(), { code: 'wallet_connection_failed' })
      }
      // Wallet connection is distinct from server authentication.
      patch({ wallet: { address, ethWei: null }, authenticated: false, invoices: [], merchantLoaded: false, assets: null, unresolved: [], snapshot: null,
        nfts: null, reference: null, attempt: null, view: null })
      const balance = await client.provider.getBalance(address)
      if (!current()) return
      patch({ wallet: { address, ethWei: balance.toString() } })
      if (state.walletChange) {
        // The new wallet may connect silently, but must explicitly sign SIWE.
        if (selected) queuedRead = selected
        return
      }
      try {
        const session = await client.session(address)
        if (!current()) return
        acceptSession(session)
        await restoreReference(client, address, current)
        if (!current()) return
        await collections(client, address, current)
      } catch (error) {
        if (current()) {
          clearPrivate()
          if (error.status !== 401 && startRoute === navigation) patch(feedback(error.code, 'wallet'))
        }
      }
      if (current() && selected) queuedRead = selected
    }, { silent: !request && !state.walletChange, workflowKind: request ? 'connect' : null })
  }
  const actions = {
    dismissWorkflow: () => patch({ workflowHidden: true }),
    showWorkflow: () => patch({ workflowHidden: false }),
    setWorkflowGame(value) {
      game = ['tft', 'gta6'].includes(value) ? value : null
      if (game && state.workflow && !state.workflow.game) workflowStage(state.workflow.phase, { game })
    },
    async perform(action, { label, game: selectedGame, mutation = true } = {}) {
      if (locked || !state.authenticated || state.workflow?.state === 'working') return
      if (selectedGame) game = selectedGame
      const epoch = generation, version = sessionVersion
      const id = beginWorkflow('request', { label, mutation })
      try {
        const result = await action()
        if (epoch !== generation || version !== sessionVersion) return
        finishWorkflow(id)
        return result
      } catch (error) {
        if (epoch === generation && version === sessionVersion) failWorkflow(id, error)
        throw error
      }
    },
    dismissSessionNotice: () => patch({ sessionNotice: null }),
    connect: () => connect(true),
    authenticate: () => run('session', async current => {
      const client = api(), address = state.wallet?.address
      if (!address) throw Object.assign(Error(), { code: 'missing_wallet' })
      workflowStage('wallet')
      const session = await client.signIn(address, current)
      if (!current() || !session) return
      acceptSession(session)
      await restoreReference(client, address, current)
      if (!current()) return
      await collections(client, address, current)
      if (current() && selected) queuedRead = selected
    }, { workflowKind: 'signin' }),
    logout: () => run('session', async () => {
      clearPrivate()
      await signOut()
    }, { workflowKind: 'signout' }),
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
          endSession()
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
        game = route.game ?? new URLSearchParams((route.hash ?? '').split('?')[1]).get('game')
        invoiceProbe?.abort(); invoiceProbe = null
        if (state.message) patch({ message: null })
      }
      role = route.role
      const id = ['checkout', 'detail'].includes(route.page) && matchesDeployment(deployment, route.hash) ? route.invoiceId : null
      if (selected !== id) {
        selected = id || null; queuedRead = null; patch({ view: null, snapshot: null, message: null })
        if (id) void actions.readInvoice(id)
      }
      if (role === 'merchant' && ['invoices', 'account'].includes(route.page) && state.authenticated && !locked) void actions.readMerchant()
    },
    // Independent public-chain evidence: never acquires the transaction/busy lock.
    readInvoiceReward: invoice => api().invoiceReward(invoice),
    async refreshInvoice() {
      if (!selected || !readPublicInvoice || locked || invoiceProbe || state.view?.invoice?.status === 'Withdrawn') return
      const id = selected, epoch = generation, routeVersion = navigation, view = state.view
      const probe = new AbortController()
      invoiceProbe = probe
      try {
        const fresh = await readPublicInvoice(id, { signal: probe.signal })
        if (generation === epoch && navigation === routeVersion && selected === id && !locked && state.view === view
          && (view?.invoice?.status !== fresh.status || view?.invoice?.invoiceId !== id)) {
          await actions.readInvoice(id)
        }
      } catch { /* Keep the last confirmed observation if the background read fails. */ }
      finally { if (invoiceProbe === probe) invoiceProbe = null }
    },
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
      if (state.allowancePending && ['approve', 'pay'].includes(operation)) throw Object.assign(Error(), { code: 'allowance_pending' })
      const id = state.view?.invoice?.invoiceId
      const flow = client.transactions(value => {
        const reference = ['approve', 'pay'].includes(operation) ? { ...value, invoiceId: id } : value
        cache().save(reference)
        if (current() && state.authenticated) {
          patch({ reference })
          workflowStage(value.txHash ? 'verifying' : value.phase === 'preparing' ? 'preparing' : 'wallet', { attemptId: value.attemptId })
        }
      })
      patch({ attempt: null })
      const result = await flow.send({ operation, wallet: address, invoiceId: id,
        orderId: draft?.orderId, items: draft?.items.map(item => ({ name: item.name, quantity: item.quantity, unit_price: item.unitPrice })),
        total: draft?.total, existingDraftId: draft?.draftId, confirmedPaidRaw: confirmedPaidRaw ?? state.view?.quote?.paidRaw })
      if (!current() || !state.authenticated || !result) return
      if (result.status === 'allowance_sufficient') {
        if (id && selected === id) queuedRead = id
        patch({ message: 'Quyền sử dụng MyUSD đã đủ. Kiểm tra lại số tiền trước khi thanh toán.' })
        return result
      }
      const row = result.attempt ?? result
      acceptAttempt(row)
      patch({ assets: null, nfts: null })
      if (['Success', 'Failed'].includes(row.status)) {
        cache().clear(address)
        patch({ reference: null, unresolved: state.unresolved.filter(item => item.attempt_id !== row.attempt_id) })
        if (row.status === 'Success' && row.invoice_id === selected) patch({ view: null })
      }
      if (recoveryState(state.reference, row).terminal) await refreshAfterAttempt(client, address, current, row)
      else if (current()) pendingWorkflow()
      if (current() && row.status === 'Failed') failWorkflow(state.workflow?.id, { code: 'transaction_failed' })
      return row
    }, { workflowKind: operation }),
    recover: (candidate = state.reference, manualHash = '', automatic = false) => run('recovery', async current => {
      const client = api(), address = state.wallet?.address
      const reference = manualHash ? { ...candidate, txHash: manualHash } : candidate
      if (!reference) return
      let result
      try { result = await client.transactions(() => {}).refresh(reference, address) }
      catch (error) {
        if (error.status === 404 && await releaseSupersededPreparation(client, address, reference, current)) return
        throw error
      }
      if (!current() || !state.authenticated) return
      const row = result.attempt ?? result
      acceptAttempt(row)
      patch({ assets: null, nfts: null })
      const terminal = recoveryState(reference, row).terminal
      if (terminal) {
        cache().clear(address)
        patch({ reference: null, unresolved: state.unresolved.filter(item => item.attempt_id !== row.attempt_id) })
        if (row.status === 'Success' && row.invoice_id === selected) patch({ view: null })
      }
      else { cache().save(reference); patch({ reference }) }
      if (terminal) await refreshAfterAttempt(client, address, current, row)
      else if (current()) pendingWorkflow()
      if (current() && row.status === 'Failed') failWorkflow(state.workflow?.id, { code: 'transaction_failed' })
      return row
    }, { workflowKind: candidate?.operation ?? 'recovery', resume: true, silent: automatic }),
    async followPending() {
      if (locked || !state.authenticated || ['working', 'error'].includes(state.workflow?.state)) return
      if (state.allowancePending) return actions.checkAllowance()
      if (!state.reference && state.unresolved.length) actions.chooseAttempt(state.unresolved[0])
      if (state.reference) return actions.recover(state.reference, '', true)
    },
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
    }, { workflowKind: 'create', resume: true }),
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
    setAllowance: amount => run('allowance', async current => {
      const address = state.wallet?.address
      if (!address || !state.authenticated || role !== 'customer') throw Object.assign(Error(), { code: 'auth_required' })
      if (state.reference || state.unresolved.length) throw Object.assign(Error(), { code: 'unresolved' })
      const cacheForWallet = allowanceCache(address)
      const pending = state.allowancePending ?? cacheForWallet.read()
      if (pending) { patch({ allowancePending: pending }); return }
      const client = api()
      patch({ allowanceStatus: null })
      workflowStage('wallet')
      const reference = await client.allowance().set(address, amount, current)
      if (reference) cacheForWallet.save(reference)
      if (!current() || !state.authenticated) return
      patch({ allowancePending: reference, allowanceStatus: reference ? null : 'unchanged' })
      if (reference) pendingWorkflow()
      else if (typeof client.assets === 'function') {
        const assets = await client.assets(address)
        if (current() && state.authenticated) patch({ assets })
      }
    }, { workflowKind: 'allowance' }),
    checkAllowance: () => {
      const reference = state.allowancePending, address = state.wallet?.address
      if (!reference || !address || !state.authenticated) return
      return run('allowance', async current => {
        const client = api()
        const result = await client.allowance().check(address, reference)
        if (!current() || !state.authenticated) return
        if (result === 'pending') { pendingWorkflow(); return }
        allowanceCache(address).clear()
        patch({ allowancePending: null, allowanceStatus: result, assets: null })
        if (result === 'failed') failWorkflow(state.workflow?.id, { code: 'transaction_failed' })
        if (typeof client.assets === 'function') {
          const assets = await client.assets(address)
          if (current() && state.authenticated) patch({ assets })
        }
        if (selected) queuedRead = selected
      }, { workflowKind: 'allowance', resume: true, silent: true })
    },
  }
  function changed(reason, reconnect, expectedAddress) {
    const previous = state.walletChange
    if (!state.wallet && !previous) return
    const hadSession = state.authenticated || previous?.hadSession === true
    if (state.wallet) void signOut().catch(() => {})
    reset(null, null, { reason, hadSession })
    if (reconnect) void connect(false, expectedAddress)
  }
  function accountsChanged(accounts) {
    const address = accounts?.[0]
    if (address && address.toLowerCase() === state.wallet?.address.toLowerCase()) return
    changed(address ? 'account' : 'disconnect', !!address, address)
  }
  const chainChanged = () => changed('network', true)
  return {
    actions,
    getSnapshot: () => state,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
    start() {
      if (running) return
      running = true
      ethereum?.on?.('accountsChanged', accountsChanged); ethereum?.on?.('chainChanged', chainChanged)
      // Passive restore never requests permission or a signature.
      if (ethereum) { if (locked) restorePending = true; else void connect(false) }
      else if (selected && !locked) void actions.readInvoice(selected)
    },
    stop() {
      clearTimeout(expiryTimer); expiryTimer = null
      invoiceProbe?.abort(); invoiceProbe = null
      running = false; generation++; locked = false; queuedRead = null; restorePending = false
      ethereum?.removeListener?.('accountsChanged', accountsChanged); ethereum?.removeListener?.('chainChanged', chainChanged)
      patch({ busy: false, activity: null })
    },
  }
}
