// Public routes never select test scenarios from query parameters.
const pages = {
  '/customer/home': ['customer', 'home', 'Chọn tựa game'],
  '/customer/catalog': ['customer', 'catalog', 'Khám phá tài khoản'],
  '/customer/product': ['customer', 'product', 'Thông tin tài khoản game'],
  '/customer/checkout': ['customer', 'checkout', 'Thanh toán hóa đơn'],
  '/customer/history': ['customer', 'history', 'Hóa đơn đã thanh toán'],
  '/customer/documents': ['customer', 'documents', 'Chứng từ hóa đơn'],
  '/customer/receipt': ['customer', 'documents', 'Biên nhận thanh toán'],
  '/customer/account': ['customer', 'account', 'Tài khoản của tôi'],
  '/customer/nft': ['customer', 'loyalty', 'NFT & VIP'],
  '/customer/orders': ['customer', 'orders', 'Đơn hàng của tôi'],
  '/customer/orders/detail': ['customer', 'order-detail', 'Chi tiết đơn hàng'],
  '/customer/purchase-requests': ['customer', 'requests', 'Yêu cầu mua của tôi'],
  '/customer/purchase-requests/detail': ['customer', 'request-detail', 'Chi tiết yêu cầu mua'],
  '/merchant/purchase-requests': ['merchant', 'requests', 'Yêu cầu mua hàng'],
  '/merchant/dashboard': ['merchant', 'dashboard', 'Tổng quan'],
  '/merchant/orders': ['merchant', 'orders', 'Đơn hàng'],
  '/merchant/purchase-requests/detail': ['merchant', 'request-detail', 'Chi tiết yêu cầu mua'],
  '/merchant/orders/detail': ['merchant', 'order-detail', 'Chi tiết đơn hàng'],
  '/merchant/invoices': ['merchant', 'invoices', 'Hóa đơn'],
  '/merchant/create': ['merchant', 'create', 'Tạo yêu cầu thanh toán'],
  '/merchant/detail': ['merchant', 'detail', 'Chi tiết hóa đơn'],
  '/merchant/profile': ['merchant', 'profile', 'Hồ sơ cửa hàng'],
  '/merchant/account': ['merchant', 'account', 'Tài khoản ví'],
}
const aliases = { '/': '/customer/home', '/customer': '/customer/home', '/merchant': '/merchant/invoices', '/customer/live': '/customer/checkout', '/merchant/live': '/merchant/invoices' }
export const menus = {
  customer: [
    { path: '/customer/home', page: 'home', label: 'Khám phá tài khoản' },
    { path: '/customer/orders', page: 'orders', label: 'Đơn hàng của tôi' },
    { path: '/customer/history', page: 'history', label: 'Hóa đơn đã thanh toán' },
    { path: '/customer/nft', page: 'loyalty', label: 'NFT & VIP' },
    { path: '/customer/account', page: 'account', label: 'Tài khoản của tôi' },
  ],
  merchant: [
    { path: '/merchant/dashboard', page: 'dashboard', label: 'Tổng quan' },
    { path: '/merchant/purchase-requests', page: 'requests', label: 'Yêu cầu mua' },
    { path: '/merchant/orders', page: 'orders', label: 'Đơn hàng' },
    { path: '/merchant/invoices', page: 'invoices', label: 'Hóa đơn' },
    { path: '/merchant/create', page: 'create', label: 'Tạo yêu cầu thanh toán' },
    { path: '/merchant/profile', page: 'profile', label: 'Hồ sơ cửa hàng' },
    { path: '/merchant/account', page: 'account', label: 'Tài khoản ví' },
  ],
}
export function resolveRoute(hash = '') {
  const [rawPath, query = ''] = hash.replace(/^#/, '').split('?')
  const original = (rawPath || '/').replace(/\/+$/, '') || '/'
  const path = aliases[original] ?? original
  const definition = pages[path]
  const role = definition?.[0] ?? (path.startsWith('/merchant/') ? 'merchant' : 'customer')
  const params = new URLSearchParams(query)
  params.delete('demo'); params.delete('view')
  const identityPage = ['checkout', 'detail', 'documents'].includes(definition?.[1])
  if (!identityPage) for (const key of ['invoice', 'chain', 'gateway']) params.delete(key)
  const search = params.toString()
  const canonical = `#${path}${search ? `?${search}` : ''}`
  return { role, page: definition?.[1] ?? 'not-found', title: definition?.[2] ?? 'Không tìm thấy trang', path, hash: canonical,
    invoiceId: identityPage ? params.get('invoice') || '' : '', key: canonical }
}
export function invoiceRoute(role, manifest, invoiceId) {
  const params = new URLSearchParams({ invoice: invoiceId, chain: String(manifest.chainId), gateway: manifest.contracts.PaymentGateway.address })
  return `#/${role}/${role === 'merchant' ? 'detail' : 'checkout'}?${params}`
}
