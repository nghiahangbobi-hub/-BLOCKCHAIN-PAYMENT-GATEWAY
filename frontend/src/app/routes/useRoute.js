import { useMemo, useSyncExternalStore } from 'react'
import { resolveRoute } from './routes.js'
const subscribe = callback => {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return useMemo(() => resolveRoute(hash), [hash])
}
