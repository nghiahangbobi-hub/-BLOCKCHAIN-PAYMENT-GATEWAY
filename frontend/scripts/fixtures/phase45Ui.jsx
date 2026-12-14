import MarketplaceDetailPage from '../../src/features/marketplace/pages/MarketplaceDetailPage.jsx'
import MarketplaceListPage from '../../src/features/marketplace/pages/MarketplaceListPage.jsx'
// Browser-only visual fixture. Never imported by the application entry point.
// It supplies a test context, not SIWE/payment verification or a live demo mode.
import { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { WalletSessionContext } from '../../src/app/providers/WalletSessionContext.js'
import { useRoute } from '../../src/app/routes/useRoute.js'
import SiteLayout from '../../src/app/layouts/SiteLayout.jsx'
import LoyaltyPage from '../../src/features/loyalty/pages/LoyaltyPage.jsx'
import AccountPage from '../../src/features/account/pages/AccountPage.jsx'
import InvoiceListPage from '../../src/features/invoices/pages/InvoiceListPage.jsx'
import InvoiceDetailPage from '../../src/features/invoices/pages/InvoiceDetailPage.jsx'
import OrderCheckoutPage from '../../src/features/marketplace/pages/OrderCheckoutPage.jsx'
import CatalogPage from '../../src/features/catalog/pages/CatalogPage.jsx'
import { displayError } from '../../src/features/transactions/model/transactionModel.js'
import { manifest } from '../../src/integrations/web3/liveApi.js'
import '../../src/index.css'
import '../../src/styles/components.css'
import '../../src/styles/customer.css'
import '../../src/styles/application.css'
import '../../src/styles/marketplace.css'

const uuid = n => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const merchant = '0x' + '11'.repeat(20), customer = '0x' + '22'.repeat(20)
window.__reviewActions = []
export default function Fixture() {
  const route = useRoute(), scenario = new URLSearchParams(window.location.search).get('scenario') ?? 'standard'
  const [dismissed, setDismissed] = useState(false)
  const [workflowHidden, setWorkflowHidden] = useState(false)
  const payment = useMemo(() => {
    const wallet = { address: route.role === 'merchant' ? merchant : customer, ethWei: '1000000000000000000' }
    const invoice = { invoiceId: '7', orderId: uuid(1), merchant, customer, status: 'Paid', originalAmount: '120.00', paidAmount: '120.00', discountAmount: '0.00' }
    if (scenario === 'review') invoice.customer = merchant
    const unpaid = ['insufficient', 'approve', 'pay', 'pending', 'unknown', 'failed', 'rejected', 'quote_changed'].includes(scenario)
    if (unpaid) Object.assign(invoice, { status: 'Unpaid', customer: null, paidAmount: null })
    if (scenario === 'withdrawn') invoice.status = 'Withdrawn'
    const problem = ['invoice_not_found', 'rpc_timeout', 'quote_changed'].includes(scenario)
    const authIssue = ['session_expired', 'network_mismatch', 'missing_wallet', 'wallet_changed', 'ACTION_REJECTED'].includes(scenario)
    const issue = authIssue ? { code: scenario, activity: 'wallet' } : problem ? { code: scenario, invoiceId: '7', activity: 'invoice' } : null
    const attemptStatus = { success: 'Success', pending: 'Pending', unknown: 'Unknown', failed: 'Failed', rejected: 'Unknown' }[scenario]
    const attempt = attemptStatus && { invoice_id: '7', operation: 'pay', status: attemptStatus, attempt_id: uuid(5) }
    const reference = attempt && scenario !== 'failed' ? { attemptId: uuid(5), operation: 'pay', invoiceId: '7',
      phase: scenario === 'rejected' ? 'wallet_rejected' : 'sent' } : null
    const index = { invoice_id: '7', order_id: uuid(1), original_amount: '120.00', draft_id: scenario === 'manual' ? uuid(9) : uuid(3),
      merchant_address: merchant, chain_id: manifest.chainId, gateway_address: manifest.contracts.PaymentGateway.address }
    const counts = { metadata: ['1', 1000], standard: ['0', 0], silver: ['2', 1000], gold: ['4', 1500], diamond: ['5', 2000], inconsistent: ['3', 1000] }
    const [count, discountBps] = counts[scenario] ?? counts.standard
    const action = name => async () => { window.__reviewActions.push(name) }
    const disconnected = ['disconnected', 'network_mismatch', 'wallet_changed', 'missing_wallet'].includes(scenario)
    const flowError = { unknown: 'rpc_timeout', failed: 'transaction_failed', rejected: 'ACTION_REJECTED' }[scenario]
    const workflow = flowError || ['pending', 'workflow-tft', 'workflow-gta', 'workflow-wallet'].includes(scenario)
      ? { id: 1, kind: route.role === 'merchant' ? 'create' : 'pay', state: flowError ? 'error' : 'pending',
        phase: scenario === 'workflow-wallet' ? 'wallet' : 'verifying', error: flowError,
        game: scenario === 'workflow-gta' ? 'gta6' : 'tft' } : null
    return { wallet: disconnected ? null : wallet, authenticated: !disconnected && !authIssue,
      busy: scenario === 'loading', message: scenario === 'nft-error' ? 'Chưa tải được NFT.' : issue ? displayError(issue) : null, issue,
      assets: { myusd: '47100', ethWei: '9990000000000000000', allowance: '0', nftCount: count },
      nfts: ['loading', 'nft-error', 'disconnected'].includes(scenario) ? null : { count, discountBps, tokens: scenario === 'metadata' ? [{ id: '1', uri: null }] : [] },
      invoices: [{ index, chain_observation: { status: 'Paid' }, invoice }], merchantLoaded: true, unresolved: [], reference,
      sessionNotice: scenario === 'session_expired' && !dismissed ? { id: 1, reason: 'expired' } : null,
      dismissSessionNotice: () => setDismissed(true),
      workflow, workflowHidden, dismissWorkflow: () => setWorkflowHidden(true), showWorkflow: () => setWorkflowHidden(false),
      perform: async action => action(),
      attempt, recover: action('recover'),
      view: problem && !unpaid ? null : { state: 'consistent', invoice,
        balance: scenario === 'insufficient' ? 1000n : 20000n, allowance: scenario === 'approve' ? 0n : 12000n,
        quote: scenario === 'approve' ? { paid: '108.00', paidRaw: '10800', discount: '12.00', discountBps: 1000 }
          : unpaid ? { paid: '120.00', paidRaw: '12000', discount: '0.00', discountBps: 0 } : null },
      readInvoiceReward: async () => scenario === 'reward-pending' ? new Promise(() => {}) : scenario === 'reward-error' ? { status: 'unavailable' } : { status: 'minted', tokenId: '7' },
      snapshot: { total_amount: '120.00', exchange_rate: '25000', items: [{ name: 'Hóa đơn thủ công', quantity: '1' }] },
      withDocumentSession: async action => action(wallet.address), readAssets: action('readAssets'), readNfts: action('readNfts'), readMerchant: action('readMerchant'),
      readInvoice: action('readInvoice'), clearInvoice: action('clearInvoice'), connect: action('connect'), authenticate: action('authenticate'),
      logout: action('logout'), checkSession: action('checkSession'), clearLocalSession: action('clearLocalSession'), transact: action('transact'),
    }
  }, [route.role, scenario, dismissed, workflowHidden])
  const page = route.page === 'request-detail' ? <MarketplaceDetailPage route={route} />
    : route.page === 'orders' ? <MarketplaceListPage route={route} />
    : route.page === 'catalog' ? <CatalogPage route={route} /> : route.page === 'loyalty' ? <LoyaltyPage /> : route.page === 'account' ? <AccountPage role={route.role} />
    : route.page === 'invoices' ? <InvoiceListPage /> : route.page === 'detail' ? <InvoiceDetailPage route={route} /> : <OrderCheckoutPage route={route} />
  return <WalletSessionContext value={payment}><SiteLayout route={route}>{page}</SiteLayout></WalletSessionContext>
}
createRoot(document.getElementById('root')).render(<Fixture />)
