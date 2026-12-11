import { useState, useSyncExternalStore } from 'react'
import MerchantApp from './merchant/MerchantApp.jsx'
import CustomerApp from './customer/CustomerApp.jsx'
import { merchantMock } from './merchant/mockData.js'
import '../styles/components.css'
import '../styles/customer.css'
const subscribe = callback => {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}
export default function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const [demo, setDemo] = useState({ invoice: merchantMock.invoice, items: [merchantMock.product], status: 'Unpaid' })
  const [authenticated, setAuthenticated] = useState(false)
  return hash.startsWith('#/customer')
    ? <CustomerApp demo={demo} setDemo={setDemo} authenticated={authenticated} setAuthenticated={setAuthenticated} />
    : <MerchantApp demo={demo} setDemo={setDemo} />
}
