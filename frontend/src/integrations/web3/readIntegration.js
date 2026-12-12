import { validateDeployment } from './deployment.js'
import { createInvoiceReader } from './invoiceAdapter.js'
import { createPaymentApi, PaymentApiError } from '../api/paymentApi.js'
import { Web3ReadError } from './errors.js'

// Read orchestration only. No React state updates, polling or send methods.
export function createReadIntegration({ manifest, provider, apiBaseUrl, fetchImpl }) {
  const deployment = validateDeployment(manifest)
  const chainReader = createInvoiceReader({ manifest: deployment, provider })
  const api = createPaymentApi({ manifest: deployment, baseUrl: apiBaseUrl, fetchImpl })

  async function readInvoice(id, options = {}) {
    const [chain, apiObservation] = await Promise.all([chainReader.readInvoice(id), api.readInvoice(id, options)])
    if (options.signal?.aborted) throw new PaymentApiError('request_aborted')
    let network
    try { network = await provider.getNetwork() } catch { throw new Web3ReadError('rpc_unavailable') }
    if (options.signal?.aborted) throw new PaymentApiError('request_aborted')
    if (network.chainId !== BigInt(deployment.chainId)) throw new Web3ReadError('network_mismatch')
    const agrees = chain.merchant === apiObservation.merchant && chain.originalRaw === apiObservation.originalRaw
      && (apiObservation.paidRaw == null || (chain.paidRaw === apiObservation.paidRaw && chain.discountRaw === apiObservation.discountRaw))
      && chain.status === apiObservation.status && (apiObservation.orderId === null || chain.orderId === apiObservation.orderId)
    return Object.freeze({ state: agrees ? 'consistent' : 'synchronizing',
      invoice: agrees ? chain : null, chainObservation: chain, apiObservation })
  }

  async function verifyPayment(id, txHash, options = {}) {
    const proof = await api.verifyPayment(id, txHash, options)
    if (proof.status === 'unconfirmed') return Object.freeze({ state: 'unconfirmed', proof, invoice: null })
    const read = await readInvoice(id, options)
    const invoice = read.invoice
    const agrees = invoice && invoice.status !== 'Unpaid' && invoice.blockNumber >= proof.blockNumber
      && (invoice.blockNumber !== proof.blockNumber || invoice.blockHash.toLowerCase() === proof.blockHash)
    // A valid payment proof must not force a current Withdrawn invoice back to Paid.
    return Object.freeze({ state: agrees ? 'verified' : 'synchronizing', proof,
      invoice: agrees ? invoice : null, observations: read })
  }
  return Object.freeze({ readInvoice, verifyPayment })
}
