import { myusdToRaw, rawToMyusd } from '../../../shared/lib/money.js'

// Existing operations/invoices is a complete app-created list (no pagination).
// Read failures fail the entire snapshot; partial totals are never displayed.
export function merchantSummary(requests, invoices) {
  const paid = invoices.filter(row => row.chain_observation.status === 'Paid')
  return { pending: requests.filter(row => row.status === 'PENDING').length,
    paid: invoices.filter(row => ['Paid', 'Withdrawn'].includes(row.chain_observation.status)).length,
    withdrawable: rawToMyusd(paid.reduce((sum, row) => sum + myusdToRaw(row.invoice.paidAmount), 0n)) }
}
