import test from 'node:test'
import assert from 'node:assert/strict'
import { createCatalogApi, mapProduct } from '../src/integrations/api/catalogApi.js'
import { createCatalogResource, createGameDirectory } from '../src/features/catalog/model/catalogResource.js'
import { catalogLink, catalogRequest } from '../src/features/catalog/model/catalog.js'

const product = { product_id: 'id', code: 'DEMO', name: 'Demo', description: 'Description',
  game_code: 'tft', game_name: 'TFT', price_myusd: '9007199254740993.01', is_demo: true,
  attributes: {}, primary_image: { image_url: '/catalog/tft.png', alt_text: 'Demo', caption: 'Ảnh minh họa' } }
const deferred = () => { let resolve; const promise = new Promise(r => { resolve = r }); return { promise, resolve } }
const request = (game = 'tft') => ({ page: 'catalog', game, code: '', offset: 0 })

test('catalog client uses only public GETs and preserves Decimal strings', async () => {
  const calls = []
  const api = createCatalogApi({ fetchImpl: async (url, options) => {
    calls.push({ url, options }); return { ok: true, json: async () => product }
  } })
  const result = await api.detail({ game: 'tft', code: 'DEMO' })
  assert.equal(result.unitPrice, '9007199254740993.01')
  assert.deepEqual(result.details, {})
  assert.equal(calls[0].url, '/api/catalog/games/tft/products/DEMO')
  assert.equal(calls[0].options.method, 'GET')
  assert.equal(calls[0].options.credentials, 'omit')
  assert.throws(() => mapProduct({ ...product, price_myusd: 29.01 }), { code: 'invalid_response' })
  assert.throws(() => mapProduct({ ...product, primary_image: { ...product.primary_image, image_url: 'javascript:alert(1)' } }), { code: 'invalid_response' })
  await assert.rejects(api.detail({ game: 'gta6', code: 'DEMO' }), { code: 'invalid_response' })
})

test('query encoding, pagination, games and missing images', async () => {
  const calls = []
  const api = createCatalogApi({ fetchImpl: async url => {
    calls.push(url)
    return { ok: true, json: async () => url.endsWith('/games')
      ? { items: [{ code: 'tft', name: 'TFT', description: null, cover_image_url: null }] }
      : { items: [{ ...product, primary_image: null }], total: 4, limit: 2, offset: 2 } }
  } })
  assert.equal((await api.games())[0].artwork, null)
  assert.equal((await api.products({ game: 'tft', limit: 2, offset: 2 })).items[0].artwork, null)
  assert.equal(new URL(calls[1], 'http://test').searchParams.get('offset'), '2')
  assert.deepEqual(catalogRequest('catalog', catalogLink('tft', 24)), { page: 'catalog', game: 'tft', code: '', offset: 24, invalid: false })
  assert.equal(catalogRequest('catalog', '#/customer/catalog?offset=-1').invalid, true)
})

test('errors, missing products and malformed data never expose server details', async () => {
  for (const [status, code] of [[404, 'not_found'], [503, 'unavailable']]) {
    const api = createCatalogApi({ fetchImpl: async () => ({ ok: false, status, json: async () => ({ detail: 'SECRET' }) }) })
    await assert.rejects(api.games(), error => error.code === code && !error.message.includes('SECRET'))
  }
  const api = createCatalogApi({ fetchImpl: async () => ({ ok: true, json: async () => ({ SECRET: 'bad' }) }) })
  await assert.rejects(api.games(), { code: 'invalid_response' })
})

test('late responses and cancellation cannot overwrite the selected game', async () => {
  const first = deferred(), second = deferred(), signals = []
  const resource = createCatalogResource({
    games: async () => [{ id: 'tft' }, { id: 'gta6' }],
    products: ({ game, signal }) => { signals.push(signal); return game === 'tft' ? first.promise : second.promise },
  })
  const old = resource.load(request('tft'))
  assert.equal(resource.getSnapshot().status, 'loading')
  const current = resource.load(request('gta6'))
  assert.equal(signals[0].aborted, true)
  second.resolve({ items: [{ gameId: 'gta6' }], total: 1 })
  await current
  first.resolve({ items: [{ gameId: 'tft' }], total: 1 })
  await old
  assert.equal(resource.getSnapshot().game.id, 'gta6')
  assert.equal(resource.getSnapshot().rows[0].gameId, 'gta6')
})

test('empty, retry, missing selection and direct detail states', async () => {
  let fail = true, details = 0
  const api = { games: async () => [{ id: 'tft' }],
    products: async () => { if (fail) throw Error('SECRET'); return { items: [], total: 0 } },
    detail: async () => { details++; return { code: 'DEMO' } } }
  const resource = createCatalogResource(api)
  await resource.load(request())
  assert.equal(resource.getSnapshot().status, 'error')
  assert.deepEqual(resource.getSnapshot().rows, [])
  fail = false; await resource.load(request())
  assert.equal(resource.getSnapshot().status, 'ready')
  assert.equal(resource.getSnapshot().total, 0)
  await resource.load({ ...request(''), page: 'product', code: 'DEMO' })
  assert.equal(resource.getSnapshot().status, 'not-found'); assert.equal(details, 0)
  await resource.load({ ...request(), page: 'product', code: 'DEMO' })
  assert.equal(details, 1); assert.equal(resource.getSnapshot().product.code, 'DEMO')
  const pending = deferred()
  api.products = () => pending.promise
  const read = resource.load(request()); resource.cancel(); pending.resolve({ items: [], total: 0 }); await read
  assert.equal(resource.getSnapshot().status, 'loading')
})

test('game directory shares an in-flight request, expires, and supports an explicit retry', async () => {
  let time = 0, calls = 0, fail = false
  const api = { async games() {
    calls++
    if (fail) throw Error('unavailable')
    return [{ id: 'tft' }]
  } }
  const read = createGameDirectory(api, { ttl: 100, now: () => time })
  const first = read()
  assert.equal(first, read())
  await first
  await read()
  assert.equal(calls, 1)
  time = 101
  await read()
  assert.equal(calls, 2)
  fail = true
  await assert.rejects(read(true), /unavailable/)
  fail = false
  await read()
  assert.equal(calls, 4)
})

test('detail loads independently of the game directory', async () => {
  const resource = createCatalogResource({
    async games() { assert.fail('Detail must not fetch games') },
    async detail() { return { code: 'DEMO', gameId: 'tft' } },
  })
  await resource.load({ ...request(), page: 'product', code: 'DEMO' })
  assert.equal(resource.getSnapshot().status, 'ready')
  assert.equal(resource.getSnapshot().product.code, 'DEMO')
})

test('catalog background updates remove sold products without flashing an empty loading screen', async () => {
  let result = { items: [{ code: 'AVAILABLE' }], total: 1 }
  const api = { games: async () => [{ id: 'tft' }], products: async () => result }
  const resource = createCatalogResource(api)
  await resource.load(request())
  const pending = deferred()
  api.products = () => pending.promise
  const refresh = resource.load(request(), { background: true })
  assert.equal(resource.getSnapshot().status, 'ready')
  assert.equal(resource.getSnapshot().rows[0].code, 'AVAILABLE')
  pending.resolve({ items: [], total: 0 }); await refresh
  assert.deepEqual(resource.getSnapshot().rows, [])
  assert.equal(resource.getSnapshot().status, 'ready')
  api.products = async () => { throw Error('unavailable') }
  await resource.load(request(), { background: true })
  assert.equal(resource.getSnapshot().status, 'ready')
})
