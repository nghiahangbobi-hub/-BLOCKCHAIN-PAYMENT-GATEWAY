import assert from 'node:assert/strict'
import test from 'node:test'
import { Interface, ZeroAddress, getAddress } from 'ethers'
import { createPaymentApi } from '../src/integrations/api/paymentApi.js'
import { createReadIntegration } from '../src/integrations/web3/readIntegration.js'
import { loadDeployment } from '../src/integrations/web3/loadDeployment.js'

// ABI and addresses below are controlled fixtures, not a deployment.
const gateway = getAddress('0x' + '11'.repeat(20))
const token = getAddress('0x' + '22'.repeat(20))
const nft = getAddress('0x' + '33'.repeat(20))
const merchant = getAddress('0x' + '44'.repeat(20))
const customer = getAddress('0x' + '55'.repeat(20))
const hash = '0x' + 'ab'.repeat(32)
const txHash = '0x' + 'cd'.repeat(32)
const gatewayInterface = new Interface([
  'function getInvoice(uint256) view returns ((address,string,uint256,uint8,address,uint256,uint256))',
  'function createInvoice(string,uint256) returns (uint256)',
  'function quoteInvoice(uint256,address) view returns (uint256,uint256,uint256,uint16)',
  'function payInvoice(uint256,uint256)', 'function withdrawFunds(uint256)',
  'function myUsd() view returns (address)', 'function loyalty() view returns (address)', 'error InvoiceNotFound()',
])
const tokenInterface = new Interface(['function decimals() pure returns (uint8)'])
const nftInterface = new Interface(['function MINTER_ROLE() view returns (bytes32)', 'function hasRole(bytes32,address) view returns (bool)'])

function fixture() {
  const manifest = { version: 'fixture', network: 'sepolia', chainId: 11155111, environment: 'sepolia', contracts: {
    PaymentGateway: { address: gateway, abi: JSON.parse(gatewayInterface.formatJson()) },
    MyUSD: { address: token, abi: JSON.parse(tokenInterface.formatJson()) },
    MyUSDLoyaltyNFT: { address: nft, abi: JSON.parse(nftInterface.formatJson()) },
  } }
  const invoice = { chain_id: 11155111, gateway_address: gateway, invoice_id: '1', merchant,
    amount: '29.00', amount_base_units: '2900', decimals: 2, status: 'unpaid', order_id: 'order' }
  const proof = { status: 'verified', chain_id: 11155111, gateway_address: gateway, invoice_id: '1',
    tx_hash: txHash, block_number: 42, block_hash: hash, log_index: 0 }
  const state = { invoice, proof, calls: [], responseStatus: 200, invoiceState: 0n }
  const fetchImpl = async (url, options) => {
    state.calls.push({ url, options })
    assert.equal(options.method, 'GET')
    assert.equal(options.credentials, 'omit')
    assert.equal(options.redirect, 'error')
    assert.equal(options.cache, 'no-store')
    const path = new URL(url).pathname
    return new Response(JSON.stringify(path.endsWith('/payments/verify') ? state.proof : state.invoice), { status: state.responseStatus })
  }
  const provider = {
    async getNetwork() { return { chainId: 11155111n } },
    async getBlock() { return { number: 42, hash } },
    async getCode() { return '0x6000' },
    async call(call) {
      const iface = call.to === gateway ? gatewayInterface : tokenInterface
      const method = iface.parseTransaction({ data: call.data })
      const paid = state.invoiceState !== 0n
      const result = { myUsd: [token], loyalty: [nft], decimals: [2n],
        getInvoice: [[merchant, 'order', 2900n, state.invoiceState, paid ? customer : ZeroAddress, 0n, paid ? 2900n : 0n]] }
      assert.equal(call.blockTag, 42)
      return iface.encodeFunctionResult(method.fragment, result[method.name])
    },
  }
  const args = { manifest, provider, fetchImpl, baseUrl: 'http://api.test/api', apiBaseUrl: 'http://api.test/api' }
  return { args, state, manifest }
}
const code = expected => error => error.code === expected && !String(error).includes('SECRET')

test('API invoice read uses the exact backend path/query and returns a validated observation', async () => {
  const { args, state } = fixture()
  const result = await createPaymentApi(args).readInvoice('1')
  const url = new URL(state.calls[0].url)
  assert.equal(url.pathname, '/api/invoices')
  assert.equal(url.searchParams.get('invoice_id'), '1')
  assert.equal(result.status, 'Unpaid')
  assert.equal(result.originalRaw, '2900')
  assert.equal(result.source, 'invoice_api_observation')
  assert(Object.isFrozen(result))
})

test('API rejects incorrect identity and malformed money/status without using it as Paid', async () => {
  for (const [field, value, expected] of [
    ['chain_id', 1, 'identity_mismatch'], ['gateway_address', token, 'identity_mismatch'],
    ['invoice_id', '2', 'identity_mismatch'], ['amount', 29, 'invalid_response'],
    ['amount', '29.001', 'invalid_response'], ['amount_base_units', '2901', 'invalid_response'],
    ['decimals', 18, 'invalid_response'], ['status', 'Success', 'invalid_response'],
    ['merchant', ZeroAddress, 'invalid_response'], ['order_id', null, 'invalid_response'],
  ]) {
    const { args, state } = fixture()
    state.invoice[field] = value
    await assert.rejects(createPaymentApi(args).readInvoice('1'), code(expected))
  }
  const { args, state } = fixture()
  delete state.invoice.order_id
  assert.equal((await createPaymentApi(args).readInvoice('1')).orderId, null)
})

test('verified requires proof identity, the requested hash and valid evidence positions', async () => {
  const { args, state } = fixture()
  const result = await createPaymentApi(args).verifyPayment('1', txHash)
  assert.equal(result.status, 'verified')
  const url = new URL(state.calls[0].url)
  assert.equal(url.pathname, '/api/payments/verify')
  assert.equal(url.searchParams.get('tx_hash'), txHash)
  for (const [field, value, expected] of [
    ['tx_hash', hash, 'identity_mismatch'], ['invoice_id', '2', 'identity_mismatch'],
    ['chain_id', '11155111', 'identity_mismatch'], ['block_number', -1, 'invalid_response'],
    ['block_hash', '0x', 'invalid_response'], ['log_index', 0.5, 'invalid_response'], ['status', 'Paid', 'invalid_response'],
  ]) {
    const f = fixture()
    f.state.proof[field] = value
    await assert.rejects(createPaymentApi(f.args).verifyPayment('1', txHash), code(expected))
  }
})

test('unconfirmed is a valid backend response with locally bound request context, not verified', async () => {
  const { args, state } = fixture()
  state.proof = { status: 'unconfirmed' }
  const result = await createPaymentApi(args).verifyPayment('1', txHash)
  assert.equal(result.status, 'unconfirmed')
  assert.equal(result.requested.invoiceId, '1')
  assert.equal(result.blockHash, undefined)
  assert.equal(result.invoiceId, undefined)
})

test('HTTP and transport failures remain sanitized and do not masquerade as not-found', async () => {
  for (const [status, expected] of [[404, 'invoice_not_found'], [422, 'request_rejected'], [503, 'api_unavailable'], [504, 'api_timeout'], [500, 'api_http_error']]) {
    const { args, state } = fixture()
    state.responseStatus = status
    state.invoice = { detail: 'SECRET https://SECRET' }
    await assert.rejects(createPaymentApi(args).readInvoice('1'), error => code(expected)(error) && error.httpStatus === status)
  }
  const { args } = fixture()
  args.fetchImpl = async () => { throw new Error('SECRET') }
  await assert.rejects(createPaymentApi(args).readInvoice('1'), code('api_unavailable'))
  args.fetchImpl = async () => new Response('not JSON SECRET')
  await assert.rejects(createPaymentApi(args).readInvoice('1'), code('invalid_response'))
})

test('bad config/input and cancelled calls never make network requests', async () => {
  const { args, state, manifest } = fixture()
  for (const baseUrl of [undefined, '/api', 'http://user:SECRET@api.test', 'http://api.test?token=SECRET', 'file:///tmp/x']) {
    assert.throws(() => createPaymentApi({ ...args, baseUrl }), code('invalid_api_config'))
  }
  assert.throws(() => createPaymentApi({ ...args, manifest: { ...manifest, environment: 'local-simulation', network: 'local', chainId: 31337 } }), code('unsupported_api_network'))
  const api = createPaymentApi(args)
  await assert.rejects(api.readInvoice('01'), code('invalid_request'))
  await assert.rejects(api.verifyPayment('1', '0x'), code('invalid_request'))
  const abort = new AbortController()
  abort.abort()
  await assert.rejects(api.readInvoice('1', { signal: abort.signal }), code('request_aborted'))
  assert.equal(state.calls.length, 0)
})

test('a Hardhat invoice is bound to the local API and chain 31337', async () => {
  const { args, state, manifest } = fixture()
  const local = { ...manifest, environment: 'local-simulation', network: 'hardhatMainnet', chainId: 31337 }
  const api = createPaymentApi({ ...args, manifest: local, baseUrl: 'http://127.0.0.1:5175/api' })
  await assert.rejects(api.readInvoice('1'), code('identity_mismatch'))
  state.invoice.chain_id = 31337
  assert.equal((await api.readInvoice('1')).chainId, 31337)
})

test('read integration returns synchronizing rather than choosing a conflicting API/chain status', async () => {
  const { args, state } = fixture()
  const integration = createReadIntegration(args)
  assert.equal((await integration.readInvoice('1')).state, 'consistent')
  state.invoice.status = 'paid'
  const result = await integration.readInvoice('1')
  assert.equal(result.state, 'synchronizing')
  assert.equal(result.invoice, null)
  assert.equal(state.invoiceState, 0n)
})

test('verified proof is reconciled with the current invoice; Withdrawn is preserved', async () => {
  for (const status of [1n, 2n]) {
    const { args, state } = fixture()
    state.invoiceState = status
    state.invoice.status = status === 1n ? 'paid' : 'withdrawn'
    const result = await createReadIntegration(args).verifyPayment('1', txHash)
    assert.equal(result.state, 'verified')
    assert.equal(result.invoice.status, status === 1n ? 'Paid' : 'Withdrawn')
  }
  const { args, state } = fixture()
  assert.equal((await createReadIntegration(args).verifyPayment('1', txHash)).state, 'synchronizing')
  state.invoiceState = 1n
  state.invoice.status = 'paid'
  state.proof.block_number = 43
  assert.equal((await createReadIntegration(args).verifyPayment('1', txHash)).state, 'synchronizing')
  state.proof = { status: 'unconfirmed' }
  state.calls = []
  assert.equal((await createReadIntegration(args).verifyPayment('1', txHash)).state, 'unconfirmed')
  assert.equal(state.calls.length, 1)
})

test('manifest loader validates fetched data, honours cancellation and never follows redirects', async () => {
  const { args, manifest } = fixture()
  const calls = []
  const fetchImpl = async (url, options) => {
    calls.push({ url, options })
    return new Response(JSON.stringify(manifest))
  }
  const result = await loadDeployment({ url: 'http://config.test/approved.json', fetchImpl })
  assert.equal(result.version, 'fixture')
  assert.equal(calls[0].options.redirect, 'error')
  await assert.rejects(loadDeployment({ url: 'http://config.test', fetchImpl: async () => new Response('{}') }), code('invalid_deployment'))
  await assert.rejects(loadDeployment({ url: 'http://config.test', fetchImpl: async () => { throw new Error('SECRET') } }), code('deployment_unavailable'))
  const abort = new AbortController()
  abort.abort()
  await assert.rejects(loadDeployment({ url: 'http://config.test', fetchImpl: args.fetchImpl, signal: abort.signal }), code('read_cancelled'))
})

test('cancellation or network changes while API lags behind chain suppress a stale result', async () => {
  for (const cancel of [true, false]) {
    const { args } = fixture()
    const abort = new AbortController()
    const getNetwork = args.provider.getNetwork
    let networkChanged = false
    args.provider.getNetwork = async () => networkChanged ? { chainId: 1n } : getNetwork()
    const fetchImpl = args.fetchImpl
    args.fetchImpl = async (...parameters) => {
      const response = await fetchImpl(...parameters)
      // Wait for the finite ethers fixture read, without introducing timeout policy.
      await new Promise(resolve => setImmediate(resolve))
      if (cancel) abort.abort()
      else networkChanged = true
      return response
    }
    await assert.rejects(createReadIntegration(args).readInvoice('1', { signal: abort.signal }), code(cancel ? 'request_aborted' : 'network_mismatch'))
  }
})

test('public history preserves zero discounts and rejects invalid or partial payment data', async () => {
  const { args, state } = fixture()
  const api = createPaymentApi(args)
  Object.assign(state.invoice, { status: 'withdrawn', paid_base_units: '2900', discount_base_units: '0',
    paid_amount: '29.00', discount_amount: '0.00' })
  const invoice = await api.readInvoice('1')
  assert.equal(invoice.paidAmount, '29.00')
  assert.equal(invoice.discountAmount, '0.00')
  const valid = state.invoice
  for (const bad of [{ paid_amount: '2.90' }, { paid_base_units: 2900 }, { discount_amount: undefined },
    { discount_amount: '1.00', discount_base_units: '100' }, { status: 'unpaid' }]) {
    state.invoice = { ...valid, ...bad }
    await assert.rejects(api.readInvoice('1'), code('invalid_response'))
  }
})

test('different historical discounts on the same paid invoice require synchronization', async () => {
  const { args, state } = fixture()
  state.invoiceState = 1n
  Object.assign(state.invoice, { status: 'paid', paid_base_units: '2610', discount_base_units: '290',
    paid_amount: '26.10', discount_amount: '2.90' })
  const read = await createReadIntegration(args).readInvoice('1')
  assert.equal(read.state, 'synchronizing')
  assert.equal(read.invoice, null)
  assert.equal(read.apiObservation.paidAmount, '26.10')
})
