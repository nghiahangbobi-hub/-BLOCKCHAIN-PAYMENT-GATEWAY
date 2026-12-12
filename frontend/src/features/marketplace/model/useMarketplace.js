import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { usePayment } from '../../../app/providers/usePayment.js'
import { createMarketplaceResource } from './marketplaceResource.js'

export function useMarketplace(key, read) {
  const { wallet, authenticated, withDocumentSession } = usePayment()
  const [resource] = useState(createMarketplaceResource)
  const state = useSyncExternalStore(resource.subscribe, resource.getSnapshot)
  const scope = `${wallet?.address ?? ''}:${authenticated}:${key}`
  const reload = useCallback(() => {
    if (!authenticated || !wallet?.address) { resource.clear(scope); return }
    return resource.load(scope, signal => withDocumentSession(address => read(address, signal)))
  }, [authenticated, wallet?.address, scope, resource, withDocumentSession, read])
  useEffect(() => { reload(); return resource.cancel }, [resource, reload])
  return { ...(state.key === scope ? state : { status: 'loading', data: null, error: null, pending: false }),
    reload, mutate: action => resource.mutate(() => withDocumentSession(action)) }
}
