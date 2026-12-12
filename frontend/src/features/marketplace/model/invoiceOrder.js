import { isUuid } from '../../../integrations/api/marketplaceApi.js'
import { orderMatchesInvoice, ownedRows } from './marketplace.js'

// Every entry point resolves the persisted draft + full invoice identity.
// A manual invoice with a UUID-looking contract orderId is not a Marketplace Order.
export async function resolveInvoiceOrder({ api, index, invoice, deployment, address, orderId, signal }) {
  if (!index?.draft_id || !isUuid(index.draft_id)) {
    if (orderId) throw Error('Chưa có ánh xạ bản nháp để đối chiếu đơn hàng. Hãy đồng bộ danh sách hóa đơn.')
    return null
  }
  if (index.invoice_id !== invoice.invoiceId || index.chain_id !== deployment.chainId
    || index.gateway_address.toLowerCase() !== deployment.contracts.PaymentGateway.address.toLowerCase()
    || index.merchant_address.toLowerCase() !== address.toLowerCase()) throw Error('Chưa đối chiếu được nguồn hóa đơn.')
  let selected = orderId
  if (!selected) {
    const requests = ownedRows(await api.merchantRequests({ signal }), address, 'merchant')
    selected = requests.find(row => row.request_id === index.order_id)?.order_id
    if (!selected) return null
  }
  const order = ownedRows([await api.order(selected, 'merchant', { signal })], address, 'merchant')[0]
  if (order.draft_id !== index.draft_id) {
    if (orderId) throw Error('Bản nháp đơn hàng không khớp hóa đơn đang xem.')
    return null
  }
  if (!orderMatchesInvoice(order, invoice, deployment)) throw Error('Đơn hàng không khớp hóa đơn đang xem.')
  return order
}
