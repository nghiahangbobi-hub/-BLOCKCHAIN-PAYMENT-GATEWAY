import { BrowserProvider, Contract, getAddress } from 'ethers'
import manifest from '#gamevault-manifest'
import { createPaymentApi } from '../api/paymentApi.js'
import { createReadIntegration } from './readIntegration.js'
import { createTransactions, operationsClient } from './transactions.js'
import { quoteView,walletData } from '../../features/transactions/model/transactionModel.js'
import { readInvoiceReward } from '../../features/loyalty/model/loyalty.js'
import { createAllowanceClient } from './allowance.js'
import { invoiceDocumentPath, putDocument } from '../api/documentApi.js'

export { manifest }
export const networkName = manifest.environment === 'local-simulation' ? 'Hardhat Local' : 'Sepolia'
const fail = code => { throw Object.assign(Error(code),{ code }) }
const auth = operationsClient({ base: '/api/auth' })
let sessionChange = Promise.resolve()

function changeSession(action) {
  const pending = sessionChange.then(action)
  sessionChange = pending.catch(() => {})
  return pending
}

export function signOut() {
  return changeSession(() => auth('logout', {}))
}

export function readPublicInvoice(id, options) {
  return createPaymentApi({ manifest, baseUrl: new URL('/api/', window.location.origin).href }).readInvoice(id, options)
}

export function createLiveApi(ethereum = window.ethereum) {
  if (!ethereum) fail('missing_wallet')
  const provider = new BrowserProvider(ethereum)
  const api = operationsClient()
  const read = createReadIntegration({ manifest, provider, apiBaseUrl: new URL('/api/',window.location.origin).href })
  const contract = name => new Contract(manifest.contracts[name].address,manifest.contracts[name].abi,provider)
  async function wallet(request = false) {
    let accounts
    try {
      accounts = await provider.send(request ? 'eth_requestAccounts':'eth_accounts',[])
    } catch (error) {
      if (!request) throw error
      const code = error?.info?.error?.code ?? error?.error?.code ?? error?.code
      if (Number(code) === -32002) fail('wallet_request_pending')
      if (Number(code) === 4001 || code === 'ACTION_REJECTED') fail('wallet_connection_rejected')
      fail('wallet_connection_failed')
    }
    if (!accounts.length) fail('missing_wallet')
    const network = await provider.getNetwork().catch(() => fail('wallet_rpc_unavailable'))
    if (network.chainId !== BigInt(manifest.chainId)) fail('network_mismatch')
    return getAddress(accounts[0])
  }
  async function session(address) {
    await sessionChange
    const current = await wallet()
    if (current !== getAddress(address)) fail('session_mismatch')
    const row = await api('session')
    if (getAddress(row.wallet) !== current || row.chain_id !== manifest.chainId) fail('session_mismatch')
    return row
  }
  return {
    provider, api, wallet, session,
    async publishInvoice(invoiceId, address) {
      await session(address)
      const gateway = manifest.contracts.PaymentGateway.address
      const result = await putDocument(invoiceDocumentPath({ invoice_id: invoiceId, gateway_address: gateway }), address)
      if (result?.invoice_id !== invoiceId || result.chain_id !== manifest.chainId
        || getAddress(result.gateway_address) !== getAddress(gateway) || typeof result.cid !== 'string' || !result.cid) {
        fail('invalid_response')
      }
      return result
    },
    allowance: () => createAllowanceClient({ manifest, provider, session, wallet }),
    async signIn(address, current) {
      if (await wallet() !== getAddress(address)) fail('session_mismatch')
      if (!current()) return
      const { nonce, message } = await auth('challenge', { wallet: address, chain_id: manifest.chainId })
      if (!current()) return
      const signer = await provider.getSigner(address)
      if (!current()) return
      const signature = await signer.signMessage(message)
      await changeSession(async () => {
        if (!current()) return
        if (await wallet() !== getAddress(address)) fail('session_mismatch')
        if (current()) await auth('verify', { nonce, signature })
      })
      if (current()) return session(address)
    },
    async invoice(id) { return read.readInvoice(id) },
    async checkout(id,address) {
      const result = await read.readInvoice(id)
      if (!result.invoice || result.invoice.status !== 'Unpaid' || !address) return { ...result, quote: null }
      if (await wallet() !== getAddress(address)) fail('session_mismatch')
      const [raw,allowance,balance,nftCount] = await Promise.all([
        contract('PaymentGateway').quoteInvoice(BigInt(id),address),
        contract('MyUSD').allowance(address,manifest.contracts.PaymentGateway.address),
        contract('MyUSD').balanceOf(address),contract('MyUSDLoyaltyNFT').balanceOf(address),
      ])
      if (await wallet() !== getAddress(address)) fail('session_mismatch')
      return { ...result, quote: quoteView(raw), allowance, balance, nftCount: nftCount.toString() }
    },
    async unresolved(address) {
      await session(address)
      const rows = await api(`attempts/unresolved?gateway_address=${encodeURIComponent(manifest.contracts.PaymentGateway.address)}`)
      return walletData([], rows, address, manifest).unresolved
    },
    async invoiceReward(invoice) {
      try {
        if ((await provider.getNetwork()).chainId !== BigInt(manifest.chainId)) return { status: 'unavailable' }
        const result = await readInvoiceReward({ collection: contract('MyUSDLoyaltyNFT'),
          gateway: manifest.contracts.PaymentGateway.address, invoice })
        return (await provider.getNetwork()).chainId === BigInt(manifest.chainId) ? result : { status: 'unavailable' }
      } catch { return { status: 'unavailable' } }
    },
    async merchant(address) {
      await session(address)
      const query = `gateway_address=${encodeURIComponent(manifest.contracts.PaymentGateway.address)}`
      const [invoices,unresolved] = await Promise.all([api(`invoices?${query}`),api(`attempts/unresolved?${query}`)])
      const result = walletData(invoices,unresolved,address,manifest)
      const observed = await Promise.all(result.invoices.map(async row => {
        const current = await read.readInvoice(row.index.invoice_id)
        if (current.state !== 'consistent' || current.invoice.status !== row.chain_observation.status
          || current.invoice.merchant.toLowerCase() !== address.toLowerCase()) fail('synchronizing')
        return { ...row, invoice: current.invoice }
      }))
      return { ...result, invoices: observed }
    },
    async nfts(address,current) {
      if(await wallet()!==getAddress(address))fail('session_mismatch')
      const collection=contract('MyUSDLoyaltyNFT')
      const [count,bps]=await Promise.all([collection.balanceOf(address),collection.discountBps(address)])
      const tokens=[]
      for(let i=0n;i<count;i++) {
        if(!current())return null
        const id=await collection.tokenOfOwnerByIndex(address,i)
        let uri=null
        try {uri=await collection.tokenURI(id)} catch { /* Metadata failure never changes payment/tier. */ }
        tokens.push({id:id.toString(),uri})
      }
      if(await wallet()!==getAddress(address))fail('session_mismatch')
      return {count:count.toString(),discountBps:Number(bps),tokens}
    },
    async assets(address) {
      if (await wallet() !== getAddress(address)) fail('session_mismatch')
      const [myusd, allowance, ethWei, count] = await Promise.all([
        contract('MyUSD').balanceOf(address), contract('MyUSD').allowance(address, manifest.contracts.PaymentGateway.address),
        provider.getBalance(address), contract('MyUSDLoyaltyNFT').balanceOf(address),
      ])
      if (await wallet() !== getAddress(address)) fail('session_mismatch')
      return { myusd: myusd.toString(), allowance: allowance.toString(), ethWei: ethWei.toString(), nftCount: count.toString() }
    },
    transactions(onReference) { return createTransactions({ manifest,provider,api,onReference }) },
  }
}
