import { rawToMyusd } from '../../../shared/lib/money.js'
import { getAddress } from 'ethers'

export function displayError(error) {
  const known = {
    origin_not_allowed: 'Địa chỉ web không khớp cấu hình đăng nhập ví. Hãy mở đúng địa chỉ GameVault được cấu hình cho SIWE.',
    session_expired: 'Phiên đăng nhập đã hết hạn. Hãy ký đăng nhập lại.',
    wallet_changed: 'Ví hoặc mạng đã thay đổi. Kết nối lại với tài khoản đang chọn trong MetaMask.',
    rpc_timeout: 'Mạng blockchain phản hồi quá chậm. Hãy kiểm tra lại trạng thái.',
    rpc_unavailable: 'Chưa đọc được dữ liệu blockchain. Kiểm tra kết nối rồi thử lại.',
    api_timeout: 'Dịch vụ thanh toán phản hồi quá chậm. Hãy kiểm tra lại trạng thái.',
    api_unavailable: 'Dịch vụ thanh toán tạm thời không khả dụng.',
    invalid_invoice_id: 'Mã hóa đơn không hợp lệ.',
    invalid_request: 'Liên kết hoặc mã hóa đơn không hợp lệ.',
    identity_mismatch: 'Thông tin hóa đơn không khớp với liên kết.',

    auth_required: 'Tài khoản chưa được xác thực. Hãy ký đăng nhập bằng ví hiện tại.',
    session_mismatch: 'Phiên xác thực không khớp với ví hoặc mạng. Hãy đăng nhập bằng ví hiện tại.',
    ACTION_REJECTED: 'Bạn đã từ chối ký trong MetaMask.',
    missing_wallet: 'Không tìm thấy MetaMask. Hãy cài hoặc mở ví để tiếp tục.',
    wallet_request_pending: 'MetaMask đang chờ xác nhận kết nối. Mở ví để xử lý yêu cầu đang chờ.',
    wallet_connection_rejected: 'Yêu cầu kết nối MetaMask đã bị từ chối. Bạn có thể kết nối lại.',
    wallet_connection_failed: 'MetaMask chưa trả về tài khoản. Mở ví, kiểm tra yêu cầu kết nối rồi thử lại.',
    wallet_rpc_unavailable: 'MetaMask chưa đọc được dữ liệu mạng. Kiểm tra mạng đã chọn trong ví rồi thử lại.',
    cancel_create_conflict: 'Không thể hủy lần tạo này. Hãy kiểm tra lại giao dịch hoặc hóa đơn của Order ID.',
    cancel_create_unavailable: 'Chưa xác minh được lần tạo trên blockchain. Hãy thử hủy lại sau.',
    network_mismatch: 'Ví đang dùng sai mạng. Chọn mạng hiển thị trên GameVault rồi kết nối lại.',
    invoice_not_found: 'Không tìm thấy hóa đơn trên mạng thanh toán này.',
    insufficient_myusd: 'Ví không đủ MyUSD để thanh toán. Hãy kiểm tra lại số dư.',
    synchronizing: 'Dữ liệu thanh toán đang được đồng bộ. Vui lòng kiểm tra lại sau.',
    quote_changed: 'Số tiền đã thay đổi. Kiểm tra lại giá mới trước khi xác nhận.',
    unresolved: 'Có giao dịch chưa rõ kết quả. Kiểm tra trạng thái trước khi tiếp tục.',
    allowance_pending: 'Hạn mức MyUSD đang chờ xác nhận. Kiểm tra trạng thái trước khi tiếp tục.',
    allowance_unverified: 'Chưa xác minh được thay đổi hạn mức MyUSD. Kiểm tra giao dịch trong MetaMask.',
    invalid_money: 'Nhập hạn mức MyUSD hợp lệ với tối đa hai chữ số thập phân.',
    invalid_invoice: 'Nhập mã hóa đơn là số nguyên dương.',
  }
  return (Object.hasOwn(known, error?.code) && known[error.code]) || 'Chưa hoàn tất thao tác. Kiểm tra kết nối và trạng thái ví trước khi tiếp tục.'
}

export function recoveryState(reference, attempt) {
  const state = attempt?.status
  const cancelled = state === 'Rejected' && attempt.error_category === 'create_cancelled_before_hash'
  const terminal = cancelled || ['Success','Failed'].includes(state)
  const rejected = reference?.phase === 'wallet_rejected' || state === 'Rejected' || attempt?.error_category === 'wallet_rejected_unverified'
  const sent = reference?.txHash || attempt?.tx_hash
  const title = cancelled ? 'Đã hủy lần tạo hóa đơn'
    : state === 'Success' ? 'Giao dịch đã được xác minh'
    : state === 'Failed' ? 'Giao dịch không thành công'
    : rejected ? 'Ví đã từ chối ký, cần kiểm tra lại trạng thái'
    : state === 'Unknown' ? 'Chưa xác định được kết quả'
    : sent || state === 'Pending' ? 'Đang chờ xác minh giao dịch'
    : 'Cần kiểm tra giao dịch chưa có mã xác nhận'
  const hint = cancelled ? 'Kiểm tra bản nháp trước khi ký giao dịch tạo mới.'
    : terminal ? 'Đọc lại hóa đơn để kiểm tra trạng thái hiện tại.'
    : 'Kiểm tra lại trước khi tiếp tục. Không gửi lại giao dịch khi chưa rõ kết quả.'
  return { blocked: Boolean(reference) && !terminal, terminal, title, hint }
}

export function showRecovery(reference, unresolved = [], attempt, route) {
  if (attempt?.status === 'Success' && (!reference || reference.attemptId === attempt.attempt_id)
    && unresolved.every(row => row.attempt_id === attempt.attempt_id)) return false
  if (reference || unresolved.length) return true
  if (!attempt || attempt.status === 'Success'
    || (attempt.status === 'Rejected' && attempt.error_category === 'create_cancelled_before_hash')) return false
  return !route || (attempt.operation === 'create' ? route.page === 'create' : route.invoiceId === attempt.invoice_id)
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
