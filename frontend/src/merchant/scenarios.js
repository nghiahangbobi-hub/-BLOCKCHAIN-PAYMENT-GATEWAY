// 33 Figma frames -> eight shared page types and explicit fixture states.
export const scenarios = [
  ['A01', 'access', 'connect', 'Kết nối ví', '57:1630'],
  ['A02', 'access', 'authenticate', 'Xác thực ví', '57:1655'],
  ['A03', 'access', 'network', 'Sai mạng', '57:1687'],
  ['M01', 'invoices', 'ready', 'Hóa đơn', '57:1728'],
  ['M01a', 'invoices', 'empty', 'Danh sách rỗng', '57:1781'],
  ['M01b', 'invoices', 'loading', 'Đang tải danh sách', '57:1816'],
  ['M01c', 'invoices', 'error', 'Lỗi đọc danh sách', '57:1852'],
  ['M02', 'create', 'draft', 'Tạo hóa đơn', '58:1830'],
  ['M02a', 'create', 'review', 'Kiểm tra trước ký', '58:1905'],
  ['M02b', 'create', 'signing', 'Chờ ký trong ví', '58:1978'],
  ['M02c', 'create', 'pending', 'Create Pending', '58:2050'],
  ['M02d', 'create', 'unknown', 'Create Unknown', '58:2122'],
  ['M02f', 'create', 'rejected', 'Từ chối ký tạo', '58:2194'],
  ['M03', 'detail', 'unpaid', 'Hóa đơn Unpaid', '59:2112'],
  ['M03a', 'detail', 'paid', 'Hóa đơn Paid', '59:2209'],
  ['M03b', 'detail', 'receipt-pending', 'Paid, Receipt chưa sẵn sàng', '59:2328'],
  ['M03c', 'detail', 'upload-error', 'Upload Invoice lỗi', '59:2443'],
  ['M03d', 'detail', 'withdrawn', 'Chi tiết Withdrawn', '64:2874'],
  ['M04', 'withdraw', 'confirm', 'Xác nhận rút tiền', '60:2328'],
  ['M04a', 'withdraw', 'pending', 'Rút tiền Pending', '60:2418'],
  ['M04b', 'withdraw', 'success', 'Đã rút tiền', '60:2488'],
  ['M04c', 'withdraw', 'failed', 'Rút tiền thất bại', '60:2553'],
  ['M05', 'profile', 'draft', 'Hồ sơ Merchant', '60:2635'],
  ['M05a', 'profile', 'review', 'Kiểm tra hồ sơ', '60:2695'],
  ['M05b', 'profile', 'uploading', 'Đang upload hồ sơ', '60:2759'],
  ['M05c', 'profile', 'ready', 'Hồ sơ có sẵn', '60:2822'],
  ['S01', 'access', 'expired', 'Phiên hết hạn', '61:2670'],
  ['S02', 'security', 'forbidden', 'Không có quyền', '61:2696'],
  ['S03', 'security', 'document-error', 'Lỗi truy xuất tài liệu', '61:2731'],
  ['D01', 'document', 'receipt', 'Xem biên nhận PDF', '61:2787'],
  ['D02', 'document', 'invoice', 'Xem hóa đơn chi tiết', '61:2834'],
  ['D03', 'document', 'profile', 'Xem hồ sơ Merchant', '61:2899'],
  ['D04', 'document', 'transaction', 'Thông tin giao dịch', '61:2945'],
].map(([id, page, state, label, node]) => Object.freeze({ id, page, state, label, node }))

export const scenarioHash = id => {
  const scenario = scenarios.find(item => item.id === id)
  if (!scenario) throw new Error('Unknown mock scenario')
  return `#/merchant/${scenario.page}?view=${scenario.id}`
}

export function scenarioFromHash(hash) {
  if (!hash || hash === '#/' || hash === '#/merchant') return scenarios.find(s => s.id === 'M01')
  const [path, query = ''] = hash.split('?')
  const id = new URLSearchParams(query).get('view')
  return scenarios.find(s => s.id === id && path === `#/merchant/${s.page}`) ?? null
}

export function invoiceStatusFor(scenario) {
  if (scenario.state === 'withdrawn' || scenario.page === 'withdraw' && scenario.state === 'success') return 'Withdrawn'
  if (scenario.page === 'detail' && scenario.state === 'unpaid') return 'Unpaid'
  if (['withdraw', 'document', 'security'].includes(scenario.page) || scenario.page === 'detail') return 'Paid'
  return 'Unpaid'
}

// Exact draft arithmetic only; not token units, quantity policy or backend validation.
export function draftTotal(items) {
  try {
    const values = items.map(item => {
      if (!/^-?\d+(\.\d+)?$/.test(item.quantity) || !/^-?\d+(\.\d{1,2})?$/.test(item.unitPrice)) throw Error()
      const [whole, fraction = ''] = item.quantity.replace('-', '').split('.')
      const [price, cents = ''] = item.unitPrice.replace('-', '').split('.')
      return { numerator: BigInt(whole + fraction) * BigInt(price + cents.padEnd(2, '0')) *
        (item.quantity.startsWith('-') !== item.unitPrice.startsWith('-') ? -1n : 1n), scale: fraction.length }
    })
    const scale = Math.max(0, ...values.map(value => value.scale))
    const raw = values.reduce((sum, value) => sum + value.numerator * 10n ** BigInt(scale - value.scale), 0n)
    const divisor = 10n ** BigInt(scale)
    if (raw <= 0n || raw % divisor !== 0n) return null
    const cents = raw / divisor
    return `${cents / 100n}.${String(cents % 100n).padStart(2, '0')}`
  } catch { return null }
}
