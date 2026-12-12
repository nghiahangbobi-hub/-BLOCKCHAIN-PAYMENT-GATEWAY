import test from 'node:test'
import assert from 'node:assert/strict'
import { loyaltyProgress, readInvoiceReward, tierArtworkSources } from '../src/features/loyalty/model/loyalty.js'

const gateway = '0x' + '11'.repeat(20), customer = '0x' + '22'.repeat(20)
const invoice = { status: 'Paid', invoiceId: '9007199254740993', paidAmount: '100.01', customer }
const collection = (tokenId = 7n) => ({ REWARD_THRESHOLD_RAW: async () => 10000n,
  rewardTokenId: async (address, id) => { assert.equal(address, gateway); assert.equal(id, 9007199254740993n); return tokenId }, ownerOf: async () => customer })

test('rank artwork resolves public IPFS images with a fallback, without accepting unsafe URI schemes', () => {
  assert.deepEqual(tierArtworkSources('ipfs://bafybeia6wiusnsyqvs4h5knbk7dhz3xlen77diosi2jvy3hvcmw5ecnrpq'), [
    'https://gateway.pinata.cloud/ipfs/bafybeia6wiusnsyqvs4h5knbk7dhz3xlen77diosi2jvy3hvcmw5ecnrpq',
    'https://ipfs.io/ipfs/bafybeia6wiusnsyqvs4h5knbk7dhz3xlen77diosi2jvy3hvcmw5ecnrpq',
  ])
  for (const uri of [undefined, '', 'javascript:alert(1)', 'data:image/svg+xml,test', 'https://example.com/image.png', 'ipfs://bafytest/../private']) assert.deepEqual(tierArtworkSources(uri), [])
})

test('VIP progress follows accepted D03 boundaries while contract bps remains authoritative', () => {
  assert.deepEqual(loyaltyProgress('0', 0), { next: 'Silver', target: '1', count: '0', percent: 0 })
  assert.deepEqual(loyaltyProgress('2', 1000), { next: 'Gold', target: '3', count: '2', percent: 66 })
  assert.deepEqual(loyaltyProgress('4', 1500), { next: 'Diamond', target: '5', count: '4', percent: 80 })
  assert.equal(loyaltyProgress('9007199254740993', 2000).next, null)
  for (const [count, bps] of [['3', 1000], ['0', 1500], ['2', 999], ['-1', 0], [2, 1000]]) assert.equal(loyaltyProgress(count, bps), null)
})
test('reward reads exact gateway/invoice and actual payer; Withdrawn preserves reward evidence', async () => {
  for (const status of ['Paid', 'Withdrawn']) assert.deepEqual(await readInvoiceReward({ collection: collection(), gateway, invoice: { ...invoice, status } }), { status: 'minted', tokenId: '7' })
})
test('reward threshold is strict: 100.00 and 99.99 never show a minted reward', async () => {
  for (const paidAmount of ['100.00', '99.99']) assert.deepEqual(await readInvoiceReward({ collection: collection(0n), gateway, invoice: { ...invoice, paidAmount } }), { status: 'ineligible' })
  assert.deepEqual(await readInvoiceReward({ collection: collection(0n), gateway, invoice }), { status: 'unavailable' })
})
test('RPC failure, mismatched owner/threshold and contradictory evidence never invent reward success', async () => {
  for (const changed of [{ ownerOf: async () => gateway }, { REWARD_THRESHOLD_RAW: async () => 1n }, { rewardTokenId: async () => { throw Error('rpc') } }]) {
    assert.deepEqual(await readInvoiceReward({ collection: { ...collection(), ...changed }, gateway, invoice }), { status: 'unavailable' })
  }
  assert.deepEqual(await readInvoiceReward({ collection: collection(), gateway, invoice: { ...invoice, paidAmount: '100.00' } }), { status: 'unavailable' })
  assert.equal(await readInvoiceReward({ collection: null, gateway, invoice: { ...invoice, status: 'Unpaid' } }), null)
})
