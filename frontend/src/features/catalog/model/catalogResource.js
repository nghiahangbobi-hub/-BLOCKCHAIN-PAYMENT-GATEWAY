// Public game metadata can be reused across routes. A route change cannot
// cancel a directory request another route may be waiting on.
export function createGameDirectory(api, { ttl = 60000, now = Date.now } = {}) {
  let cached, pending
  return (refresh = false) => {
    if (pending) return pending
    if (!refresh && cached && now() < cached.expiresAt) return Promise.resolve(cached.games)
    if (refresh) cached = null
    pending = api.games({ signal: AbortSignal.timeout(10000) }).then(games => {
      cached = { games, expiresAt: now() + ttl }
      return games
    }).finally(() => { pending = null })
    return pending
  }
}

// Each load has a generation so late or aborted responses cannot replace a new selection.
export function createCatalogResource(api, readGames = createGameDirectory(api)) {
  let state = { status: 'loading', games: [], rows: [], product: null, game: null, total: 0, limit: 24, offset: 0 }
  let generation = 0, controller, activeRequest
  const listeners = new Set()
  const publish = next => { state = next; for (const listener of listeners) listener() }
  const cancel = () => { generation++; controller?.abort() }
  return {
    getSnapshot: () => state,
    subscribe: listener => { listeners.add(listener); return () => listeners.delete(listener) },
    cancel,
    async load(request, { refreshGames = false, background = false } = {}) {
      const key = JSON.stringify(request)
      if (background && (state.status !== 'ready' || state.refreshing || activeRequest !== key)) return
      cancel()
      activeRequest = key
      const current = generation
      controller = new AbortController()
      const signal = controller.signal
      publish(background ? { ...state, refreshing: true } : { ...state, status: 'loading', rows: [], product: null, offset: request.offset })
      if (request.invalid || (request.page === 'product' && (!request.game || !request.code))) {
        publish({ ...state, status: 'not-found' }); return
      }
      try {
        if (request.page === 'product') {
          // The detail endpoint verifies the game is active and binds the product to it.
          const product = await api.detail({ game: request.game, code: request.code, signal })
          if (current === generation) publish({ ...state, status: 'ready', refreshing: false, product })
          return
        }
        const [games, result] = await Promise.all([
          readGames(refreshGames),
          request.page === 'home' ? null : api.products({ game: request.game, offset: request.offset, limit: 24, signal }),
        ])
        if (current !== generation) return
        const game = games.find(item => item.id === request.game) ?? null
        if (request.game && !game) { publish({ ...state, status: 'not-found' }); return }
        publish({ status: 'ready', refreshing: false, games, game, product: null,
          rows: request.page === 'catalog' ? result.items : [], total: result?.total ?? 0,
          limit: 24, offset: request.offset })
      } catch (error) {
        if (current !== generation) return
        controller.abort()
        if (background && error?.code !== 'not_found') publish({ ...state, refreshing: false })
        else publish({ ...state, rows: [], product: null, refreshing: false, status: error?.code === 'not_found' ? 'not-found' : 'error' })
      }
    },
  }
}
