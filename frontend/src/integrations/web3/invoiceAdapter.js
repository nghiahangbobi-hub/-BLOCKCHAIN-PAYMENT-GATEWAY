import { Contract, ZeroAddress, getAddress } from 'ethers'
import { validateDeployment } from './deployment.js'
import { Web3ReadError } from './errors.js'
import { MYUSD_DECIMALS, UINT256_MAX, rawToMyusd, requireUint256 } from '../../shared/lib/money.js'

const statuses = ['Unpaid', 'Paid', 'Withdrawn']
const defaultFactory = (address, abi, provider) => new Contract(address, abi, provider)

function readFailure(error) {
  if (error instanceof Web3ReadError) return error
  // Never forward raw provider exceptions, URLs, credentials or response payloads.
  return new Web3ReadError(error?.code === 'TIMEOUT' ? 'rpc_timeout'
    : error?.code === 'CALL_EXCEPTION' ? 'read_reverted' : 'rpc_unavailable')
}

function decodeInvoice(value, invoiceId, deployment, block) {
  try {
    if (!value || value.length !== 7) throw Error()
    const [merchantValue, orderId, amount, state, customerValue, discount, paid] = value
    const merchant = getAddress(merchantValue)
    const customer = getAddress(customerValue)
    if (merchant === ZeroAddress || typeof orderId !== 'string' || orderId.length === 0
      || typeof state !== 'bigint' || state < 0n || state > 2n) throw Error()
    for (const raw of [amount, discount, paid]) requireUint256(raw, 'invalid_invoice')
    if (amount === 0n || (state === 0n ? customer !== ZeroAddress || discount !== 0n || paid !== 0n
      : customer === ZeroAddress || paid === 0n || discount > amount || amount - discount !== paid)) throw Error()
    return Object.freeze({
      source: 'chain_observation', chainId: deployment.chainId, gatewayAddress: deployment.contracts.PaymentGateway.address,
      invoiceId, deploymentVersion: deployment.version, blockNumber: block.number, blockHash: block.hash,
      merchant, orderId, status: statuses[Number(state)], customer: state === 0n ? null : customer,
      originalRaw: amount.toString(), originalAmount: rawToMyusd(amount), decimals: MYUSD_DECIMALS,
      // Unpaid has no historical payment. Do not invent a current quote from zeros.
      discountRaw: state === 0n ? null : discount.toString(),
      discountAmount: state === 0n ? null : rawToMyusd(discount),
      paidRaw: state === 0n ? null : paid.toString(), paidAmount: state === 0n ? null : rawToMyusd(paid),
    })
  } catch {
    throw new Web3ReadError('invalid_invoice')
  }
}

export function createInvoiceReader({ manifest, provider, contractFactory = defaultFactory }) {
  const deployment = validateDeployment(manifest)
  if (!provider || ['call', 'getNetwork', 'getBlock', 'getCode'].some(method => typeof provider[method] !== 'function')
    || typeof contractFactory !== 'function') throw new Web3ReadError('invalid_provider')
  const contracts = Object.fromEntries(Object.entries(deployment.contracts).map(([name, entry]) =>
    [name, contractFactory(entry.address, entry.abi, provider)]))

  async function requireChain() {
    const network = await provider.getNetwork()
    if (network.chainId !== BigInt(deployment.chainId)) throw new Web3ReadError('network_mismatch')
  }

  async function readInvoice(invoiceId) {
    if (typeof invoiceId !== 'string' || !/^[1-9]\d*$/.test(invoiceId) || BigInt(invoiceId) > UINT256_MAX) {
      throw new Web3ReadError('invalid_invoice_id')
    }
    try {
      await requireChain()
      const block = await provider.getBlock('latest')
      if (!block || !Number.isSafeInteger(block.number) || block.number < 0 || !/^0x[\da-fA-F]{64}$/.test(block.hash)) {
        throw new Web3ReadError('rpc_unavailable')
      }
      const options = { blockTag: block.number }
      for (const entry of Object.values(deployment.contracts)) {
        const code = await provider.getCode(entry.address, block.number)
        if (typeof code !== 'string' || !/^0x(?:[\da-fA-F]{2})+$/.test(code)) throw new Web3ReadError('missing_contract')
      }
      const gateway = contracts.PaymentGateway
      const [tokenAddress, nftAddress, decimals] = await Promise.all([
        gateway.myUsd.staticCall(options), gateway.loyalty.staticCall(options), contracts.MyUSD.decimals.staticCall(options),
      ])
      if (getAddress(tokenAddress) !== deployment.contracts.MyUSD.address
        || getAddress(nftAddress) !== deployment.contracts.MyUSDLoyaltyNFT.address || decimals !== BigInt(MYUSD_DECIMALS)) {
        throw new Web3ReadError('dependency_mismatch')
      }
      let value
      try {
        value = await gateway.getInvoice.staticCall(BigInt(invoiceId), options)
      } catch (error) {
        if (error?.code === 'CALL_EXCEPTION' && typeof error.data === 'string') {
          let decoded
          try { decoded = gateway.interface.parseError(error.data) } catch { /* Unknown revert remains unresolved. */ }
          if (decoded?.signature === 'InvoiceNotFound()') throw new Web3ReadError('invoice_not_found')
        }
        throw error
      }
      await requireChain()
      const sameBlock = await provider.getBlock(block.number)
      if (sameBlock?.hash !== block.hash) throw new Web3ReadError('snapshot_changed')
      return decodeInvoice(value, invoiceId, deployment, block)
    } catch (error) {
      throw readFailure(error)
    }
  }
  return Object.freeze({ readInvoice })
}
