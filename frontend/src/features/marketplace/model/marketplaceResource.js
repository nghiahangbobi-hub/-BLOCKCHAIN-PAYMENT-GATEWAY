export function createMarketplaceResource() {
  const listeners = new Set()
  let state = { key: '', status: 'idle', data: null, error: null, pending: false }, generation = 0, controller
  const publish = value => { state = { ...state, ...value }; listeners.forEach(listener => listener()) }
  const cancel = () => { generation++; controller?.abort() }
  return {
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
    getSnapshot: () => state,
    cancel,
    clear(key = '') { cancel(); publish({ key, status: 'idle', data: null, error: null, pending: false }) },
    async load(key, read) {
      cancel(); const epoch = generation
      controller = new AbortController()
      publish({ key, status: 'loading', data: null, error: null, pending: false })
      try {
        const data = await read(controller.signal)
        if (epoch === generation && data !== undefined) publish({ status: 'ready', data })
      } catch (error) { if (epoch === generation) publish({ status: 'error', error, data: null }) }
    },
    async mutate(action) {
      if (state.pending || state.status !== 'ready') return
      const epoch = generation
      publish({ pending: true, error: null })
      try {
        const result = await action()
        if (epoch === generation) return result
      } catch (error) { if (epoch === generation) publish({ error }) }
      finally { if (epoch === generation) publish({ pending: false }) }
    },
  }
}
