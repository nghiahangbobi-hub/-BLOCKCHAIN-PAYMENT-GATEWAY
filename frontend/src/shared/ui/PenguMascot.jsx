import cape from '../../assets/customer/pengu-cape.svg'
import feet from '../../assets/customer/pengu-feet.svg'
import body from '../../assets/customer/pengu-body.svg'
import crown from '../../assets/customer/pengu-crown.svg'

export default function PenguMascot({ label }) {
  return <div className="checkout-pengu" aria-hidden={!label} role={label ? 'img' : undefined} aria-label={label}>
    <img className="cape" src={cape} alt="" /><img className="feet" src={feet} alt="" />
    <img className="body" src={body} alt="" /><img className="crown" src={crown} alt="" />
  </div>
}
