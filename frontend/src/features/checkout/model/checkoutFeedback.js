// Use the selected invoice only. A delayed response cannot describe a new order.
export function checkoutFeedback(payment, invoiceId, state) {
  const issue = payment.issue?.invoiceId === invoiceId ? payment.issue : null
  const code = issue?.code
  if (state.paid) return null
  if (code === 'invoice_not_found') return { title: 'Không tìm thấy hóa đơn', body: 'Kiểm tra lại đơn hàng hoặc liên kết do người bán gửi.' }
  if (['invalid_invoice_id', 'invalid_invoice', 'invalid_request', 'identity_mismatch'].includes(code)) {
    return { title: 'Liên kết hóa đơn không hợp lệ', body: 'Mở lại hóa đơn từ đơn hàng hoặc kiểm tra liên kết với người bán.', retry: false }
  }
  if (code === 'network_mismatch') return { title: 'Ví đang dùng sai mạng', body: payment.message }
  if (code === 'synchronizing' || (payment.view?.state === 'synchronizing' && payment.view.chainObservation?.invoiceId === invoiceId)) {
    return { title: 'Đang đối chiếu hóa đơn', tone: 'pending', body: 'Thông tin thanh toán chưa đồng bộ. Hãy kiểm tra lại sau.' }
  }
  if (code === 'insufficient_myusd' || (state.quote && payment.view?.balance !== undefined && payment.view.balance < BigInt(state.quote.paidRaw))) {
    return { title: 'Số dư MyUSD chưa đủ', balance: true, body: 'Kiểm tra số dư trong ví trước khi tiếp tục.' }
  }
  if (code === 'quote_changed' && state.quote) {
    return { title: 'Số tiền đã thay đổi', body: 'Xem lại số tiền mới trước khi xác nhận trong ví.', tone: 'warning', price: true }
  }
  if (issue && !(payment.reference && ['transaction', 'recovery'].includes(issue.activity))) {
    return { title: ['rpc_timeout', 'rpc_unavailable', 'wallet_rpc_unavailable'].includes(code)
      ? 'Chưa đọc được blockchain' : 'Chưa thể tiếp tục thanh toán', body: payment.message }
  }
  return null
}

export function orderStep(payment, state) {
  if (!payment.authenticated) return 0
  if (!state.quote || (payment.view?.balance !== undefined && payment.view.balance < BigInt(state.quote.paidRaw))) return 1
  return state.enough ? 3 : 2
}
