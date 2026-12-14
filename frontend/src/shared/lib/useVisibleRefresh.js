import { useEffect } from 'react'

export function useVisibleRefresh(refresh, enabled = true, interval = 12000) {
  useEffect(() => {
    if (!enabled || typeof refresh !== 'function') return
    let last = Date.now()
    function check() {
      if (document.visibilityState !== 'visible' || Date.now() - last < 1000) return
      last = Date.now()
      void refresh()
    }
    const timer = window.setInterval(check, interval)
    window.addEventListener('focus', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [enabled, interval, refresh])
}
