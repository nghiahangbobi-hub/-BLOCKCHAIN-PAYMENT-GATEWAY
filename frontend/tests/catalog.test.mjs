import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogLink, productLink, selectCatalog } from '../src/features/catalog/model/catalog.js'
import { resolveRoute } from '../src/app/routes/routes.js'

const games = [{ id: 'tft' }, { id: 'gta6' }]
const products = [{ code: 'TFT-01', gameId: 'tft', unitPrice: '29.00' }]
test('home, game list and product detail resolve as distinct pages', () => {
  assert.equal(resolveRoute('#/customer/home').page, 'home')
  assert.equal(resolveRoute(catalogLink('gta6')).page, 'catalog')
  assert.equal(resolveRoute(productLink(products[0])).page, 'product')
  assert.deepEqual(selectCatalog(games, products, catalogLink('tft')).rows, products)
})
test('empty GTA catalog never reuses a TFT account or invents a price', () => {
  const result = selectCatalog(games, products, catalogLink('gta6'))
  assert.equal(result.game.id, 'gta6'); assert.deepEqual(result.rows, [])
  assert.equal(result.product, null); assert.equal(result.invalidGame, false)
  assert.equal(selectCatalog(games, products, catalogLink()).rows.length, 1)
})
test('unknown game, missing product and cross-game links cannot select a fallback account', () => {
  assert.equal(selectCatalog(games, products, catalogLink('missing')).invalidGame, true)
  for (const hash of ['#/customer/product', '#/customer/product?product=missing', '#/customer/product?game=gta6&product=TFT-01']) {
    assert.equal(selectCatalog(games, products, hash).product, null)
  }
})
test('product links preserve selection after refresh without carrying invoice/payment identity', () => {
  const hash = productLink(products[0])
  assert.equal(selectCatalog(games, products, hash).product, products[0])
  const route = resolveRoute(hash + '&invoice=12&chain=1&gateway=invalid')
  assert.equal(route.invoiceId, ''); assert.equal(route.hash, hash)
  assert.equal(products[0].unitPrice, '29.00')
  assert.equal(selectCatalog(games, products, '#/customer/product?product=TFT-01').product, null)
})
