// Invoice observation, attempt state and document readiness are independent.
export function checkoutState({ view, authenticated, busy, reference, attempt, allowancePending, unresolved = [] }) {
  const invoice = ['consistent', 'public'].includes(view?.state) ? view.invoice : null
  const paid = invoice?.status === 'Paid' || invoice?.status === 'Withdrawn'
  const quote = !paid && invoice?.status === 'Unpaid' ? view?.quote : null
  const enough = !!quote && view.allowance !== undefined && view.allowance >= BigInt(quote.paidRaw)
  const hasBalance = !!quote && view.balance !== undefined && view.balance >= BigInt(quote.paidRaw)
  const failedHere = attempt?.status === 'Failed' && attempt.invoice_id === invoice?.invoiceId
  const blocked = failedHere || !!busy || !!reference || !!allowancePending || unresolved.length > 0
  return { invoice, quote, paid: !!paid, enough, blocked,
    step: paid ? 3 : !authenticated ? 0 : enough ? 2 : 1,
    canApprove: !!invoice && !!quote && !!authenticated && !blocked && !enough && hasBalance,
    canPay: !!invoice && !!quote && !!authenticated && !blocked && enough && hasBalance }
}
