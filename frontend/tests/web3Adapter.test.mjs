import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { Interface, ZeroAddress, getAddress } from 'ethers'
import { validateDeployment } from '../src/integrations/web3/deployment.js'
import { createInvoiceReader } from '../src/integrations/web3/invoiceAdapter.js'
import { myusdToRaw, rawToMyusd, UINT256_MAX } from '../src/shared/lib/money.js'

// Synthetic public addresses and ABI fixtures matching the checked-in Solidity,
// not a deployment manifest or evidence that any contract is on Sepolia.
const addresses = { PaymentGateway: getAddress('0x' + '11'.repeat(20)),
  MyUSD: getAddress('0x' + '22'.repeat(20)), MyUSDLoyaltyNFT: getAddress('0x' + '33'.repeat(20)) }
const merchant = getAddress('0x' + '44'.repeat(20))
const customer = getAddress('0x' + '55'.repeat(20))
const interfaces = {
  PaymentGateway: new Interface([
    'function getInvoice(uint256) view returns ((address merchant,string orderId,uint256 amount,uint8 status,address customer,uint256 discountAmount,uint256 paidAmount))',
    'function createInvoice(string,uint256) returns (uint256)',
    'function quoteInvoice(uint256,address) view returns (uint256,uint256,uint256,uint16)',
    'function payInvoice(uint256,uint256)', 'function withdrawFunds(uint256)',
    'function myUsd() view returns (address)', 'function loyalty() view returns (address)', 'error InvoiceNotFound()',
  ]),
  MyUSD: new Interface(['function decimals() pure returns (uint8)']),
  MyUSDLoyaltyNFT: new Interface(['function MINTER_ROLE() view returns (bytes32)', 'function hasRole(bytes32,address) view returns (bool)']),
}
const blockHash = '0x' + 'ab'.repeat(32)
function fixture() {
  const manifest = { version: 'fixture-only', network: 'sepolia', chainId: 11155111, environment: 'sepolia',
    contracts: Object.fromEntries(Object.entries(addresses).map(([name, address]) => [name, { address, abi: JSON.parse(interfaces[name].formatJson()) }])) }
  const state = { chain: 11155111n, code: '0x6000', decimals: 2n, blockHash, token: addresses.MyUSD,
    invoice: [merchant, 'ORDER-1', 2900n, 0n, ZeroAddress, 0n, 0n], reads: [] }
  const provider = {
    async getNetwork() { return { chainId: state.chain } },
    async getCode(address, block) { state.reads.push({ method: 'code', address, block }); return state.code },
    async getBlock(tag) { return { number: 42, hash: tag === 'latest' ? blockHash : state.blockHash } },
    async call(tx) {
      const name = Object.keys(addresses).find(key => addresses[key] === tx.to)
      assert(name, 'only configured addresses may be read')
      const iface = interfaces[name]
      const parsed = iface.parseTransaction({ data: tx.data })
      state.reads.push({ method: parsed.name, address: tx.to, block: tx.blockTag })
      assert.equal(tx.blockTag, 42, 'every eth_call is pinned to the same block')
      if (state.error && parsed.name === 'getInvoice') throw state.error
      const values = { myUsd: [state.token], loyalty: [addresses.MyUSDLoyaltyNFT], decimals: [state.decimals], getInvoice: [state.invoice] }
      assert(values[parsed.name], 'no transaction or unexpected contract method may be used')
      return iface.encodeFunctionResult(parsed.fragment, values[parsed.name])
    },
  }
  return { manifest, provider, state, reader: () => createInvoiceReader({ manifest, provider }) }
}
const hasCode = code => error => error.code === code && !String(error).includes('PRIVATE_RPC_TOKEN')

test('exact MyUSD conversion rejects lossy inputs and preserves the uint256 boundary', () => {
  assert.equal(myusdToRaw('29.00', { positive: true }), 2900n)
  assert.equal(myusdToRaw('0.01'), 1n)
  assert.equal(myusdToRaw('00029.1'), 2910n)
  assert.equal(rawToMyusd(0n), '0.00')
  assert.equal(myusdToRaw(rawToMyusd(UINT256_MAX)), UINT256_MAX)
  for (const value of [29, '', '-1', '1e3', '1.001', ' 29.00', '.1', '1.', 'Infinity']) assert.throws(() => myusdToRaw(value), hasCode('invalid_money'))
  assert.throws(() => myusdToRaw('0', { positive: true }), hasCode('invalid_money'))
  for (const value of [-1n, UINT256_MAX + 1n, 1, '1']) assert.throws(() => rawToMyusd(value), hasCode('invalid_money'))
})

test('deployment accepts the script manifest shape but rejects registry-only ABI and invalid context', async () => {
  const { manifest } = fixture()
  assert.equal(validateDeployment(manifest).contracts.PaymentGateway.address, addresses.PaymentGateway)
  const registry = JSON.parse(await readFile(new URL('../../contracts/abi/InvoiceRegistry.json', import.meta.url), 'utf8'))
  for (const mutate of [
    m => { delete m.version }, m => { m.chainId = 1 }, m => { m.network = 'mainnet' },
    m => { m.contracts.MyUSD.address = ZeroAddress },
    m => { m.contracts.MyUSD.address = addresses.PaymentGateway },
    m => { m.contracts.PaymentGateway.abi = registry.abi },
    m => { m.contracts.PaymentGateway.abi = [] },
    m => { m.contracts.PaymentGateway.abi[0].outputs[0].components[3].type = 'uint256' },
  ]) {
    const bad = structuredClone(manifest)
    mutate(bad)
    assert.throws(() => validateDeployment(bad), hasCode('invalid_deployment'))
  }
  const local = { ...manifest, environment: 'local-simulation', network: 'hardhatMainnet', chainId: 31337 }
  assert.equal(validateDeployment(local).chainId, 31337)
})

test('reader uses ethers ABI encoding/decoding and returns an Unpaid snapshot, not a payment', async () => {
  const { reader, state } = fixture()
  const invoice = await reader().readInvoice('1')
  assert.equal(invoice.status, 'Unpaid')
  assert.equal(invoice.source, 'chain_observation')
  assert.equal(invoice.originalAmount, '29.00')
  assert.equal(invoice.gatewayAddress, addresses.PaymentGateway)
  assert.equal(invoice.blockHash, blockHash)
  assert.equal(invoice.paidAmount, null)
  assert.equal(invoice.customer, null)
  assert(Object.isFrozen(invoice))
  assert(state.reads.every(read => read.block === 42))
})

test('Paid/Withdrawn retain historical integers larger than Number.MAX_SAFE_INTEGER', async () => {
  for (const status of [1n, 2n]) {
    const { reader, state } = fixture()
    state.invoice = [merchant, 'history', UINT256_MAX, status, customer, 100n, UINT256_MAX - 100n]
    const result = await reader().readInvoice('9007199254740993')
    assert.equal(result.invoiceId, '9007199254740993')
    assert.equal(result.status, status === 1n ? 'Paid' : 'Withdrawn')
    assert.equal(result.paidRaw, String(UINT256_MAX - 100n))
    assert.equal(result.discountAmount, '1.00')
  }
})

test('network/deployment mismatches block invoice reads', async () => {
  for (const [key, value, expected] of [
    ['chain', 1n, 'network_mismatch'], ['code', '0x', 'missing_contract'],
    ['decimals', 18n, 'dependency_mismatch'], ['token', customer, 'dependency_mismatch'],
    ['blockHash', '0x' + 'cd'.repeat(32), 'snapshot_changed'],
  ]) {
    const { state, reader } = fixture()
    state[key] = value
    await assert.rejects(reader().readInvoice('1'), hasCode(expected))
  }
})

test('a wallet/provider network change during a read cannot return a snapshot', async () => {
  const { provider, state, reader } = fixture()
  const call = provider.call
  provider.call = async tx => {
    const result = await call(tx)
    if (tx.to === addresses.PaymentGateway && interfaces.PaymentGateway.parseTransaction({ data: tx.data }).name === 'getInvoice') state.chain = 1n
    return result
  }
  await assert.rejects(reader().readInvoice('1'), hasCode('network_mismatch'))
})

test('only ABI-decoded InvoiceNotFound from getInvoice is not-found; provider details are sanitized', async () => {
  for (const [error, expected] of [
    [{ code: 'CALL_EXCEPTION', data: interfaces.PaymentGateway.encodeErrorResult('InvoiceNotFound', []) }, 'invoice_not_found'],
    [{ code: 'CALL_EXCEPTION', data: '0x12345678' }, 'read_reverted'],
    [{ code: 'TIMEOUT', message: 'https://PRIVATE_RPC_TOKEN' }, 'rpc_timeout'],
    [{ code: 'NETWORK_ERROR', message: 'https://PRIVATE_RPC_TOKEN' }, 'rpc_unavailable'],
    [{ code: 'UNKNOWN_ERROR', message: 'InvoiceNotFound https://PRIVATE_RPC_TOKEN' }, 'rpc_unavailable'],
  ]) {
    const { state, reader } = fixture()
    state.error = error
    await assert.rejects(reader().readInvoice('1'), hasCode(expected))
  }
})

test('invalid IDs and inconsistent invoice state fail closed', async () => {
  const f = fixture()
  for (const id of ['0', '-1', '01', '1.0', '1e3', 1, String(UINT256_MAX + 1n)]) await assert.rejects(f.reader().readInvoice(id), hasCode('invalid_invoice_id'))
  assert.equal(f.state.reads.length, 0)
  for (const invoice of [
    [ZeroAddress, 'order', 2900n, 0n, ZeroAddress, 0n, 0n],
    [merchant, 'order', 0n, 0n, ZeroAddress, 0n, 0n],
    [merchant, 'order', 2900n, 3n, customer, 0n, 2900n],
    [merchant, 'order', 2900n, 0n, customer, 0n, 0n],
    [merchant, 'order', 2900n, 1n, customer, 100n, 2900n],
  ]) {
    const { state, reader } = fixture()
    state.invoice = invoice
    await assert.rejects(reader().readInvoice('1'), hasCode('invalid_invoice'))
  }
})
