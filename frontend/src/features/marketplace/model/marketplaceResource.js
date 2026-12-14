export function createMarketplaceResource() {
  const listeners = new Set()
  let state = { key: '', status: 'idle', data: null, error: null, pending: false, refreshing: false }, generation = 0, controller
  const publish = value => { state = { ...state, ...value }; listeners.forEach(listener => listener()) }
  const cancel = () => { generation++; controller?.abort() }
  return {
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
    getSnapshot: () => state,
    cancel,
    clear(key = '') { cancel(); publish({ key, status: 'idle', data: null, error: null, pending: false, refreshing: false }) },
    async load(key, read, { background = false } = {}) {
      if (state.key === key && state.pending) return
      if (background && (state.key !== key || state.refreshing || state.status !== 'ready' || state.error)) return
      cancel(); const epoch = generation
      controller = new AbortController()
      publish(background ? { refreshing: true } : { key, status: 'loading', data: null, error: null, pending: false, refreshing: false })
      try {
        const data = await read(controller.signal)
        if (epoch === generation && data !== undefined) publish({ status: 'ready', data })
      } catch (error) {
        if (epoch === generation && (!background || [401, 403, 404].includes(error.status))) {
          publish({ status: 'error', error, data: null })
        }
      } finally { if (epoch === generation && background) publish({ refreshing: false }) }
    },
    async mutate(action) {
      if (state.pending || state.status !== 'ready') return
      if (state.refreshing) cancel()
      const epoch = generation
      publish({ pending: true, refreshing: false, error: null })
      try {
        const result = await action()
        if (epoch === generation) return result
      } catch (error) { if (epoch === generation) publish({ error }) }
      finally { if (epoch === generation) publish({ pending: false }) }
    },
  }
}
