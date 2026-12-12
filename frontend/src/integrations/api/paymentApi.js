import { ZeroAddress, getAddress } from 'ethers'
import { validateDeployment } from '../web3/deployment.js'
import { myusdToRaw, rawToMyusd, UINT256_MAX } from '../../shared/lib/money.js'

function paymentHistory(payload) {
  const keys = ['paid_base_units', 'discount_base_units', 'paid_amount', 'discount_amount']
  if (!keys.some(key => Object.hasOwn(payload, key))) return {}
  const { paid_base_units: paidRaw, discount_base_units: discountRaw, paid_amount: paidAmount, discount_amount: discountAmount } = payload
  if (payload.status === 'unpaid' || ![paidRaw, discountRaw].every(raw => typeof raw === 'string' && /^(0|[1-9]\d{0,77})$/.test(raw))
    || paidRaw === '0' || BigInt(paidRaw) + BigInt(discountRaw) !== BigInt(payload.amount_base_units)
    || rawToMyusd(BigInt(paidRaw)) !== paidAmount || rawToMyusd(BigInt(discountRaw)) !== discountAmount) throw Error()
  return { paidRaw, discountRaw, paidAmount, discountAmount }
}

// Internal client errors. Do not expose server bodies or fetch/provider exceptions.
export class PaymentApiError extends Error {
  constructor(code, httpStatus = null) {
    super({
      invalid_api_config: 'An explicit public API base URL and fetch implementation are required.',
      unsupported_api_network: 'A local deployment requires a loopback Payment API.',
      invalid_request: 'Invoice ID or transaction hash is invalid.',
      invalid_response: 'Payment API response is malformed or inconsistent.',
      identity_mismatch: 'Payment API response does not match the requested deployment or invoice.',
      invoice_not_found: 'The invoice API reported not found.',
      request_rejected: 'The API rejected the requested invoice or payment evidence.',
      api_unavailable: 'The Payment API is unavailable.',
      api_timeout: 'The API reported an upstream timeout.',
      request_aborted: 'The read was cancelled.',
      api_http_error: 'The Payment API returned an unsuccessful response.',
    }[code] ?? 'The Payment API read could not be completed.')
    this.name = 'PaymentApiError'
    this.code = code
    this.httpStatus = httpStatus
  }
}

function invoiceId(value) {
  if (typeof value !== 'string' || !/^[1-9]\d{0,77}$/.test(value) || BigInt(value) > UINT256_MAX) throw new PaymentApiError('invalid_request')
  return value
}
const isHash = value => typeof value === 'string' && /^0x[\da-fA-F]{64}$/.test(value)
const isIndex = value => Number.isSafeInteger(value) && value >= 0

export function createPaymentApi({ manifest, baseUrl, fetchImpl = globalThis.fetch }) {
  const deployment = validateDeployment(manifest)
  let base
  try {
    base = new URL(baseUrl)
    if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash
      || typeof fetchImpl !== 'function') throw Error()
    base.pathname = base.pathname.replace(/\/$/, '') + '/'
  } catch { throw new PaymentApiError('invalid_api_config') }
  if (deployment.environment === 'local-simulation' && !['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname)) {
    throw new PaymentApiError('unsupported_api_network')
  }

  async function request(path, params, signal) {
    if (signal?.aborted) throw new PaymentApiError('request_aborted')
    const url = new URL(path, base)
    url.search = new URLSearchParams(params).toString()
    let response
    try {
      response = await fetchImpl(url.href, { method: 'GET', headers: { Accept: 'application/json' },
        cache: 'no-store', credentials: 'omit', redirect: 'error', signal })
    } catch {
      throw new PaymentApiError(signal?.aborted ? 'request_aborted' : 'api_unavailable')
    }
    if (!response.ok) {
      const code = response.status === 404 && path === 'invoices' ? 'invoice_not_found'
        : response.status === 422 ? 'request_rejected' : response.status === 503 ? 'api_unavailable'
          : response.status === 504 ? 'api_timeout' : 'api_http_error'
      throw new PaymentApiError(code, response.status)
    }
    try {
      if (signal?.aborted) throw Error()
      const payload = await response.json()
      if (signal?.aborted) throw Error()
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw Error()
      return payload
    } catch {
      throw new PaymentApiError(signal?.aborted ? 'request_aborted' : 'invalid_response')
    }
  }

  function requireIdentity(payload, id) {
    let gateway
    try { gateway = getAddress(payload.gateway_address) } catch { throw new PaymentApiError('invalid_response') }
    if (payload.chain_id !== deployment.chainId || gateway !== deployment.contracts.PaymentGateway.address || payload.invoice_id !== id) {
      throw new PaymentApiError('identity_mismatch')
    }
  }

  async function readInvoice(id, { signal } = {}) {
    invoiceId(id)
    const payload = await request('invoices', { invoice_id: id }, signal)
    requireIdentity(payload, id)
    try {
      const merchant = getAddress(payload.merchant)
      if (merchant === ZeroAddress || payload.decimals !== 2 || !['unpaid', 'paid', 'withdrawn'].includes(payload.status)
        || typeof payload.amount_base_units !== 'string' || !/^[1-9]\d{0,77}$/.test(payload.amount_base_units)
        || typeof payload.amount !== 'string' || !/^(0|[1-9]\d*)\.\d{2}$/.test(payload.amount)
        || myusdToRaw(payload.amount, { positive: true }) !== BigInt(payload.amount_base_units)
        || (Object.hasOwn(payload, 'order_id') && (typeof payload.order_id !== 'string' || payload.order_id.length === 0))) throw Error()
      return Object.freeze({ source: 'invoice_api_observation', chainId: payload.chain_id,
        gatewayAddress: getAddress(payload.gateway_address), invoiceId: id, merchant,
        orderId: payload.order_id ?? null, originalRaw: payload.amount_base_units, originalAmount: payload.amount,
        ...paymentHistory(payload), decimals: payload.decimals, status: { unpaid: 'Unpaid', paid: 'Paid', withdrawn: 'Withdrawn' }[payload.status] })
    } catch { throw new PaymentApiError('invalid_response') }
  }

  async function verifyPayment(id, txHash, { signal } = {}) {
    invoiceId(id)
    if (!isHash(txHash)) throw new PaymentApiError('invalid_request')
    const payload = await request('payments/verify', { invoice_id: id, tx_hash: txHash }, signal)
    // The backend legitimately omits identity/proof fields for unconfirmed.
    // Bind context locally without pretending these fields came from the response.
    const requested = Object.freeze({ chainId: deployment.chainId, gatewayAddress: deployment.contracts.PaymentGateway.address,
      invoiceId: id, txHash: txHash.toLowerCase() })
    if (payload.status === 'unconfirmed') return Object.freeze({ source: 'payment_api', status: 'unconfirmed', requested })
    if (payload.status !== 'verified') throw new PaymentApiError('invalid_response')
    requireIdentity(payload, id)
    if (!isHash(payload.tx_hash) || payload.tx_hash.toLowerCase() !== requested.txHash) throw new PaymentApiError('identity_mismatch')
    if (!isIndex(payload.block_number) || !isIndex(payload.log_index) || !isHash(payload.block_hash)) throw new PaymentApiError('invalid_response')
    return Object.freeze({ source: 'payment_api', status: 'verified', ...requested,
      blockNumber: payload.block_number, blockHash: payload.block_hash.toLowerCase(), logIndex: payload.log_index })
  }
  return Object.freeze({ readInvoice, verifyPayment })
}
