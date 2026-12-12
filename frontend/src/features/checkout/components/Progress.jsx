import { Card } from '../../../shared/ui/index.jsx'
import cape from '../../../assets/customer/pengu-cape.svg'
import feet from '../../../assets/customer/pengu-feet.svg'
import body from '../../../assets/customer/pengu-body.svg'
import crown from '../../../assets/customer/pengu-crown.svg'

function Pengu() {
  return <div className="checkout-pengu" aria-hidden="true"><img className="cape" src={cape} alt="" /><img className="feet" src={feet} alt="" /><img className="body" src={body} alt="" /><img className="crown" src={crown} alt="" /></div>
}

export default function Progress({ step, complete = false, guidance, compact = false }) {
  if (compact) return <Card className="checkout-progress--compact">
    <ol className="progress-compact" aria-label="Tiến độ thanh toán">
      {['Đăng nhập', 'Kiểm tra', 'Cấp quyền', 'Thanh toán'].map((label, index) =>
        <li key={label} className={complete || index < step ? 'is-complete' : index === step ? 'is-current' : ''}
          aria-current={!complete && index === step ? 'step' : undefined}>
          {!complete && <div className="pengu-lane">{index === step && <Pengu />}</div>}
          <span aria-hidden="true">{complete || index < step ? '✓' : index + 1}</span>
          <strong>{complete && index === 3 ? 'Đã thanh toán' : label}</strong>
        </li>)}
    </ol>
  </Card>
  return <Card className="checkout-progress"><div className="progress-steps">{['Đăng nhập ví', 'Cho phép MyUSD', 'Xác nhận thanh toán', 'Hoàn tất'].map((label, i) => <div key={label} className={`progress-step ${i <= step ? 'active' : ''}`}>
    {!complete && <div className="pengu-lane">{i === step && <Pengu />}</div>}
    <div className={`step-line ${complete ? 'step-line--complete' : ''}`}><span>{complete || i < step ? '✓' : i + 1}</span></div><strong className={complete ? 'completed-label' : ''}>{label}</strong><span className={`muted ${complete ? 'completed-label' : ''}`}>{complete ? 'Đã xong' : ['Xác minh chủ ví', 'Cấp quyền sử dụng', 'Kiểm tra số tiền', 'Xem biên nhận'][i]}</span>
  </div>)}</div><p className="muted">{guidance ?? (step === 3 ? 'Xem lại hóa đơn và chứng từ thanh toán.' : 'Kiểm tra thông tin trước khi xác nhận trong ví.')}</p></Card>
}
