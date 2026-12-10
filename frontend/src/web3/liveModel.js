import { rawToMyusd } from './money.js'
import { getAddress } from 'ethers'

export function displayError(error) {
  const known = {
    auth_required: 'Ví đã kết nối nhưng chưa có phiên SIWE hợp lệ. Chưa thể thực hiện thao tác riêng tư.',
    session_mismatch: 'Phiên xác thực không khớp ví/mạng. Kiểm tra lại phiên ví.',
    missing_wallet: 'Không tìm thấy MetaMask. Hãy cài hoặc mở ví để tiếp tục.',
    network_mismatch: 'Ví chưa ở Ethereum Sepolia. Chuyển mạng trong ví và kết nối lại.',
    invoice_not_found: 'Invoice không tồn tại trên Gateway này.',
    synchronizing: 'Dữ liệu chain và backend đang đồng bộ. Chỉ đọc lại, chưa gửi giao dịch.',
    quote_changed: 'Quote đã thay đổi. Đọc lại số tiền và xác nhận lại trước khi ký.',
    unresolved: 'Còn attempt chưa rõ kết quả. Kiểm tra trạng thái, không gửi lại.',
    invalid_invoice: 'Nhập invoice ID số nguyên dương hợp lệ.',
  }
  if (error?.status === 404) return known.invoice_not_found
  return known[error?.code] || (error?.message === 'Cần phiên SIWE hợp lệ từ EPIC-04.' ? known.auth_required
    : 'Chưa hoàn tất thao tác. Kiểm tra kết nối/phiên ví và đọc lại; giữ attempt để phục hồi.')
}

export function recoveryState(reference, attempt) {
  const state = attempt?.status
  const terminal = ['Success','Failed'].includes(state)
  const rejected = reference?.phase === 'wallet_rejected' || attempt?.error_category === 'wallet_rejected_unverified'
  return { blocked: Boolean(reference) && !terminal, terminal,
    title: state === 'Success' ? 'Giao dịch đã được backend xác minh' : state === 'Failed' ? 'Giao dịch đã revert'
      : rejected ? 'Ví báo từ chối ký · kết quả chưa được xác minh' : reference?.txHash || attempt?.tx_hash ? 'Đang chờ xác minh giao dịch' : 'Chưa có hash · cần phục hồi attempt',
    hint: terminal ? 'Đọc lại invoice để lấy trạng thái hiện tại.' : 'Chỉ kiểm tra lại. Không ký lại, không tự mở khóa hoặc đánh dấu Failed khi chưa đủ bằng chứng.' }
}

export function invoiceView(observation, manifest) {
  return { id: observation.invoiceId, displayId: observation.invoiceId, orderId: observation.orderId,
    original: observation.originalAmount, actualPaid: observation.paidAmount, discount: observation.discountAmount,
    status: observation.status, merchant: observation.merchant, customer: observation.customer,
    chainId: manifest.chainId, gateway: manifest.contracts.PaymentGateway.address }
}

export function quoteView(raw) {
  if (!raw || raw.length !== 4 || raw.some(v => typeof v !== 'bigint') || raw[2] <= 0n || raw[0] !== raw[1]+raw[2]
      || ![0n,1000n,1500n,2000n].includes(raw[3])) throw Error('Invalid quote')
  return { original: rawToMyusd(raw[0]), discount: rawToMyusd(raw[1]), paid: rawToMyusd(raw[2]),
    paidRaw: raw[2].toString(), discountBps: Number(raw[3]) }
}

export function walletData(invoices,unresolved,address,manifest) {
  const owner=getAddress(address), gateway=getAddress(manifest.contracts.PaymentGateway.address)
  const context=row=>row.chain_id===manifest.chainId&&getAddress(row.gateway_address)===gateway
  if(!Array.isArray(invoices)||!Array.isArray(unresolved))throw Error('Invalid wallet data')
  for(const row of invoices) {
    const index=row.index, observed=row.chain_observation
    if(!context(index)||getAddress(index.merchant_address)!==owner||getAddress(observed.merchant)!==owner
      ||observed.identity.chain_id!==manifest.chainId||getAddress(observed.identity.gateway)!==gateway
      ||observed.identity.invoice_id!==index.invoice_id||!['Unpaid','Paid','Withdrawn'].includes(observed.status)
      ||rawToMyusd(BigInt(observed.original_raw))!==index.original_amount)throw Error('Invalid invoice index context')
  }
  for(const row of unresolved) {
    if(!context(row)||getAddress(row.wallet_address)!==owner||!['Pending','Unknown'].includes(row.status)
      ||!['create','approve','pay','withdraw'].includes(row.operation))throw Error('Invalid attempt context')
  }
  return { invoices,unresolved }
}
