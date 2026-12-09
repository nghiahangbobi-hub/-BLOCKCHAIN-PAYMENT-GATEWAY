import MerchantApp from './merchant/MerchantApp.jsx'
import './App.css'
import CustomerApp from './customer/CustomerApp.jsx'
import { useState, useSyncExternalStore } from 'react'
import { merchantMock } from './merchant/mockData.js'
import IntegrationPage from './web3/IntegrationPage.jsx'
import LiveMerchantApp from './merchant/LiveMerchantApp.jsx'
import LiveCustomerApp from './customer/LiveCustomerApp.jsx'

const subscribe = callback => {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}

export default function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const [demo, setDemo] = useState({ invoice: merchantMock.invoice, items: [merchantMock.product], status: 'Unpaid' })
  const [authenticated, setAuthenticated] = useState(false)
  if (hash === '#/integration') return <IntegrationPage />
  const params=new URLSearchParams(hash.split('?')[1])
  const demoMode=params.get('demo')==='1'||params.has('view')
  if (!demoMode) return hash.startsWith('#/customer')
    ? <LiveCustomerApp key={params.get('invoice')||'no-invoice'} hash={hash}/>
    : <LiveMerchantApp />
  return hash.startsWith('#/customer')
    ? <CustomerApp demo={demo} setDemo={setDemo} authenticated={authenticated} setAuthenticated={setAuthenticated} />
    : <MerchantApp demo={demo} setDemo={setDemo} />
}
