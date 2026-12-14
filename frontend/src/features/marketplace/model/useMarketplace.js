import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { usePayment } from '../../../app/providers/usePayment.js'
import { createMarketplaceResource } from './marketplaceResource.js'
import { useVisibleRefresh } from '../../../shared/lib/useVisibleRefresh.js'

export function useMarketplace(key, read, { autoRefresh = true } = {}) {
  const { wallet, authenticated, withDocumentSession } = usePayment()
  const [resource] = useState(createMarketplaceResource)
  const state = useSyncExternalStore(resource.subscribe, resource.getSnapshot)
  const scope = `${wallet?.address ?? ''}:${authenticated}:${key}`
  const load = useCallback((background = false) => {
    if (!authenticated || !wallet?.address) { resource.clear(scope); return }
    return resource.load(scope, signal => withDocumentSession(address => read(address, signal)), { background })
  }, [authenticated, wallet?.address, scope, resource, withDocumentSession, read])
  const reload = useCallback(() => load(), [load])
  const refresh = useCallback(() => load(true), [load])
  useEffect(() => { reload(); return resource.cancel }, [resource, reload])
  useVisibleRefresh(refresh, autoRefresh && authenticated && !!wallet)
  return { ...(state.key === scope ? state : { status: 'loading', data: null, error: null, pending: false }),
    reload, mutate: action => resource.mutate(() => withDocumentSession(action)) }
}
