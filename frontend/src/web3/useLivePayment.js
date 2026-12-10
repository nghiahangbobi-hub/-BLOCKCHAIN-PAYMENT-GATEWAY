import { useCallback, useEffect, useRef, useState } from 'react'
import { createLiveApi, manifest, readPublicInvoice, signOut } from './liveApi.js'
import { referenceCache } from './liveContext.js'
import { displayError, recoveryState } from './liveModel.js'

export function useLivePayment({ onVerifiedCreate } = {}) {
  const [wallet,setWallet] = useState(null), [authenticated,setAuthenticated] = useState(false)
  const [sessionExpiry,setSessionExpiry] = useState(null)
  const [view,setView] = useState(null), [snapshot,setSnapshot] = useState(null)
  const [invoices,setInvoices] = useState([]), [unresolved,setUnresolved] = useState([])
  const [reference,setReference] = useState(null), [attempt,setAttempt] = useState(null)
  const [nfts,setNfts]=useState(null)
  const [busy,setBusy] = useState(false), [message,setMessage] = useState(null)
  const generation = useRef(0), lock = useRef(false), walletRef = useRef(null)
  const selected = useRef(null)
  const sessionVersion = useRef(0)
  const clearSession = useCallback(() => {
    sessionVersion.current++
    setAuthenticated(false); setSessionExpiry(null); setInvoices([]); setUnresolved([])
    setSnapshot(null); setReference(null); setAttempt(null)
  }, [])
  const withDocumentSession = useCallback(async action => {
    const address = walletRef.current
    if (!authenticated || !address) return
    const version = sessionVersion.current, epoch = generation.current
    const current = () => version === sessionVersion.current && epoch === generation.current
    try {
      await createLiveApi().session(address)
      if (!current()) return
      const result = await action(address)
      if (current()) return result
    } catch (error) {
      if (!current()) return
      if (error.status === 401 || error.code === 'session_mismatch') {
        clearSession()
        setMessage(displayError({ code: 'auth_required' }))
      }
      throw error
    }
  }, [authenticated, clearSession])
  function acceptSession(session) {
    setAuthenticated(true)
    setSessionExpiry(session.expires_at ? Date.parse(session.expires_at) : null)
  }
  function acceptAttempt(row) {
    setAttempt(row)
    if (row.operation === 'create' && row.status === 'Success' && row.invoice_id) {
      onVerifiedCreate?.(row)
    }
  }
  function cache() { return referenceCache(manifest,localStorage) }
  async function run(action) {
    if (lock.current) return
    lock.current = true; setBusy(true); setMessage(null)
    const epoch = generation.current
    const current = () => epoch === generation.current
    try { return await action(current) }
    catch (error) { if (current()) {
      if(error.status===401||['auth_required','session_mismatch'].includes(error.code)) clearSession()
      setMessage(displayError(error))
    } }
    finally { if (current()) { lock.current=false; setBusy(false) } }
  }
  useEffect(() => {
    function reset() {
      if (!walletRef.current) return
      void signOut().catch(() => {})
      generation.current++; lock.current=false; walletRef.current=null; selected.current=null
      clearSession()
      setWallet(null); setView(null); setBusy(false); setMessage('Ví/mạng đã thay đổi. Kết nối lại và đọc dữ liệu mới; không kế thừa phiên cũ.')
      setNfts(null)
    }
    const provider = window.ethereum
    provider?.on?.('accountsChanged',reset); provider?.on?.('chainChanged',reset)
    const invalidate = () => { generation.current++; lock.current=false }
    return () => { invalidate(); provider?.removeListener?.('accountsChanged',reset); provider?.removeListener?.('chainChanged',reset) }
  },[clearSession])
  useEffect(() => {
    if (!Number.isFinite(sessionExpiry)) return
    const timer = setTimeout(() => {
      generation.current++; lock.current=false; setBusy(false)
      clearSession()
      setMessage('Phiên SIWE đã hết hạn. Hãy ký đăng nhập lại.')
    }, Math.max(0, sessionExpiry - Date.now()))
    return () => clearTimeout(timer)
  }, [clearSession, sessionExpiry])

  async function connect() {
    return run(async current => {
      const api = createLiveApi(), address = await api.wallet(true)
      const balance = await api.provider.getBalance(address).catch(() => {
        throw Object.assign(new Error(), { code:'wallet_rpc_unavailable' })
      })
      if (!current()) return
      if (await api.wallet() !== address) throw Object.assign(Error(), { code: 'session_mismatch' })
      if (!current()) return
      walletRef.current=address; setWallet({ address,ethWei:balance.toString() }); clearSession()
      setView(null)
      setNfts(null)
      setReference(cache().read(address))
      try {
        const session = await api.session(address)
        if (!current()) return
        acceptSession(session)
        const rows = await api.merchant(address)
        if (current()) { setInvoices(rows.invoices); setUnresolved(rows.unresolved) }
      } catch (error) { if (current() && error.status !== 401) setMessage(displayError(error)) }
    })
  }

  async function authenticate() {
    return run(async current => {
      const api = createLiveApi(), address = walletRef.current
      if (!address) return
      const session = await api.signIn(address, current)
      if (!current()) return
      acceptSession(session)
      setReference(cache().read(address))
      const rows = await api.merchant(address)
      if (current()) { setInvoices(rows.invoices); setUnresolved(rows.unresolved) }
    })
  }

  async function logout() {
    return run(async () => {
      clearSession()
      await signOut()
    })
  }

  async function readInvoice(id, { allowPublicRead = false } = {}) {
    selected.current=id
    setView(null); setSnapshot(null)
    return run(async current => {
      if (allowPublicRead && !window.ethereum) {
        const invoice = await readPublicInvoice(id)
        if (current() && selected.current === id) setView({ state: 'public', invoice })
        return
      }
      const api = createLiveApi()
      const result = await api.checkout(id,walletRef.current)
      if (!current() || selected.current!==id) return
      setView(result)
      if (result.state!=='consistent') setMessage(displayError({ code:'synchronizing' }))
      if (authenticated) {
        const row = invoices.find(item => item.index.invoice_id===id)
        if (row?.index.draft_id) {
          try {
            const saved = await api.api(`drafts/${row.index.draft_id}`)
            if (current() && selected.current===id) setSnapshot(saved)
          } catch { /* Document/item detail is not a condition for payment/withdraw. */ }
        }
      }
      return result
    })
  }

  async function readMerchant() {
    return run(async current => {
      const api = createLiveApi(), address = walletRef.current
      const session = await api.session(address)
      const result = await api.merchant(address)
      if (current()) { acceptSession(session); setInvoices(result.invoices); setUnresolved(result.unresolved) }
    })
  }

  async function transact(operation,draft) {
    return run(async current => {
      const api=createLiveApi(), address=walletRef.current
      if (!address || !authenticated) throw Object.assign(Error(),{ code:'auth_required' })
      if (reference || unresolved.length) throw Object.assign(Error(),{ code:'unresolved' })
      const flow = api.transactions(ref => { cache().save(ref); if(current()) setReference(ref) })
      setAttempt(null)
      const result = await flow.send({ operation,wallet:address,invoiceId:view?.invoice?.invoiceId,
        orderId:draft?.orderId,items:draft?.items.map(item=>({ name:item.name,quantity:item.quantity,unit_price:item.unitPrice })),
        total:draft?.total,confirmedPaidRaw:view?.quote?.paidRaw })
      if (!current()) return
      const row=result.attempt??result
      acceptAttempt(row); setView(null)
      if (['Success','Failed'].includes(row.status)) { cache().clear(address); setReference(null) }
      if (result.status==='allowance_sufficient') setMessage('Allowance đã đủ. Đọc lại quote trước Pay.')
      if (row.invoice_id) {
        selected.current=row.invoice_id
        const next=await api.checkout(row.invoice_id,address)
        if (current()) setView(next)
      }
      const lists = await api.merchant(address)
      if(current()) { setInvoices(lists.invoices); setUnresolved(lists.unresolved) }
      if(row.draft_id) {
        const saved=await api.api(`drafts/${row.draft_id}`)
        if(current()) setSnapshot(saved)
      }
      return row
    })
  }

  async function recover(candidate=reference,manualHash='') {
    return run(async current => {
      const api=createLiveApi(),address=walletRef.current
      const ref=manualHash ? { ...candidate,txHash:manualHash } : candidate
      if (!ref) return
      // Selection/cache isn't authoritative; backend verifies the authenticated resource and evidence.
      const result=await api.transactions(()=>{}).refresh(ref,address)
      if (!current()) return
      const row=result.attempt??result
      acceptAttempt(row)
      const state=recoveryState(ref,row)
      if(state.terminal) { cache().clear(address); setReference(null) }
      else { cache().save(ref); setReference(ref) }
      if(row.invoice_id) {
        selected.current=row.invoice_id
        const next=await api.checkout(row.invoice_id,address)
        if(current()) setView(next)
      }
      const lists=await api.merchant(address)
      if(current()) { setInvoices(lists.invoices); setUnresolved(lists.unresolved) }
      if(row.draft_id) { const saved=await api.api(`drafts/${row.draft_id}`); if(current()) setSnapshot(saved) }
    })
  }
  async function cancelCreate(candidate) {
    return run(async current => {
      const api = createLiveApi(), address = walletRef.current
      await api.session(address)
      if (!current()) return
      const result = await api.api(`attempts/${candidate.attemptId}/cancel-create`, {}).catch(error => {
        if (error.status === 409) error.code = 'cancel_create_conflict'
        if (error.status === 503 || error.status === 504) error.code = 'cancel_create_unavailable'
        throw error
      })
      if (!current()) return
      const row = result.attempt
      if (row?.attempt_id !== candidate.attemptId || row.operation !== 'create'
          || row.status !== 'Rejected' || row.error_category !== 'create_cancelled_before_hash') {
        throw new Error('Invalid cancellation result')
      }
      const refs = cache()
      if (refs.read(address)?.attemptId === candidate.attemptId) refs.clear(address)
      setReference(null)
      setAttempt(row)
      setUnresolved(rows => rows.filter(item => item.attempt_id !== candidate.attemptId))
      setSnapshot(null)
      return result.snapshot
    })
  }
  function chooseAttempt(row) {
    const ref={ attemptId:row.attempt_id,draftId:row.draft_id,operation:row.operation,
      invoiceId:row.invoice_id,wallet:row.wallet_address,chainId:row.chain_id,gateway:row.gateway_address,txHash:row.tx_hash }
    setReference(ref); setAttempt(row); cache().save(ref)
  }
  function clearInvoice() { selected.current=null;setView(null);setSnapshot(null) }
  async function readNfts() {
    return run(async current=>{const result=await createLiveApi().nfts(walletRef.current,current);if(current())setNfts(result)})
  }
  return { wallet,authenticated,view,snapshot,invoices,unresolved,reference,attempt,busy,message,nfts,
    connect,authenticate,logout,withDocumentSession,readInvoice,readMerchant,transact,recover,cancelCreate,chooseAttempt,clearInvoice,readNfts }
}
