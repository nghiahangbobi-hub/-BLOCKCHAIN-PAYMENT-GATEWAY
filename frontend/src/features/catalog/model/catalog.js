// Catalog selection is independent of invoice identity, wallet and payment status.
export function catalogLink(gameId = '', offset = 0) {
  const params = new URLSearchParams()
  if (gameId) params.set('game', gameId)
  if (offset) params.set('offset', String(offset))
  return '#/customer/catalog' + (params.size ? `?${params}` : '')
}
export function productLink(product) {
  return `#/customer/product?${new URLSearchParams({ game: product.gameId, product: product.code })}`
}
export function selectCatalog(games, products, hash) {
  const params = new URLSearchParams(hash.split('?')[1])
  const gameId = params.get('game') ?? ''
  const game = games.find(item => item.id === gameId) ?? null
  const rows = gameId ? products.filter(item => item.gameId === gameId) : products
  const product = gameId ? products.find(item => item.code === params.get('product') && item.gameId === gameId) ?? null : null
  return { game, rows, product, invalidGame: !!gameId && !game }
}

export function catalogRequest(page, hash) {
  const params = new URLSearchParams(hash.split('?')[1])
  const offset = Number(params.get('offset') ?? 0)
  return { page, game: params.get('game') ?? '', code: params.get('product') ?? '', offset,
    invalid: !Number.isSafeInteger(offset) || offset < 0 }
}
