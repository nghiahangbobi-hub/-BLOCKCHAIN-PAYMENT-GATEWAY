import { myusdToRaw } from '../../../shared/lib/money.js'

// R always comes from a backend invoice snapshot. Never default historical data.
export function referenceVnd(amount, rateSnapshot) {
  if (typeof rateSnapshot !== 'string' || !/^\d+(?:\.\d{1,2})?$/.test(rateSnapshot)) throw Error('Thiếu R snapshot hợp lệ')
  const [whole, decimals = ''] = rateSnapshot.split('.')
  const rate = BigInt(whole) * 100n + BigInt(decimals.padEnd(2, '0'))
  if (rate <= 0n || rate > 999999999999999999n) throw Error('R vượt giới hạn lưu trữ')
  return ((myusdToRaw(amount) * rate + 5000n) / 10000n).toString()
}

export function quantityIsOne(value) {
  return typeof value === 'string' && /^0*1(?:\.0+)?$/.test(value)
}
