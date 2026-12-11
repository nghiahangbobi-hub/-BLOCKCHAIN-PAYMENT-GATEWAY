import { useContext } from 'react'
import { WalletSessionContext } from './WalletSessionContext.js'
export function usePayment() {
  const value = useContext(WalletSessionContext)
  if (!value) throw Error('WalletSessionProvider is required')
  return value
}
