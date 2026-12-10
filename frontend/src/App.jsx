import { lazy, Suspense, useSyncExternalStore } from 'react'
import Storefront from './customer/Storefront.jsx'
import './App.css'

const Merchant = lazy(() => import('./merchant/LiveMerchantApp.jsx'))
const Customer = lazy(() => import('./customer/LiveCustomerApp.jsx'))
const subscribe = callback => {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}

export default function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const params = new URLSearchParams(location.search)
  const invoice = params.get('invoice')
  const route = hash.startsWith('#/customer') || hash.startsWith('#/merchant') ? hash
    : invoice ? '#/customer/live?' + params.toString()
      : params.get('checkout') === 'merchant' ? '#/merchant/invoices'
        : params.get('checkout') === 'customer' ? '#/customer/live' : ''
  if (!route || route.split('?')[0] === '#/customer/home') return <Storefront gameId={params.get('game')} />
  return <Suspense fallback={<p role="status">Đang mở hóa đơn và thanh toán…</p>}>
    {route.startsWith('#/merchant') ? <Merchant /> : <Customer key={new URLSearchParams(route.split('?')[1]).get('invoice') ?? 'checkout'} hash={route} />}
  </Suspense>
}
