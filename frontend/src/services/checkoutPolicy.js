// BPG-16 internal read-only policy. Not an ABI, API schema or send permission.
// Caller must scope every read to the same invoice/customer/token/gateway and
// re-read quote and allowance after approve, before explicit user payment.
export function assessCheckout({
  invoiceExists,
  invoiceStatus,
  walletConnected,
  networkMatches,
  paymentPending,
  amountDueRaw,
  balanceRaw,
  allowanceRaw,
}) {
  const result = (step, reason) => Object.freeze({ step, reason })
  if (invoiceExists === false) return result('blocked', 'invoice_not_found')
  if (invoiceExists !== true) return result('blocked', 'invoice_unresolved')
  if (invoiceStatus === 'Paid' || invoiceStatus === 'Withdrawn') {
    return result('blocked', 'invoice_already_paid')
  }
  if (invoiceStatus !== 'Unpaid') return result('blocked', 'invoice_unresolved')
  // null means unresolved attempt evidence, never permission to resend.
  if (paymentPending !== false) return result('blocked', 'attempt_unresolved')
  if (walletConnected !== true) return result('connect_wallet', 'wallet_required')
  if (networkMatches !== true) return result('blocked', 'network_mismatch_or_unknown')
  // Exact native token units supplied by the contract adapter: no decimals
  // defaults, Number conversion, local quote or discount calculation.
  if ([amountDueRaw, balanceRaw, allowanceRaw].some(
    value => typeof value !== 'bigint' || value < 0n,
  )) return result('blocked', 'token_reads_unresolved')
  if (balanceRaw < amountDueRaw) return result('blocked', 'insufficient_balance')
  if (allowanceRaw < amountDueRaw) return result('approve_required', 'insufficient_allowance')
  return result('preflight_ready', 'explicit_user_action_required')
}
