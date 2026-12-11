// Each load has a generation so late or aborted responses cannot replace a new selection.
export function createCatalogResource(api) {
  let state = { status: 'loading', games: [], rows: [], product: null, game: null, total: 0, limit: 24, offset: 0 }
  let generation = 0, controller
  const listeners = new Set()
  const publish = next => { state = next; for (const listener of listeners) listener() }
  const cancel = () => { generation++; controller?.abort() }
  return {
    getSnapshot: () => state,
    subscribe: listener => { listeners.add(listener); return () => listeners.delete(listener) },
    cancel,
    async load(request) {
      cancel()
      const current = generation
      controller = new AbortController()
      const signal = controller.signal
      publish({ ...state, status: 'loading', rows: [], product: null, offset: request.offset })
      if (request.invalid || (request.page === 'product' && (!request.game || !request.code))) {
        publish({ ...state, status: 'not-found' }); return
      }
      try {
        const [games, result] = await Promise.all([
          api.games({ signal }),
          request.page === 'home' ? null : request.page === 'product'
            ? api.detail({ game: request.game, code: request.code, signal })
            : api.products({ game: request.game, offset: request.offset, limit: 24, signal }),
        ])
        if (current !== generation) return
        const game = games.find(item => item.id === request.game) ?? null
        if (request.game && !game) { publish({ ...state, status: 'not-found' }); return }
        publish({ status: 'ready', games, game, product: request.page === 'product' ? result : null,
          rows: request.page === 'catalog' ? result.items : [], total: result?.total ?? 0,
          limit: 24, offset: request.offset })
      } catch (error) {
        if (current !== generation) return
        controller.abort()
        publish({ ...state, status: error?.code === 'not_found' ? 'not-found' : 'error' })
      }
    },
  }
}
