import { Button, Modal } from './index.jsx'
import { displayError } from '../../features/transactions/model/transactionModel.js'
import RecoveryActions from '../../features/transactions/components/RecoveryActions.jsx'
import PenguMascot from './PenguMascot.jsx'
import tftArt from '../../assets/customer/loading-tft.webp'
import gtaArt from '../../assets/customer/loading-gta.webp'
import './WorkflowDialog.css'

const operations = { create: 'Tạo hóa đơn', approve: 'Cấp quyền MyUSD', pay: 'Thanh toán', withdraw: 'Rút tiền',
  allowance: 'Đặt hạn mức MyUSD', signin: 'Đăng nhập', signout: 'Đăng xuất', connect: 'Kết nối ví' }

export default function WorkflowDialog({ payment, role }) {
  const flow = payment.workflow
  if (!flow || payment.workflowHidden || payment.sessionNotice) return null
  const error = flow.state === 'error'
  const wallet = flow.phase === 'wallet' || flow.kind === 'signin'
  const title = error ? flow.error === 'origin_not_allowed' ? 'Địa chỉ web không khớp'
    : flow.error === 'ACTION_REJECTED' ? 'Bạn đã từ chối ký' : 'Chưa hoàn tất yêu cầu'
    : wallet ? 'Chờ bạn xác nhận trong MetaMask'
      : flow.phase === 'verifying' ? 'Đang xác minh giao dịch'
        : flow.phase === 'refreshing' ? 'Đang cập nhật dữ liệu' : flow.label ?? operations[flow.kind] ?? 'Đang xử lý yêu cầu'
  const artwork = flow.game === 'tft' ? tftArt : flow.game === 'gta6' ? gtaArt : null
  const descriptions = {
    conflict: 'Dữ liệu đã thay đổi hoặc yêu cầu đã được xử lý. Hệ thống đang đọc lại dữ liệu mới nhất. Không gửi lại giao dịch.',
    forbidden: 'Ví hiện tại không có quyền thực hiện thao tác này.',
    missing: 'Không tìm thấy yêu cầu. Hãy kiểm tra lại đơn hàng và tài khoản ví.',
    transaction_failed: 'Blockchain xác nhận giao dịch không thành công. Kiểm tra thông tin trước khi thao tác lại.',
    unavailable: 'Chưa nhận được kết quả xác minh. Kiểm tra kết nối rồi thử lại. Không gửi lại giao dịch khi chưa rõ kết quả.',
  }
  return <Modal className="workflow-dialog" title={title} onClose={payment.dismissWorkflow}>
    {role === 'merchant' ? <div className="workflow-mascot"><PenguMascot label="Tí Nị đồng hành cùng người bán" /></div>
      : artwork ? <img className="workflow-artwork" src={artwork} alt={flow.game === 'tft' ? 'Đang xử lý tài khoản TFT' : 'Đang xử lý tài khoản GTA 6'} width="220" height="180" />
      : <div className="workflow-brand" aria-hidden="true">GameVault</div>}
    <div role={error ? 'alert' : 'status'} aria-live="polite">
      <p>{error ? descriptions[flow.error] ?? displayError({ code: flow.error })
        : wallet ? 'Mở MetaMask để kiểm tra và xác nhận yêu cầu. Hệ thống không ký thay bạn.'
          : flow.phase === 'verifying' ? 'Đã gửi yêu cầu. Hệ thống tự kiểm tra và cập nhật khi có kết quả. Không gửi lại giao dịch.'
            : 'Vui lòng chờ. Dữ liệu liên quan sẽ được cập nhật tự động.'}</p>
      {!error && <span className="workflow-dots" aria-hidden="true"><i /><i /><i /></span>}
    </div>
    {error && <RecoveryActions payment={payment} role={role} />}
    {error && payment.allowancePending && <Button disabled={payment.busy || !payment.authenticated} onClick={payment.checkAllowance}>Thử xác minh hạn mức</Button>}
    <Button variant="neutral" onClick={payment.dismissWorkflow}>{error ? 'Đã hiểu' : 'Tiếp tục xem trang'}</Button>
  </Modal>
}
