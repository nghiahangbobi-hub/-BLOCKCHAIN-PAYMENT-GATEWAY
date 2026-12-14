import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { createCatalogApi } from '../../../integrations/api/catalogApi.js'
import { createCatalogResource, createGameDirectory } from './catalogResource.js'
import { catalogRequest } from './catalog.js'
import { usePayment } from '../../../app/providers/usePayment.js'
import { useVisibleRefresh } from '../../../shared/lib/useVisibleRefresh.js'
import { useCallback } from 'react'

const api = createCatalogApi()
const readGames = createGameDirectory(api)

export function useCatalog(route) {
  const { revision = 0 } = usePayment()
  const [resource] = useState(() => createCatalogResource(api, readGames))
  const state = useSyncExternalStore(resource.subscribe, resource.getSnapshot)
  const request = useMemo(() => catalogRequest(route.page, route.hash), [route.page, route.hash])
  const loadingGame = ['catalog', 'product'].includes(request.page) && ['tft', 'gta6'].includes(request.game)
    ? request.game : null
  useEffect(() => {
    let active = true
    // Only start a read after the matching effect survives mount/cleanup in StrictMode.
    queueMicrotask(() => { if (active) void resource.load(request) })
    return () => {
      active = false
      resource.cancel()
    }
  }, [resource, request])
  const refresh = useCallback(() => { if (request.page !== 'home') void resource.load(request, { background: true }) }, [resource, request])
  useEffect(() => { if (revision) refresh() }, [revision, refresh])
  useVisibleRefresh(refresh, request.page !== 'home', 20000)
  return { ...state, loadingGame, retry: () => resource.load(request, { refreshGames: true }) }
}
