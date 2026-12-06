import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Button, Card, Heading, KeyValue, Product, Status } from '../merchant/components.jsx'
import { DocumentStatePage, PaymentStatePage, WalletDialog } from './StatePages.jsx'
import { documentDesigns, paymentDesigns } from './stateDesigns.js'
import gtaCover from '../assets/customer/gta-cover.png'
import { customerMock as mock } from './mockData.js'
import { customerViews, resultCopy } from './views.js'
import tftLoading from '../assets/customer/loading-tft.png'
import gtaLoading from '../assets/customer/loading-gta.png'
import cape from '../assets/customer/pengu-cape.svg'
import feet from '../assets/customer/pengu-feet.svg'
import body from '../assets/customer/pengu-body.svg'
import crown from '../assets/customer/pengu-crown.svg'
import './customer.css'

const subscribe = callback => {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}
function Progress({ step, complete = false, guidance }) {
  return <Card className="checkout-progress"><div className="progress-steps">{['Đăng nhập ví', 'Cho phép MyUSD', 'Xác nhận thanh toán', 'Hoàn tất'].map((label, i) => <div key={label} className={`progress-step ${i <= step ? 'active' : ''}`}>
    <div className="pengu-lane">{i === step && !complete && <div className="checkout-pengu" aria-hidden="true"><img className="cape" src={cape} alt="" /><img className="feet" src={feet} alt="" /><img className="body" src={body} alt="" /><img className="crown" src={crown} alt="" /></div>}</div>
    <div className={`step-line ${complete ? 'step-line--complete' : ''}`}><span>{complete || i < step ? '✓' : i + 1}</span></div><strong className={complete ? 'completed-label' : ''}>{label}</strong><span className={`muted ${complete ? 'completed-label' : ''}`}>{complete ? 'Đã xong' : ['Xác minh chủ ví', 'Cấp quyền sử dụng', 'Kiểm tra số tiền', 'Xem biên nhận'][i]}</span>
  </div>)}</div><p className="muted">{guidance ?? (step === 3 ? 'Xem lại hóa đơn và chứng từ thanh toán.' : 'Kiểm tra thông tin trước khi xác nhận trong ví.')}</p></Card>
}
export default function CustomerApp({ demo, setDemo, authenticated, setAuthenticated }) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const requested = hash.split('/')[2]?.split('?')[0] || 'home'
  const view = customerViews.includes(requested) ? requested : 'missing'
  const [authStep, setAuthStep] = useState(null)
  const [request, setRequest] = useState(null)
  const [notice, setNotice] = useState('')
  const main = useRef(null)
  const go = next => {
    setNotice('')
    if (['expired', 'changed', 'forbidden'].includes(next)) setAuthenticated(false)
    window.location.hash = `#/customer/${next}`
  }
  useEffect(() => {
    main.current?.focus()
    window.scrollTo(0, 0)
    if (!['loading', 'loading-gta'].includes(view)) return
    const timer = window.setTimeout(() => { window.location.hash = `#/customer/${view === 'loading' ? 'catalog' : 'empty'}` }, 2000)
    return () => window.clearTimeout(timer)
  }, [view])
  const { invoice, items, status } = demo
  const login = () => setAuthStep('connect')
  const privateAction = next => authenticated ? go(next) : login()
  const design = paymentDesigns[view]
  const documentDesign = documentDesigns[view]
  const designState = Boolean(design || documentDesign)
  const info = <><KeyValue label="Hóa đơn" value={invoice.displayId} /><KeyValue label="Order ID" value={invoice.orderId} /><KeyValue label="Merchant" value="GameVault Demo" /><Button variant="subtle" onClick={() => go('merchant')}>Thông tin Merchant</Button><KeyValue label="Mạng / Gateway" value="Sepolia · Gateway 01" /><p className="muted">Gateway được giữ theo hóa đơn.</p></>
  const paid = status !== 'Unpaid'
  const unresolved = demo.attempt === 'pending'
  const summary = <><KeyValue label="Giá gốc" value={`${invoice.original} MyUSD`} /><KeyValue label="Ưu đãi NFT" value={authenticated ? 'Không có NFT · 0.00 MyUSD' : 'Kiểm tra sau kết nối'} /><p className="amount">{invoice.actualPaid} MyUSD</p><p className="muted">Chưa có tỷ giá quy đổi</p><p className="muted">Phí mạng thanh toán bằng ETH.</p></>
  let content
  if (view === 'home') content = <div className="customer-home"><div className="home-intro"><p>TÀI KHOẢN GAME · THANH TOÁN MYUSD</p><h1>Chọn tựa game</h1><p className="muted">Khám phá tài khoản TFT và GTA 6 trong sàn giao dịch mô phỏng.</p></div><div className="game-selection"><p>Chọn game để xem danh sách tài khoản</p><div className="game-cards"><button className="game-card" onClick={() => go('loading')}><img src={mock.product.artwork} alt="TFT Cánh cụt hoàng gia" /><strong>TFT</strong></button><button className="game-card" onClick={() => go('loading-gta')}><img src={gtaCover} alt="GTA 6 — xe thể thao tại Vice City lúc hoàng hôn" /><strong>GTA 6</strong></button></div></div></div>
  else if (view.startsWith('loading')) content = <><Heading title={`Tài khoản ${view === 'loading' ? 'TFT' : 'GTA 6'}`} /><div className="customer-loading"><img src={view === 'loading' ? tftLoading : gtaLoading} alt={view === 'loading' ? 'Sion tạo dáng' : 'Jason tại Vice City'} /><h2>Đang tải tài khoản {view === 'loading' ? 'TFT' : 'GTA 6'}</h2><p className="muted">{view === 'loading' ? 'Sion tạo dáng một chút, tài khoản sắp xuất hiện.' : 'Đang đưa bạn đến Vice City.'}</p><span className="loading-dots" aria-label="Đang tải">● ● ●</span></div></>
  else if (['catalog', 'empty', 'error'].includes(view)) content = <><Heading title={view === 'empty' ? 'Tài khoản GTA 6' : 'Tài khoản TFT'} subtitle={view === 'catalog' ? '1 tài khoản mô phỏng' : 'Khám phá tài khoản game'} /><div className="actions"><Button variant={view === 'empty' ? 'neutral' : 'primary'} onClick={() => go('loading')}>TFT</Button><Button variant={view === 'empty' ? 'primary' : 'neutral'} onClick={() => go('loading-gta')}>GTA 6</Button></div>{view === 'catalog' ? <Card className="catalog-product"><img src={mock.product.artwork} alt={mock.product.name} /><div className="stack"><span className="muted">TFT-01</span><h2>{mock.product.name}</h2><KeyValue label="Máy chủ" value={mock.server} /><KeyValue label="Linh thú" value={mock.mascot} /><KeyValue label="Sân đấu" value={mock.arena} /><strong className="amount-small">29.00 MyUSD</strong><p className="muted">Chưa có tỷ giá quy đổi</p><Button onClick={() => go('product')}>Xem chi tiết</Button></div></Card> : <Card className="empty-state"><h2>{view === 'empty' ? 'Chưa có tài khoản' : 'Chưa tải được danh sách'}</h2><p>Không có dữ liệu tài khoản để hiển thị.</p><Button onClick={() => go('loading')}>Tải lại danh sách</Button></Card>}</>
  else if (view === 'product') content = <><Heading title={mock.product.name} subtitle="TFT-01 · Tài khoản mô phỏng" /><div className="customer-columns"><Card className="product-showcase"><img src={mock.product.artwork} alt={mock.product.name} /><h2>{mock.product.name}</h2><KeyValue label="Máy chủ" value={mock.server} /><KeyValue label="Linh thú" value={mock.mascot} /><KeyValue label="Sân đấu" value={mock.arena} /></Card><Card className="stack"><h2>Thông tin tài khoản</h2><p className="amount">29.00 MyUSD</p><p className="muted">Chưa có tỷ giá quy đổi</p><p>Bạn sẽ xem lại hóa đơn trước khi ký thanh toán.</p><Button onClick={() => go('checkout')}>Tiếp tục thanh toán</Button></Card></div></>
  else if (['checkout', 'approve', 'ready'].includes(view)) content = <><Heading title="Kiểm tra và thanh toán"><Status value={status} /></Heading><Progress step={!authenticated ? 0 : view === 'ready' ? 2 : 1} /><div className="customer-columns"><div className="stack"><Card className="stack"><h2>Nội dung hóa đơn</h2><Product items={items} />{info}</Card><Card className="stack"><h2>Ví thanh toán</h2>{authenticated ? <><KeyValue label="Ví mẫu" value={mock.context.customer} /><KeyValue label="Loyalty NFT" value="0 NFT" /><p>{view === 'ready' ? 'Đã cho phép sử dụng MyUSD (mẫu).' : 'Chưa cấp quyền sử dụng MyUSD (mẫu).'}</p></> : <><p>Kết nối và xác minh chủ ví để tiếp tục.</p><Button onClick={login}>Đăng nhập bằng ví</Button></>}</Card></div><Card className="stack"><h2>Thông tin thanh toán</h2>{summary}<Button disabled={paid || unresolved} onClick={() => !authenticated ? login() : setRequest(view === 'ready' ? 'pay' : 'approve')}>{paid ? 'Hóa đơn đã thanh toán' : unresolved ? 'Đang chờ xác minh' : !authenticated ? 'Đăng nhập bằng ví' : view === 'ready' ? `Thanh toán ${invoice.actualPaid} MyUSD` : 'Cho phép sử dụng MyUSD'}</Button><p className="muted">Kiểm tra số tiền và Gateway trước khi xác nhận.</p></Card></div></>
  else if (design) content = <PaymentStatePage design={design} invoice={invoice} go={go} onAction={() => design.complete ? privateAction('documents') : setNotice('Đã đọc lại dữ liệu mock; chưa có dữ liệu blockchain mới. Không gửi giao dịch.')}>
    {design.complete && <Progress step={3} complete guidance={view === 'withdrawn' ? 'Thanh toán đã hoàn tất. Merchant đã rút tiền.' : 'Hóa đơn đã thanh toán. Đăng nhập ví có quyền để xem chứng từ.'} />}
  </PaymentStatePage>
  else if (documentDesign) content = <DocumentStatePage design={documentDesign} invoice={invoice} status={status} go={go} onAction={() => {
    if (documentDesign.label === 'Auth') { setAuthenticated(false); login() }
    else setNotice('Đã kiểm tra lại trong bản mô phỏng; tài liệu chưa thay đổi. Không yêu cầu thanh toán lại.')
  }} />
  else if (resultCopy[view]) content = <><Heading title="Thanh toán hóa đơn" /><Progress step={['success', 'paid', 'withdrawn'].includes(view) ? 3 : 2} /><Card className="stack result-card"><span className="status">{view}</span><h2>{resultCopy[view][0]}</h2><p>{resultCopy[view][1]}</p>{info}<KeyValue label="Transaction hash" value={null} /><Button variant="subtle" onClick={() => go('transaction')}>Thông tin giao dịch</Button><div className="actions">{view === 'pending' ? <><Button onClick={() => { setDemo(current => ({ ...current, status: current.status === 'Unpaid' ? 'Paid' : current.status, attempt: 'confirmed' })); go('success') }}>Xác minh thành công (mẫu)</Button><Button disabled>Thanh toán</Button></> : ['success', 'paid', 'withdrawn'].includes(view) ? <Button onClick={() => privateAction('documents')}>Xem hóa đơn</Button> : <Button onClick={() => go('checkout')}>Đọc lại hóa đơn</Button>}<Button variant="neutral" onClick={() => go('home')}>Về trang chủ</Button></div></Card></>
  else if (['history', 'history-empty'].includes(view)) content = <><Heading title="Hóa đơn đã thanh toán" subtitle={authenticated ? mock.context.customer : 'Đăng nhập ví để xem hóa đơn'}><div className="actions"><Button variant="neutral" onClick={() => privateAction('nft')}>Loyalty NFT</Button><Button variant="neutral" onClick={() => privateAction('account')}>Tài khoản của tôi</Button></div></Heading>{!authenticated ? <Card className="empty-state"><h2>Xác thực ví để tiếp tục</h2><Button onClick={login}>Đăng nhập bằng ví</Button></Card> : paid && view !== 'history-empty' ? <Card className="history-row"><Product items={items} /><strong>{invoice.actualPaid} MyUSD</strong><Status value={status} /><Button onClick={() => go('documents')}>Xem hóa đơn</Button></Card> : <Card className="empty-state"><h2>Chưa có hóa đơn đã thanh toán</h2><Button onClick={() => go('catalog')}>Khám phá tài khoản</Button></Card>}</>
  else if (['documents', 'receipt', 'invoice'].includes(view)) content = !authenticated ? <Card className="empty-state"><h2>Đăng nhập để xem chứng từ</h2><Button onClick={login}>Đăng nhập bằng ví</Button></Card> : !paid ? <Card className="empty-state"><h2>Chưa có thanh toán được xác minh</h2><Button onClick={() => go('checkout')}>Về hóa đơn</Button></Card> : <><Heading title={view === 'receipt' ? 'Biên nhận thanh toán' : view === 'invoice' ? 'Hóa đơn chi tiết · JSON' : 'Chi tiết hóa đơn'} /><div className="customer-columns"><Card className="stack">{view === 'receipt' && <><h2>GAMEVAULT PAYMENT RECEIPT</h2><p>BẢN XEM TRƯỚC MINH HỌA</p></>}<Product items={items} />{info}<KeyValue label="Người thanh toán" value={mock.context.customer} /><KeyValue label="Thời gian / hash" value={null} />{view === 'invoice' ? <p>Bản mẫu chưa có JSON thực để hiển thị.</p> : <><h2>Chứng từ</h2><div className="document-row"><span>Hóa đơn chi tiết · JSON</span><Button variant="neutral" onClick={() => go('invoice')}>Xem hóa đơn</Button></div><div className="document-row"><span>Biên nhận · bản xem trước HTML</span><Button variant="neutral" onClick={() => go('receipt')}>Xem biên nhận</Button></div><Button disabled title="Chưa có PDF thật">Tải PDF</Button><p>Hóa đơn mẫu này không phát sinh NFT thưởng.</p><Button variant="subtle" onClick={() => go('nft')}>Xem NFT của tôi</Button></>}</Card><Card className="stack"><h2>Số tiền đã thanh toán</h2><p className="muted">Giữ số tiền tại thời điểm thanh toán.</p>{summary}<Button variant="neutral" onClick={() => go('history')}>Về danh sách</Button></Card></div></>
  else if (view === 'account') content = <><Heading title="Tài khoản của tôi" /><Card className="stack"><h2>{authenticated ? 'Ví đã xác thực (mẫu)' : 'Chưa xác thực ví'}</h2>{authenticated ? <><KeyValue label="Ví" value={mock.context.customer} /><KeyValue label="Loyalty NFT" value="0 NFT" /><div className="actions"><Button onClick={() => { setAuthenticated(false); go('changed') }}>Đổi ví</Button><Button variant="neutral" onClick={() => { setAuthenticated(false); go('home') }}>Đăng xuất</Button></div></> : <Button onClick={login}>Đăng nhập bằng ví</Button>}</Card></>
  else if (view === 'nft') content = <><Heading title="Loyalty NFT" /><Card className="empty-state"><h2>{authenticated ? 'Ví chưa có Loyalty NFT' : 'Đăng nhập để xem NFT'}</h2><p>Vẫn có thể thanh toán theo giá thông thường.</p><Button onClick={() => authenticated ? go('catalog') : login()}>{authenticated ? 'Khám phá tài khoản' : 'Đăng nhập bằng ví'}</Button></Card></>
  else if (view === 'merchant' || view === 'transaction') content = <><Heading title={view === 'merchant' ? 'Thông tin Merchant' : 'Thông tin giao dịch'} /><Card className="stack">{view === 'merchant' ? <><h2>GameVault Demo</h2><p>Thông tin công khai</p><KeyValue label="Ví Merchant mẫu" value={mock.context.merchant} /><p className="muted">Hồ sơ riêng tư chỉ dành cho Merchant sở hữu.</p></> : <><KeyValue label="Hóa đơn" value={invoice.displayId} /><KeyValue label="Mạng / Gateway" value="Sepolia · Gateway 01" /><KeyValue label="Transaction hash" value={null} /><p>Transaction hash và liên kết explorer hiển thị khi có dữ liệu giao dịch thực.</p></>}<Button variant="neutral" onClick={() => go('checkout')}>Về hóa đơn</Button></Card></>
  else content = <><Heading title={{ expired: 'Phiên xác thực đã hết hạn', changed: 'Ví đã thay đổi', preparing: 'Chứng từ đang được chuẩn bị', unavailable: 'Chứng từ chưa sẵn sàng', forbidden: 'Không có quyền truy cập', missing: 'Không tìm thấy nội dung' }[view]} /><Card className="empty-state"><p>Không thay đổi trạng thái thanh toán khi chưa có kết quả xác minh.</p><Button onClick={() => ['expired', 'changed'].includes(view) ? (setAuthenticated(false), login()) : go('home')}>{['expired', 'changed'].includes(view) ? 'Xác thực lại ví' : 'Về trang chủ'}</Button></Card></>
  return <div className="customer-app"><a className="skip-link" href="#customer-main" onClick={e => { e.preventDefault(); main.current?.focus() }}>Bỏ qua điều hướng</a><header className="customer-header"><a className="customer-brand" href="#/customer/home">GameVault</a><span className="demo-badge">BẢN MÔ PHỎNG</span><nav aria-label="Điều hướng Customer"><Button variant="subtle" onClick={() => go('home')}>Trang chủ</Button><Button variant="subtle" onClick={() => go('history')}>Hóa đơn đã thanh toán</Button></nav><Button onClick={() => authenticated ? go('account') : login()}>{authenticated ? 'Ví mẫu 0x…C001' : 'Đăng nhập bằng ví'}</Button></header><main id="customer-main" ref={main} tabIndex="-1" className={`customer-main ${view === 'home' ? 'customer-main--home' : ''}`} data-customer-view={view}>{view !== 'home' && !designState && <div className="customer-breadcrumb"><a href="#/customer/home">Trang chủ</a><span>/</span><span>{['checkout', 'approve', 'ready'].includes(view) ? 'Thanh toán' : 'Tài khoản game'}</span></div>}{notice && <p role="status" className="notice">{notice}</p>}{content}</main><footer className="customer-footer"><span>GameVault · Blockchain Payment Gateway</span><div className="actions"><span>Dự án học tập · Tài khoản giả lập</span><a href="#/merchant/invoices?view=M01">Merchant (mẫu)</a><details className="scenario-picker"><summary>Kịch bản mẫu</summary><label>Màn hình<select aria-label="Kịch bản Customer" value={view} onChange={e => go(e.target.value)}>{customerViews.map(item => <option key={item}>{item}</option>)}</select></label><p>Không gọi API, không gửi giao dịch. Dữ liệu mất khi tải lại trang.</p></details></div></footer>
    {authStep && <WalletDialog stage={authStep} amount={invoice.actualPaid} onClose={() => setAuthStep(null)} onReject={() => { setAuthStep(null); setNotice('Đã từ chối đăng nhập. Chưa xác thực ví.') }} onContinue={() => {
      if (authStep === 'connect') setAuthStep('sign')
      else if (authStep === 'sign') setAuthStep('confirm')
      else {
        setAuthenticated(true)
        setAuthStep(null)
        if (['checkout', 'approve', 'ready'].includes(view)) go('approve')
        else if (view === 'expired') go('history')
      }
    }} />}
    {request && <WalletDialog stage={request} amount={invoice.actualPaid} onClose={() => setRequest(null)} onContinue={() => {
      const next = request === 'approve' ? 'ready' : 'pending'
      if (request === 'pay' && !paid && !unresolved) setDemo(current => ({ ...current, attempt: 'pending' }))
      setRequest(null)
      go(next)
    }} />}

  </div>
}
