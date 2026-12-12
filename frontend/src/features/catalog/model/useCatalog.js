import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { createCatalogApi } from '../../../integrations/api/catalogApi.js'
import { createCatalogResource } from './catalogResource.js'
import { catalogRequest } from './catalog.js'

export function useCatalog(route) {
  const [resource] = useState(() => createCatalogResource(createCatalogApi()))
  const state = useSyncExternalStore(resource.subscribe, resource.getSnapshot)
  const request = useMemo(() => catalogRequest(route.page, route.hash), [route.page, route.hash])
  const loadingGame = request.page === 'catalog' && !request.offset && ['tft', 'gta6'].includes(request.game)
    ? request.game : null
  const [intro, setIntro] = useState(Boolean(loadingGame))
  useEffect(() => {
    resource.load(request)
    // CatalogPage is keyed by route. Only the first successful load waits for the artwork.
    const timer = loadingGame ? setTimeout(() => setIntro(false), 1500) : undefined
    return () => {
      clearTimeout(timer)
      resource.cancel()
    }
  }, [resource, request, loadingGame])
  return { ...state, loadingGame, status: intro && state.status === 'ready' ? 'loading' : state.status,
    retry: () => { setIntro(false); resource.load(request) } }
}
