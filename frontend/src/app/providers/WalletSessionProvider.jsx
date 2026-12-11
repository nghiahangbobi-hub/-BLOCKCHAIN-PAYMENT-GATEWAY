import { useEffect, useState, useSyncExternalStore } from 'react'
import { createPaymentStore } from '../runtime/createPaymentStore.js'
import { createLiveApi, manifest, signOut, readPublicInvoice } from '../../integrations/web3/liveApi.js'
import { WalletSessionContext } from './WalletSessionContext.js'

export default function WalletSessionProvider({ children }) {
  const [store] = useState(() => createPaymentStore({ createApi: createLiveApi, signOut, deployment: manifest, readPublicInvoice }))
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot)
  useEffect(() => { store.start(); return () => store.stop() }, [store])
  return <WalletSessionContext.Provider value={{ ...state, ...store.actions, store }}>{children}</WalletSessionContext.Provider>
}
