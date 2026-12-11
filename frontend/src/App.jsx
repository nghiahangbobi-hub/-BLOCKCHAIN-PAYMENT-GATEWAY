import AppRoot from './app/AppRoot.jsx'
import WalletSessionProvider from './app/providers/WalletSessionProvider.jsx'
import './styles/components.css'
import './styles/customer.css'
import './styles/application.css'

export default function App() {
  return <WalletSessionProvider><AppRoot /></WalletSessionProvider>
}
