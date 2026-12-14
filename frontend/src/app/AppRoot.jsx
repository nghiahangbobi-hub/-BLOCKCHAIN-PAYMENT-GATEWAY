import { useEffect, useRef } from 'react'
import { useRoute } from './routes/useRoute.js'
import { usePayment } from './providers/usePayment.js'
import CustomerLayout from './layouts/CustomerLayout.jsx'
import MerchantLayout from './layouts/MerchantLayout.jsx'
import AccountPage from '../features/account/pages/AccountPage.jsx'
import CatalogPage from '../features/catalog/pages/CatalogPage.jsx'
import CheckoutPage from '../features/checkout/pages/CheckoutPage.jsx'
import CreateInvoicePage from '../features/invoices/pages/CreateInvoicePage.jsx'
import InvoiceListPage from '../features/invoices/pages/InvoiceListPage.jsx'
import InvoiceDetailPage from '../features/invoices/pages/InvoiceDetailPage.jsx'
import LoyaltyPage from '../features/loyalty/pages/LoyaltyPage.jsx'
import DocumentsPage from '../features/documents/pages/DocumentsPage.jsx'
import MarketplaceListPage from '../features/marketplace/pages/MarketplaceListPage.jsx'
import MarketplaceDetailPage from '../features/marketplace/pages/MarketplaceDetailPage.jsx'
import OrderInvoicePage from '../features/marketplace/pages/OrderInvoicePage.jsx'
import OrderCheckoutPage from '../features/marketplace/pages/OrderCheckoutPage.jsx'
import MerchantDashboardPage from '../features/marketplace/pages/MerchantDashboardPage.jsx'
import { Card, Heading } from '../shared/ui/index.jsx'
import { useVisibleRefresh } from '../shared/lib/useVisibleRefresh.js'
import { invoiceRoute } from './routes/routes.js'
import { manifest } from '../integrations/web3/liveApi.js'

export default function AppRoot() {
  const route = useRoute()
  const payment = usePayment()
  const lastCreated = useRef(payment.createdInvoice?.attemptId)
  useEffect(() => {
    const created = payment.createdInvoice
    if (!created || lastCreated.current === created.attemptId) return
    lastCreated.current = created.attemptId
    if (route.role === 'merchant' && route.page === 'create' && !new URLSearchParams(route.hash.split('?')[1]).has('order')
      && created.wallet?.toLowerCase() === payment.wallet?.address.toLowerCase()) {
      window.location.hash = invoiceRoute('merchant', manifest, created.invoiceId)
    }
  }, [payment.createdInvoice, payment.wallet?.address, route])
  useVisibleRefresh(payment.refreshInvoice, !!route.invoiceId && ['checkout', 'detail'].includes(route.page))
  useVisibleRefresh(payment.readMerchant, route.role === 'merchant' && ['invoices', 'account'].includes(route.page) && payment.authenticated, 20000)
  useVisibleRefresh(payment.readNfts, route.page === 'loyalty' && payment.authenticated && !!payment.wallet, 20000)
  useVisibleRefresh(payment.followPending, payment.authenticated && (!!payment.reference || payment.unresolved.length > 0 || !!payment.allowancePending), 4000)
  useEffect(() => {
    document.title = `${route.title} · GameVault${route.role === 'merchant' ? ' Người bán' : ''}`
    if (window.location.hash !== route.hash) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${route.hash}`)
    }
    payment.store.actions.selectRoute(route)
  }, [route, payment.store])
  let page
  switch (route.page) {
    case 'home': case 'catalog': case 'product': page = <CatalogPage key={route.key} route={route} />; break
    case 'checkout': page = new URLSearchParams(route.hash.split('?')[1]).has('order') ? <OrderCheckoutPage key={route.key} route={route} /> : <CheckoutPage key={route.key} route={route} />; break
    case 'invoices': page = <InvoiceListPage />; break
    case 'detail': page = <InvoiceDetailPage key={route.key} route={route} />; break
    case 'create': page = new URLSearchParams(route.hash.split('?')[1]).has('order')
      ? <OrderInvoicePage key={route.key} route={route} />
      : <CreateInvoicePage key={`${route.key}:${payment.draft.draftId ?? ''}`} route={route} />; break
    case 'orders': case 'requests': page = <MarketplaceListPage key={route.key} route={route} />; break
    case 'dashboard': page = <MerchantDashboardPage />; break
    case 'order-detail': case 'request-detail': page = <MarketplaceDetailPage key={route.key} route={route} />; break
    case 'account': page = <AccountPage role={route.role} />; break
    case 'loyalty': page = <LoyaltyPage />; break
    case 'profile': case 'history': case 'documents': page = <DocumentsPage route={route} />; break
    default: page = <><Heading title="Không tìm thấy trang" /><Card><a href={`#/${route.role}/${route.role === 'merchant' ? 'invoices' : 'home'}`}>Về trang chính</a></Card></>
  }
  const Layout = route.role === 'merchant' ? MerchantLayout : CustomerLayout
  return <Layout key={route.role} route={route}>{page}</Layout>
}
