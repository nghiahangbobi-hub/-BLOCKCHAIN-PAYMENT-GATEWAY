import { Web3ReadError } from '../../integrations/web3/errors.js'

// Confirmed by MyUSD.sol. Not an implicit 18-decimal ERC-20 fallback.
export const MYUSD_DECIMALS = 2
export const UINT256_MAX = (1n << 256n) - 1n

export function requireUint256(value, errorCode = 'invalid_money') {
  if (typeof value !== 'bigint' || value < 0n || value > UINT256_MAX) throw new Web3ReadError(errorCode)
  return value
}

export function myusdToRaw(value, { positive = false } = {}) {
  if (typeof value !== 'string' || !/^\d+(?:\.\d{1,2})?$/.test(value)) throw new Web3ReadError('invalid_money')
  const [whole, fraction = ''] = value.split('.')
  const raw = requireUint256(BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0')))
  if (positive && raw === 0n) throw new Web3ReadError('invalid_money')
  return raw
}

export function rawToMyusd(value) {
  requireUint256(value)
  return `${value / 100n}.${String(value % 100n).padStart(2, '0')}`
}
