import { useEffect, useState, useSyncExternalStore } from 'react'
import { createCatalogApi } from '../../../integrations/api/catalogApi.js'
import { createCatalogResource } from './catalogResource.js'
import { catalogRequest } from './catalog.js'

export function useCatalog(route) {
  const [resource] = useState(() => createCatalogResource(createCatalogApi()))
  const state = useSyncExternalStore(resource.subscribe, resource.getSnapshot)
  useEffect(() => {
    resource.load(catalogRequest(route.page, route.hash))
    return resource.cancel
  }, [resource, route.page, route.hash])
  return { ...state, retry: () => resource.load(catalogRequest(route.page, route.hash)) }
}
