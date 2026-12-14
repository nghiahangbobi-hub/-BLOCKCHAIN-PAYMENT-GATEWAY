import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { usePayment } from '../../../app/providers/usePayment.js'
import { createMarketplaceResource } from './marketplaceResource.js'
import { useVisibleRefresh } from '../../../shared/lib/useVisibleRefresh.js'

export function useMarketplace(key, read, { autoRefresh = true } = {}) {
  const { wallet, authenticated, withDocumentSession, perform, revision = 0, setWorkflowGame } = usePayment()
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
  useEffect(() => { if (revision) void refresh() }, [revision, refresh])
  const game = state.data?.order?.product_snapshot?.game_code ?? state.data?.request?.product_snapshot?.game_code ?? state.data?.product_snapshot?.game_code
  useEffect(() => { if (game) setWorkflowGame?.(game) }, [game, setWorkflowGame])
  useVisibleRefresh(refresh, autoRefresh && authenticated && !!wallet)
  async function mutate(action, { transaction = false, label } = {}) {
    const execute = () => withDocumentSession(action)
    const key = resource.getSnapshot().key
    const result = await resource.mutate(() => transaction || !perform ? execute() : perform(execute, { label }))
    // The mutation lock must be released before refetching. This also covers
    // chain recovery, whose completion invalidates all visible resources.
    if (resource.getSnapshot().key === key) await reload()
    return result
  }
  return { ...(state.key === scope ? state : { status: 'loading', data: null, error: null, pending: false }),
    reload, mutate }
}
