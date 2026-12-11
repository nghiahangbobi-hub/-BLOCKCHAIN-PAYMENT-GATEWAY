export class CatalogApiError extends Error {
  constructor(code) {
    super('Không thể đọc danh mục sản phẩm.')
    this.name = 'CatalogApiError'
    this.code = code
  }
}

const text = value => typeof value === 'string' && value.length > 0
const optionalText = value => value === null || typeof value === 'string'
const object = value => value && typeof value === 'object' && !Array.isArray(value)

function illustration(value) {
  if (value === null) return { artwork: null, imageAlt: '', imageCaption: '' }
  if (!object(value) || !text(value.image_url) || !optionalText(value.alt_text) || !optionalText(value.caption)) throw new CatalogApiError('invalid_response')
  // Catalog images are references; credentials or executable URLs are never used.
  let valid = value.image_url.startsWith('/catalog/') && !value.image_url.includes('..')
  try {
    const url = new URL(value.image_url)
    valid = url.protocol === 'https:' && !url.username && !url.password
  } catch { /* Relative public catalog URLs are expected. */ }
  if (!valid) throw new CatalogApiError('invalid_response')
  return { artwork: value.image_url, imageAlt: value.alt_text ?? '', imageCaption: value.caption ?? '' }
}

function mapGame(value) {
  if (!object(value) || !text(value.code) || !text(value.name) || !optionalText(value.description)
    || !optionalText(value.cover_image_url)) throw new CatalogApiError('invalid_response')
  const image = illustration(value.cover_image_url ? { image_url: value.cover_image_url, alt_text: value.name, caption: null } : null)
  return { id: value.code, name: value.name, description: value.description ?? '', ...image }
}

export function mapProduct(value) {
  if (!object(value) || ![value.product_id, value.code, value.name, value.game_code, value.game_name].every(text)
    || !optionalText(value.description) || typeof value.is_demo !== 'boolean' || !object(value.attributes)
    || typeof value.price_myusd !== 'string' || !/^\d+\.\d{2}$/.test(value.price_myusd)
    || BigInt(value.price_myusd.replace('.', '')) <= 0n) throw new CatalogApiError('invalid_response')
  return { id: value.product_id, code: value.code, name: value.name, gameId: value.game_code,
    game: value.game_name, unitPrice: value.price_myusd, isDemo: value.is_demo,
    description: value.description ?? '', details: Object.fromEntries(Object.entries(value.attributes)
      .filter(([, item]) => typeof item === 'string' && item.length > 0)), ...illustration(value.primary_image) }
}

export function createCatalogApi({ fetchImpl = globalThis.fetch } = {}) {
  async function get(path, signal) {
    let response
    try { response = await fetchImpl(`/api/catalog${path}`, { method: 'GET', signal, credentials: 'omit' }) }
    catch (error) { throw new CatalogApiError(error?.name === 'AbortError' ? 'aborted' : 'unavailable') }
    if (response.status === 404) throw new CatalogApiError('not_found')
    if (!response.ok) throw new CatalogApiError('unavailable')
    try { return await response.json() }
    catch { throw new CatalogApiError('invalid_response') }
  }
  return {
    async games({ signal } = {}) {
      const result = await get('/games', signal)
      if (!Array.isArray(result?.items)) throw new CatalogApiError('invalid_response')
      return result.items.map(mapGame)
    },
    async products({ game = '', limit = 24, offset = 0, signal } = {}) {
      const params = new URLSearchParams({ limit: String(limit), offset: String(offset) })
      if (game) params.set('game', game)
      const result = await get(`/products?${params}`, signal)
      if (!Array.isArray(result?.items) || !Number.isSafeInteger(result.total) || result.total < 0
        || result.limit !== limit || result.offset !== offset || result.items.length > limit
        || result.items.length > result.total) throw new CatalogApiError('invalid_response')
      const items = result.items.map(mapProduct)
      if (game && items.some(item => item.gameId !== game)) throw new CatalogApiError('invalid_response')
      return { ...result, items }
    },
    async detail({ game, code, signal }) {
      const value = mapProduct(await get(`/games/${encodeURIComponent(game)}/products/${encodeURIComponent(code)}`, signal))
      if (value.gameId !== game || value.code !== code) throw new CatalogApiError('invalid_response')
      return value
    },
  }
}
