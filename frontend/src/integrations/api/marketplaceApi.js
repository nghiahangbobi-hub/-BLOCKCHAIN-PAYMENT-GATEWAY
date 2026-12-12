// Marketplace state is server-owned. No wallet, price or payment state is sent
// by the browser; SIWE cookies identify the actor at each resource boundary.
export class MarketplaceError extends Error {
  constructor(code, status = 0, retryable = false) {
    const messages = {
      auth_required: 'Phiên đăng nhập đã hết hạn. Hãy xác thực lại ví.',
      forbidden_resource: 'Ví hiện tại không có quyền truy cập nội dung này.',
      request_not_found: 'Không tìm thấy yêu cầu hoặc đơn hàng.',
      order_not_found: 'Không tìm thấy đơn hàng.',
      product_not_found: 'Sản phẩm không còn khả dụng.',
      request_not_pending: 'Yêu cầu đã được xử lý. Hãy tải lại trạng thái.',
      reservation_conflict: 'Yêu cầu hoặc sản phẩm đang được xử lý. Hãy kiểm tra lại trước khi thử tiếp.',
      dependency_unavailable: 'Dịch vụ chưa sẵn sàng. Chưa thể xác nhận kết quả; hãy tải lại.',
      invalid_response: 'Dữ liệu trả về chưa hợp lệ. Không thể tiếp tục thao tác.',
      invalid_request: 'Liên kết hoặc thông tin yêu cầu chưa hợp lệ.',
    }
    super((Object.hasOwn(messages, code) && messages[code]) || 'Không thể hoàn tất yêu cầu. Hãy kiểm tra lại trạng thái.')
    this.name = 'MarketplaceError'; this.code = code; this.status = status; this.retryable = retryable
  }
}
// Never use transport or wallet exception text in a customer-facing view.
export function marketplaceMessage(error) {
  return error instanceof MarketplaceError ? error.message : 'Chưa thể xác minh dữ liệu. Hãy tải lại trạng thái.'
}

export const isUuid = value => typeof value === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)
const wallet = value => typeof value === 'string' && /^0x[0-9a-f]{40}$/i.test(value) && !/^0x0{40}$/i.test(value)
const object = value => value && typeof value === 'object' && !Array.isArray(value)
const money = value => typeof value === 'string' && /^\d+\.\d{2}$/.test(value) && BigInt(value.replace('.', '')) > 0n
const invalid = () => { throw new MarketplaceError('invalid_response') }
export function mapMarketplace(value, kind) {
  if (!object(value) || !isUuid(value.request_id) || !isUuid(value.product_id)
    || !wallet(value.customer_wallet) || !wallet(value.merchant_wallet) || !money(value.price_snapshot)
    || !object(value.product_snapshot) || typeof value.product_snapshot.name !== 'string') invalid()
  const states = kind === 'request' ? ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']
    : ['AWAITING_INVOICE', 'AWAITING_PAYMENT', 'PAID', 'PAYMENT_REVIEW', 'CANCELLED']
  if (!states.includes(value.status)) invalid()
  if (kind === 'order') {
    if (!isUuid(value.order_id) || !isUuid(value.draft_id) || !wallet(value.expected_payer)) invalid()
    if (!Number.isSafeInteger(value.chain_id) || value.chain_id <= 0 || !wallet(value.gateway_address)) invalid()
    if (['AWAITING_PAYMENT', 'PAID', 'PAYMENT_REVIEW'].includes(value.status)
      && (typeof value.invoice_id !== 'string' || !/^[1-9]\d*$/.test(value.invoice_id))) invalid()
  } else if (value.order_id !== null && value.order_id !== undefined && !isUuid(value.order_id)) invalid()
  return value
}

export function createMarketplaceApi({ fetchImpl = globalThis.fetch } = {}) {
  async function request(path, { body, signal } = {}) {
    let response
    try {
      response = await fetchImpl(`/api${path}`, { method: body === undefined ? 'GET' : 'POST', signal,
        credentials: 'same-origin', redirect: 'error', cache: 'no-store',
        headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }) })
    } catch (error) {
      if (error.name === 'AbortError') throw error
      throw new MarketplaceError('dependency_unavailable', 0, true)
    }
    let data
    try { data = await response.json() } catch { throw new MarketplaceError('invalid_response', response.status) }
    if (!response.ok) {
      // FastAPI HTTPException wraps E1 in detail; accept the documented root
      // form too, without printing server errors or changing legacy API wires.
      const fault = data?.detail?.error ?? data?.error
      const code = response.status === 401 ? 'auth_required' : response.status === 403 ? 'forbidden_resource'
        : fault?.code ?? (response.status === 422 ? 'invalid_request' : 'dependency_unavailable')
      throw new MarketplaceError(code, response.status, fault?.retryable === true)
    }
    return data
  }
  const id = value => { if (!isUuid(value)) throw new MarketplaceError('invalid_request'); return value }
  const row = async (path, kind, options) => mapMarketplace(await request(path, options), kind)
  const list = async (path, kind, options) => {
    const data = await request(path, options)
    if (!Array.isArray(data?.items)) invalid()
    return data.items.map(item => mapMarketplace(item, kind))
  }
  return {
    requests: options => list('/purchase-requests/mine', 'request', options),
    merchantRequests: options => list('/merchant/purchase-requests', 'request', options),
    async request(requestId, options) { return row(`/purchase-requests/${id(requestId)}`, 'request', options) },
    orders: options => list('/orders/mine', 'order', options),
    order: (orderId, role, options) => row(`${role === 'merchant' ? '/merchant' : ''}/orders/${id(orderId)}`, 'order', options),
    create: (productId, key) => row('/purchase-requests', 'request', { body: { product_id: id(productId), idempotency_key: key } }),
    cancel: requestId => row(`/purchase-requests/${id(requestId)}/cancel`, 'request', { body: {} }),
    reject: requestId => row(`/merchant/purchase-requests/${id(requestId)}/reject`, 'request', { body: {} }),
    async approve(requestId) {
      const data = await request(`/merchant/purchase-requests/${id(requestId)}/approve`, { body: {} })
      const order = mapMarketplace(data?.order, 'order'), purchaseRequest = mapMarketplace(data?.request, 'request')
      if (order.request_id !== purchaseRequest.request_id || purchaseRequest.order_id !== order.order_id) invalid()
      return { order, request: purchaseRequest }
    },
  }
}
