import { myusdToRaw, rawToMyusd } from '../../../shared/lib/money.js'
import { quantityIsOne } from './invoicePolicy.js'
export function newDraft() {
  return { orderId: '', items: [{ id: crypto.randomUUID(), name: '', quantity: '1', unitPrice: '' }] }
}
export function draftTotal(items) {
  try {
    if (!Array.isArray(items) || !items.length) return null
    return rawToMyusd(items.reduce((sum, item) => {
      if (!quantityIsOne(item.quantity)) throw Error()
      return sum + myusdToRaw(item.unitPrice, { positive: true })
    }, 0n))
  } catch { return null }
}
