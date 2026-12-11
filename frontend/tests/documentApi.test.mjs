import test from 'node:test'
import assert from 'node:assert/strict'
import { getDocument, putDocument, invoiceDocumentPath, getPublicMerchantProfile } from '../src/integrations/api/documentApi.js'

const wallet = '0x' + '11'.repeat(20)

test('public store name omits cookies/wallet identity and rejects a foreign profile', async t => {
  const calls = []
  const mock = t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, options })
    return new Response(JSON.stringify({ merchant_address: wallet, store_name: 'Public shop' }))
  })
  assert.equal(await getPublicMerchantProfile(wallet), 'Public shop')
  assert.equal(calls[0].options.credentials, 'omit')
  assert.equal(calls[0].options.headers['X-BPG-Wallet'], undefined)
  mock.mock.mockImplementation(async () => new Response(JSON.stringify({ merchant_address: '0x' + '22'.repeat(20), store_name: 'Foreign' })))
  await assert.rejects(getPublicMerchantProfile(wallet), /Invalid public/)
})
test('document transport preserves resource identity, wallet header, cookie and cancellation', async t => {
  const controller = new AbortController(), calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, options }); return new Response(JSON.stringify({ document: { order_id: 'saved-order' } }))
  })
  const path = invoiceDocumentPath({ gateway_address: wallet, invoice_id: '9007199254740993' })
  const result = await getDocument(path, wallet, controller.signal)
  assert.equal(result.document.order_id, 'saved-order')
  assert.equal(calls[0].url, '/api/documents/invoices/' + wallet + '/9007199254740993')
  assert.equal(calls[0].options.headers['X-BPG-Wallet'], wallet)
  assert.equal(calls[0].options.credentials, 'same-origin')
  assert.equal(calls[0].options.redirect, 'error')
  assert.equal(calls[0].options.signal, controller.signal)
  await putDocument(path, wallet, controller.signal)
  assert.equal(calls[1].options.method, 'PUT')
  assert.equal(calls[1].options.body, undefined) // Backend supplies the canonical invoice fields.
})
test('document errors preserve permission/status codes without exposing raw backend text', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({ detail: { code: 'document_block_missing', message: 'private implementation details' } }), { status: 403 }))
  await assert.rejects(getDocument('history', wallet), error => error.status === 403 && error.code === 'document_block_missing' && !error.message.includes('private implementation'))
})
test('PDF downloads reject HTML responses and accept only the PDF content type', async t => {
  const mock = t.mock.method(globalThis, 'fetch', async () => new Response('<html>error</html>', { headers: { 'Content-Type': 'text/html' } }))
  await assert.rejects(getDocument('receipts/example/pdf', wallet, undefined, { pdf: true }), /Expected a PDF/)
  mock.mock.mockImplementation(async () => new Response('%PDF-fixture', { headers: { 'Content-Type': 'application/pdf' } }))
  const blob = await getDocument('receipts/example/pdf', wallet, undefined, { pdf: true })
  assert.equal(blob.type, 'application/pdf')
})
