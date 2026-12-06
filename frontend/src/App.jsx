import MerchantApp from './merchant/MerchantApp.jsx'
import './App.css'
import CustomerApp from './customer/CustomerApp.jsx'
import { useState, useSyncExternalStore } from 'react'
import { merchantMock } from './merchant/mockData.js'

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
