import { useEffect, useRef, useState } from 'react'
import { createLiveApi, manifest } from './liveApi.js'
import { observeMetaMask } from './metamask.js'
import { documentRequest, invoiceDocumentPath, signWalletSession } from './documents.js'
import { referenceCache } from './liveContext.js'
import { displayError, recoveryState } from './liveModel.js'

export function useLivePayment() {
  const [wallet,setWallet] = useState(null), [authenticated,setAuthenticated] = useState(false)
  const [view,setView] = useState(null), [snapshot,setSnapshot] = useState(null)
  const [invoices,setInvoices] = useState([]), [unresolved,setUnresolved] = useState([])
  const [reference,setReference] = useState(null), [attempt,setAttempt] = useState(null)
  const [nfts,setNfts]=useState(null)
  const [busy,setBusy] = useState(false), [message,setMessage] = useState(null)
  const generation = useRef(0), lock = useRef(false), walletRef = useRef(null)
  const selected = useRef(null)
  const providerRef = useRef(null)
  const revocation = useRef(Promise.resolve())
  const liveApi = () => createLiveApi(providerRef.current)
  function cache() { return referenceCache(manifest,localStorage) }
  async function run(action) {
    if (lock.current) return
    lock.current = true; setBusy(true); setMessage(null)
    const epoch = generation.current
    const current = () => epoch === generation.current
    try { return await action(current) }
    catch (error) { if (current()) {
      if(error.status===401||['auth_required','session_mismatch'].includes(error.code)) { setAuthenticated(false); setInvoices([]); setUnresolved([]); setSnapshot(null) }
      setMessage(displayError(error))
    } }
    finally { if (current()) { lock.current=false; setBusy(false) } }
  }
  useEffect(() => {
    function reset() {
      generation.current++; lock.current=false; walletRef.current=null; selected.current=null
      setWallet(null); setAuthenticated(false); setView(null); setSnapshot(null); setInvoices([]); setUnresolved([])
      setReference(null); setAttempt(null); setBusy(false); setMessage('Ví/mạng đã thay đổi. Kết nối lại và đọc dữ liệu mới; không kế thừa phiên cũ.')
      setNfts(null)
      revocation.current = documentRequest('auth/logout', {}).catch(() => {})
    }
    const stop = observeMetaMask(window, provider => {
      providerRef.current = provider
      provider.on?.('accountsChanged', reset)
      provider.on?.('chainChanged', reset)
    })
    const invalidate = () => { generation.current++; lock.current = false }
    return () => {
      const provider = providerRef.current
      invalidate()
      providerRef.current = null
      stop()
      provider?.removeListener?.('accountsChanged', reset)
      provider?.removeListener?.('chainChanged', reset)
    }
  },[])

  async function connect() {
    return run(async current => {
      const api = liveApi(), address = await api.wallet(true)
      const balance = await api.provider.getBalance(address)
      if (!current()) return
      walletRef.current=address; setWallet({ address,ethWei:balance.toString() }); setAuthenticated(false)
      setInvoices([]); setUnresolved([]); setSnapshot(null); setAttempt(null)
      setView(currentView => currentView?.state === 'public' ? currentView : null)
      setNfts(null)
      setReference(cache().read(address))
      try {
        await api.session(address)
        if (!current()) return
        setAuthenticated(true)
        const rows = await api.merchant(address)
        if (current()) { setInvoices(rows.invoices); setUnresolved(rows.unresolved) }
        const id = selected.current
        if (id && current()) {
          const result = await api.checkout(id, address)
          if (current() && selected.current === id) setView(result)
        }
      } catch (error) { if (current()) { if(error.status===401)setAuthenticated(false); setMessage(displayError(error)) } }
    })
  }

  async function signIn() {
    return run(async current => {
      const api = liveApi(), address = walletRef.current
      if (!address) return
      await revocation.current
      await signWalletSession(api, address)
      if (!current()) return
      setAuthenticated(true)
      const rows = await api.merchant(address)
      if (!current()) return
      setInvoices(rows.invoices)
      setUnresolved(rows.unresolved)
      const id = selected.current
      if (id) {
        const result = await api.checkout(id, address)
        if (current() && selected.current === id) setView(result)
      }
    })
  }

  async function readInvoice(id) {
    selected.current=id
    setView(null); setSnapshot(null)
    return run(async current => {
      if (!walletRef.current) {
        const { public: data } = await documentRequest(invoiceDocumentPath(manifest, id))
        if (!current() || selected.current !== id) return
        const invoice = {
          invoiceId: data.identity.invoice_id, gatewayAddress: data.identity.gateway_address, merchant: data.merchant_address,
          originalAmount: data.original_myusd, status: data.status,
        }
        setView({ state: 'public', invoice, quote: null })
        return
      }
      const api = liveApi()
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
      const api = liveApi(), address = walletRef.current
      await api.session(address)
      const result = await api.merchant(address)
      if (current()) { setAuthenticated(true); setInvoices(result.invoices); setUnresolved(result.unresolved) }
    })
  }

  async function transact(operation,draft) {
    return run(async current => {
      const api=liveApi(), address=walletRef.current
      if (!address || !authenticated) throw Object.assign(Error(),{ code:'auth_required' })
      if (reference || unresolved.length) throw Object.assign(Error(),{ code:'unresolved' })
      const flow = api.transactions(ref => { cache().save(ref); if(current()) setReference(ref) })
      setAttempt(null)
      const result = await flow.send({ operation,wallet:address,invoiceId:view?.invoice?.invoiceId,
        orderId:draft?.orderId,items:draft?.items.map(item=>({ name:item.name,quantity:item.quantity,unit_price:item.unitPrice })),
        total:draft?.total,confirmedPaidRaw:view?.quote?.paidRaw })
      if (!current()) return
      const row=result.attempt??result
      setAttempt(row); setView(null)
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
      const api=liveApi(),address=walletRef.current
      const ref=manualHash ? { ...candidate,txHash:manualHash } : candidate
      if (!ref) return
      // Selection/cache isn't authoritative; backend verifies the authenticated resource and evidence.
      const result=await api.transactions(()=>{}).refresh(ref,address)
      if (!current()) return
      const row=result.attempt??result
      setAttempt(row)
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
  function chooseAttempt(row) {
    const ref={ attemptId:row.attempt_id,draftId:row.draft_id,operation:row.operation,
      invoiceId:row.invoice_id,wallet:row.wallet_address,chainId:row.chain_id,gateway:row.gateway_address,txHash:row.tx_hash }
    setReference(ref); setAttempt(row); cache().save(ref)
  }
  function clearInvoice() { selected.current=null;setView(null);setSnapshot(null) }
  async function readNfts() {
    return run(async current=>{const result=await liveApi().nfts(walletRef.current,current);if(current())setNfts(result)})
  }
  return { wallet,authenticated,view,snapshot,invoices,unresolved,reference,attempt,busy,message,nfts,
    connect,signIn,readInvoice,readMerchant,transact,recover,chooseAttempt,clearInvoice,readNfts }
}
