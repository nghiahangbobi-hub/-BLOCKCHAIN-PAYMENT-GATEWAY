import { isUuid, MarketplaceError } from '../../../integrations/api/marketplaceApi.js'

export const stateLabels = {
  PENDING: 'Chờ duyệt', APPROVED: 'Đã duyệt', REJECTED: 'Đã từ chối', CANCELLED: 'Đã hủy',
  AWAITING_INVOICE: 'Đang chuẩn bị hóa đơn', AWAITING_PAYMENT: 'Chờ thanh toán',
  PAID: 'Đã thanh toán', PAYMENT_REVIEW: 'Cần kiểm tra thanh toán',
  RECONCILING_PAYMENT: 'Đang đối soát thanh toán', CHECKING_INVOICE: 'Chưa xác minh trạng thái hóa đơn',
}
export function marketplaceLink(role, kind, id = '') {
  const name = kind === 'request' ? 'purchase-requests' : 'orders'
  return `#/${role}/${name}${id ? `/detail?${new URLSearchParams({ id })}` : ''}`
}
export function createFromOrderLink(orderId) {
  return `#/merchant/create?${new URLSearchParams({ order: orderId })}`
}
export function orderInvoiceLink(order, deployment, role = 'customer') {
  if (!order || !['AWAITING_PAYMENT', 'PAID', ...(role === 'merchant' ? ['PAYMENT_REVIEW'] : [])].includes(order.status)
    || !isUuid(order.order_id) || order.chain_id !== deployment.chainId
    || order.gateway_address?.toLowerCase() !== deployment.contracts.PaymentGateway.address.toLowerCase()
    || typeof order.invoice_id !== 'string' || !/^[1-9]\d*$/.test(order.invoice_id)) return null
  return `#/${role}/${role === 'merchant' ? 'detail' : 'checkout'}?${new URLSearchParams({
    invoice: order.invoice_id, chain: String(order.chain_id), gateway: order.gateway_address, order: order.order_id,
  })}`
}

export function orderMatchesInvoice(order, invoice, deployment) {
  return !!order && !!invoice && order.chain_id === deployment.chainId
    && order.gateway_address.toLowerCase() === deployment.contracts.PaymentGateway.address.toLowerCase()
    && order.invoice_id === invoice.invoiceId && invoice.orderId === order.request_id
    && invoice.merchant.toLowerCase() === order.merchant_wallet.toLowerCase()
    && invoice.originalAmount === order.price_snapshot
}

// The public chain observation controls the CTA. Only the verified backend
// projection can mark the Marketplace order paid or release its documents.
export async function observeOrderPayment(order, deployment, readInvoice, signal) {
  if (order?.status !== 'AWAITING_PAYMENT' || !orderInvoiceLink(order, deployment)) return order
  try {
    const invoice = await readInvoice(order.invoice_id, { signal })
    if (invoice.chainId !== order.chain_id || invoice.gatewayAddress.toLowerCase() !== order.gateway_address.toLowerCase()
      || !orderMatchesInvoice(order, invoice, deployment)) return { ...order, paymentStatus: 'CHECKING_INVOICE' }
    return ['Paid', 'Withdrawn'].includes(invoice.status) ? { ...order, paymentStatus: 'RECONCILING_PAYMENT' } : order
  } catch (error) {
    if (signal?.aborted) throw error
    return { ...order, paymentStatus: 'CHECKING_INVOICE' }
  }
}
export function vipTier(bps) {
  return { 0: 'Standard', 1000: 'Silver', 1500: 'Gold', 2000: 'Diamond' }[bps] ?? 'Chưa xác định'
}
export function needsPaymentReview(order, invoice) {
  return order?.status === 'PAYMENT_REVIEW' || (!!order && ['Paid', 'Withdrawn'].includes(invoice?.status)
    && invoice.customer?.toLowerCase() !== order.expected_payer?.toLowerCase())
}
export function ownedRows(rows, address, role) {
  const field = role === 'merchant' ? 'merchant_wallet' : 'customer_wallet'
  if (!address || rows.some(row => row[field]?.toLowerCase() !== address.toLowerCase())) throw new MarketplaceError('forbidden_resource', 403)
  return rows
}
// Cache only an idempotency reference. An ambiguous POST keeps the same key;
// reload/navigation never auto-replays it or invents a successful request.
export function requestKey(wallet, chainId, productId, storage = globalThis.sessionStorage, uuid = () => crypto.randomUUID()) {
  const name = `gamevault:request:${chainId}:${wallet.toLowerCase()}:${productId}`
  let key
  try { key = storage?.getItem(name) } catch { /* Memory fallback below. */ }
  if (!isUuid(key)) { key = uuid(); try { storage?.setItem(name, key) } catch { /* Storage can be disabled. */ } }
  return { key, clear() { try { storage?.removeItem(name) } catch { /* Optional cache. */ } } }
}
