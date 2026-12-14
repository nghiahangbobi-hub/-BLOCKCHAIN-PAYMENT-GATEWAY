import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { createCatalogApi } from '../../../integrations/api/catalogApi.js'
import { createCatalogResource, createGameDirectory } from './catalogResource.js'
import { catalogRequest } from './catalog.js'

const api = createCatalogApi()
const readGames = createGameDirectory(api)

export function useCatalog(route) {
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
  return { ...state, loadingGame, retry: () => resource.load(request, { refreshGames: true }) }
}
