// Test-only runtime boundary. No wallet, live API, RPC or database is contacted.
import { useEffect, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { createPaymentStore } from '../../src/app/runtime/createPaymentStore.js'
import { WalletSessionContext } from '../../src/app/providers/WalletSessionContext.js'
import AppRoot from '../../src/app/AppRoot.jsx'
import { manifest } from '../../src/integrations/web3/liveApi.js'
import '../../src/index.css'
import '../../src/styles/components.css'
import '../../src/styles/customer.css'
import '../../src/styles/application.css'
import '../../src/styles/marketplace.css'

const uuid = n => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const merchant = '0x' + '11'.repeat(20), customer = '0x' + '22'.repeat(20)
const gateway = manifest.contracts.PaymentGateway.address.toLowerCase()
const scenario = new URLSearchParams(window.location.search).get('scenario') ?? 'create'
const role = ['pay', 'approve', 'cancel', 'purchase'].includes(scenario) ? 'customer' : 'merchant'
const owner = role === 'merchant' ? merchant : customer
const game = new URLSearchParams(window.location.search).get('game') ?? 'tft'
const ledger = { confirmed: false, sends: 0, writes: 0, checks: 0, created: ['pay', 'approve', 'withdraw'].includes(scenario),
  paid: scenario === 'withdraw', withdrawn: false, allowance: scenario === 'approve' ? 0n : 12000n,
  requestStatus: ['reject', 'cancel', 'request-approve', 'purchase'].includes(scenario) ? 'PENDING' : 'APPROVED', attempt: null }
const snapshotProduct = { name: 'Tài khoản kiểm thử', code: 'TEST-01', game_code: game, game_name: game === 'tft' ? 'TFT' : 'GTA 6' }
const request = () => ({ request_id: uuid(1), product_id: uuid(4), customer_wallet: customer, merchant_wallet: merchant,
  price_snapshot: '120.00', product_snapshot: snapshotProduct, status: ledger.requestStatus,
  order_id: ledger.requestStatus === 'APPROVED' ? uuid(2) : null })
const order = () => ({ ...request(), order_id: uuid(2), draft_id: uuid(3), expected_payer: customer,
  status: ledger.paid ? 'PAID' : ledger.created ? 'AWAITING_PAYMENT' : 'AWAITING_INVOICE',
  chain_id: manifest.chainId, gateway_address: gateway, invoice_id: ledger.created ? '7' : null,
  actual_payer: ledger.paid ? customer : null, verified_tx_hash: ledger.paid ? '0x' + 'ab'.repeat(32) : null })
const draft = () => ({ draft_id: uuid(3), chain_id: manifest.chainId, gateway_address: gateway, merchant_address: merchant,
  order_id: uuid(1), total_amount: '120.00', exchange_rate: '25000.00', items: [{ name: snapshotProduct.name, quantity: '1', unit_price: '120.00' }] })
const invoice = () => ({ invoiceId: '7', orderId: uuid(1), chainId: manifest.chainId, gatewayAddress: gateway,
  merchant, customer: ledger.paid ? customer : null, originalAmount: '120.00',
  status: ledger.withdrawn ? 'Withdrawn' : ledger.paid ? 'Paid' : 'Unpaid', paidAmount: ledger.paid ? '120.00' : null, discountAmount: ledger.paid ? '0.00' : null })
const client = {
  wallet: async () => owner, provider: { getBalance: async () => 10n ** 18n },
  session: async () => ({ wallet: owner, chain_id: manifest.chainId }),
  checkout: async () => ({ state: 'consistent', invoice: invoice(), balance: 100000n, allowance: ledger.allowance,
    quote: ledger.paid ? null : { original: '120.00', paid: '120.00', paidRaw: '12000', discount: '0.00', discountBps: 0 } }),
  merchant: async () => ({ invoices: ledger.created ? [{ index: { ...draft(), invoice_id: '7', original_amount: '120.00' },
    chain_observation: { status: invoice().status }, invoice: invoice() }] : [], unresolved: [] }),
  unresolved: async () => [],
  assets: async () => ({ myusd: ledger.paid && role === 'customer' ? '88000' : '100000', allowance: String(ledger.allowance),
    ethWei: String(10n ** 18n), nftCount: ledger.paid ? '1' : '0' }),
  nfts: async () => ({ count: ledger.paid ? '1' : '0', discountBps: ledger.paid ? 1000 : 0, tokens: [] }),
  invoiceReward: async () => ({ status: 'minted', tokenId: '7' }),
  api: async path => path.startsWith('drafts/') ? draft() : { attempt: ledger.attempt },
  transactions: callback => ({
    async send({ operation }) {
      ledger.sends++
      const reference = { attemptId: uuid(5), draftId: uuid(3), operation, wallet: owner, gateway, chainId: manifest.chainId }
      callback({ ...reference, phase: 'preparing' })
      callback(reference)
      await new Promise(resolve => setTimeout(resolve, 80))
      callback({ ...reference, txHash: '0x' + 'ab'.repeat(32) })
      ledger.attempt = { attempt_id: uuid(5), draft_id: uuid(3), operation, wallet_address: owner, status: 'Pending', invoice_id: operation === 'create' ? null : '7' }
      return ledger.attempt
    },
    async refresh() {
      ledger.checks++
      if (!ledger.confirmed) return ledger.attempt
      const operation = ledger.attempt.operation
      if (operation === 'create') ledger.created = true
      if (operation === 'approve') ledger.allowance = 12000n
      if (operation === 'pay') { ledger.paid = true; ledger.allowance = 0n }
      if (operation === 'withdraw') ledger.withdrawn = true
      ledger.attempt = { ...ledger.attempt, status: 'Success', invoice_id: '7' }
      return ledger.attempt
    },
  }),
}
window.__workflowTest = {
  confirm: () => { ledger.confirmed = true },
  alreadyCreated: () => { ledger.created = true },
  counts: () => ({ sends: ledger.sends, checks: ledger.checks, writes: ledger.writes }),
  api({ path, method }) {
    if (method !== 'GET') ledger.writes++
    if (path === '/api/purchase-requests' && method === 'POST') return request()
    if (path.endsWith('/approve')) { ledger.requestStatus = 'APPROVED'; return { request: request(), order: order() } }
    if (path.endsWith('/reject')) { ledger.requestStatus = 'REJECTED'; return request() }
    if (path.endsWith('/cancel')) { ledger.requestStatus = 'CANCELLED'; return request() }
    if (path === '/api/purchase-requests/' + uuid(1)) return request()
    if (path === '/api/orders/' + uuid(2) || path === '/api/merchant/orders/' + uuid(2)) return order()
    if (path === '/api/orders/mine') return { items: [order()] }
    if (path.startsWith('/api/operations/drafts/')) return draft()
    if (path === '/api/merchant/purchase-requests' || path === '/api/purchase-requests/mine') return { items: [request()] }
    if (path === '/api/catalog/games') return { items: [{ code: game, name: game, description: null, cover_image_url: null }] }
    if (path.startsWith('/api/catalog/games/')) return { product_id: uuid(4), code: 'TEST-01', name: snapshotProduct.name,
      game_code: game, game_name: game, description: null, attributes: {}, price_myusd: '120.00', is_demo: true, primary_image: null }
    return null
  },
}
export default function Runtime() {
  const [store] = useState(() => createPaymentStore({ createApi: () => client, deployment: manifest,
    ethereum: { on() {}, removeListener() {} }, storage: localStorage, readPublicInvoice: async () => invoice() }))
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot)
  useEffect(() => { store.start(); return () => store.stop() }, [store])
  return <WalletSessionContext value={{ ...state, ...store.actions, store }}><AppRoot /></WalletSessionContext>
}
createRoot(document.getElementById('root')).render(<Runtime />)
