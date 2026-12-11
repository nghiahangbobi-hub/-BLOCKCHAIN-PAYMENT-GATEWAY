import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { merchantMock, newDraft } from './mockData.js'
import { draftTotal, scenarioFromHash, scenarioHash, scenarios } from './scenarios.js'
import { Button, Heading, Notice } from './components.jsx'
import { AccessPage, CreatePage, DetailPage, DocumentPage, InvoiceListPage, ProfilePage, SecurityPage, WithdrawModal, WithdrawPage } from './pages.jsx'

const subscribe = callback => { window.addEventListener('hashchange', callback); return () => window.removeEventListener('hashchange', callback) }
const getHash = () => window.location.hash

export default function MerchantApp({ demo, setDemo }) {
  const hash = useSyncExternalStore(subscribe, getHash)
  const scenario = scenarioFromHash(hash)
  const [draft, setDraft] = useState(newDraft)
  const [snapshot, setSnapshot] = useState(null)
  const [createdDraft, setCreatedDraft] = useState(null)
  const [profile, setProfile] = useState(() => ({ ...merchantMock.profile }))
  const [message, setMessage] = useState(null)
  const mainRef = useRef(null)
  const go = id => {
    setMessage(null)
    if (id === 'M04b') setDemo(current => ({ ...current, status: 'Withdrawn' }))
    window.location.hash = scenarioHash(id)
  }
  useEffect(() => {
    mainRef.current?.focus()
    window.scrollTo(0, 0)
  }, [hash])
  const invoiceView = demo?.invoice ?? (createdDraft ? { ...merchantMock.invoice, orderId: createdDraft.orderId,
    original: draftTotal(createdDraft.items), actualPaid: draftTotal(createdDraft.items) } : merchantMock.invoice)
  const items = demo?.items ?? createdDraft?.items ?? [merchantMock.product]

  function download(kind) {
    const payload = kind === 'profile' ? { mock: true, merchant: merchantMock.context.merchant, ...profile }
      : { mock: true, invoiceId: invoiceView.id, orderId: invoiceView.orderId,
        merchant: merchantMock.context.merchant, items: items.map(({ name, quantity, unitPrice }) => ({ name, quantity, unitPrice })), amountMyusd: invoiceView.original }
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `gamevault-${kind}-MOCK.json`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage({ hash, text: 'Đã tải JSON minh họa local; không có CID hoặc xác minh blockchain.' })
  }

  const isAccess = scenario?.page === 'access'
  const profileActive = scenario?.page === 'profile' || scenario?.id === 'D03'
  const requestedTransactionStatus = new URLSearchParams(hash.split('?')[1]).get('invoiceStatus')
  const transactionStatus = ['Unpaid', 'Paid', 'Withdrawn'].includes(requestedTransactionStatus) ? requestedTransactionStatus : 'Paid'
  const shared = { go, notify: text => setMessage({ hash, text }), download, invoiceView, items,
    transactionStatus, openTransaction: status => {
      setMessage(null)
      window.location.hash = `${scenarioHash('D04')}&invoiceStatus=${status}`
    }, openDocument: (id, status) => {
      setMessage(null)
      window.location.hash = `${scenarioHash(id)}&invoiceStatus=${status}`
    } }
  let page
  if (!scenario) page = <><Heading title="Không tìm thấy màn hình" subtitle="Đường dẫn không thuộc kịch bản Merchant mẫu." /><Button onClick={() => go('M01')}>Về danh sách</Button></>
  else switch (scenario.page) {
    case 'access': page = <AccessPage state={scenario.state} go={go} />; break
    case 'invoices': page = <InvoiceListPage state={scenario.state} go={go} invoiceView={invoiceView} invoiceStatus={demo?.status} />; break
    case 'create': page = <CreatePage state={scenario.state} draft={draft} setDraft={setDraft} snapshot={snapshot} go={go} onReview={() => { setSnapshot(structuredClone(draft)); go('M02a') }} onComplete={data => { setCreatedDraft(structuredClone(data)); setDemo({ invoice: { ...merchantMock.invoice, orderId: data.orderId, original: draftTotal(data.items), actualPaid: draftTotal(data.items) }, items: structuredClone(data.items), status: 'Unpaid' }); go('M03') }} />; break
    case 'detail': page = <><DetailPage state={scenario.id === 'M03' && demo?.status !== 'Unpaid' ? demo.status.toLowerCase() : scenario.state} {...shared} onWithdraw={() => go('M04')} /><Button variant="neutral" onClick={() => { window.location.hash = '#/customer/checkout?demo=1' }}>Mở Checkout Customer (mẫu)</Button></>; break
    case 'withdraw': page = scenario.state === 'confirm' ? <><DetailPage state="paid" {...shared} onWithdraw={() => go('M04')} /><WithdrawModal go={go} invoiceView={invoiceView} /></> : <WithdrawPage state={scenario.state} go={go} invoiceView={invoiceView} />; break
    case 'profile': page = <ProfilePage state={scenario.state} profile={profile} setProfile={setProfile} {...shared} />; break
    case 'document': page = <DocumentPage state={scenario.state} profile={profile} {...shared} />; break
    case 'security': page = <SecurityPage state={scenario.state} go={go} />; break
  }

  return <div className="merchant-app">
    <a href="#main-content" className="skip-link" onClick={event => { event.preventDefault(); mainRef.current?.focus() }}>Bỏ qua điều hướng</a>
    <header className="merchant-header"><div className="brand"><span>GameVault</span><span>Merchant</span></div><div className="wallet-context"><span className="network">Sepolia</span><span>{isAccess && ['connect', 'network'].includes(scenario.state) ? 'Chưa kết nối ví' : merchantMock.context.merchant}</span><Button variant="subtle" onClick={() => go('A01')}>{isAccess ? 'Chưa xác thực · Mẫu' : 'Đã xác thực · Mẫu'}</Button></div></header>
    <div className={`merchant-workspace ${isAccess ? 'merchant-workspace--access' : ''}`}>
      {!isAccess && <aside className="merchant-sidebar"><nav aria-label="Điều hướng Merchant"><Button variant={!profileActive ? 'primary' : 'subtle'} aria-current={!profileActive ? 'page' : undefined} onClick={() => go('M01')}>Hóa đơn</Button><Button variant={profileActive ? 'primary' : 'subtle'} aria-current={profileActive ? 'page' : undefined} onClick={() => go('M05')}>Hồ sơ Merchant</Button></nav><p className="muted">Khu vực Merchant</p></aside>}
      <main id="main-content" ref={mainRef} tabIndex="-1" className={isAccess ? 'main-content main-content--access' : 'main-content'} data-figma-node={scenario?.node}>
        {message?.hash === hash && <Notice title={message.text}><Button variant="subtle" onClick={() => setMessage(null)}>Đóng thông báo</Button></Notice>}{page}
      </main>
    </div>
    <footer className="merchant-footer"><span>GameVault · Blockchain Payment Gateway</span><div className="footer-tools"><a href="#/merchant/live">Merchant Sepolia</a><a href="#/customer/live">Checkout Sepolia</a><a href="#/customer/home?demo=1">Customer (mẫu)</a><span>Dự án học tập · Tài khoản giả lập</span><details className="scenario-picker"><summary>Kịch bản mẫu</summary><label>Màn hình Figma<select aria-label="Kịch bản mẫu" value={scenario?.id ?? ''} onChange={event => go(event.target.value)}><option value="" disabled>Chọn màn hình</option>{scenarios.map(item => <option key={item.id} value={item.id}>{item.id} — {item.label}</option>)}</select></label><p>Chỉ dữ liệu mock · Không gửi giao dịch/API.<br />Refresh không tự chuyển trạng thái; dữ liệu nhập chưa lưu bền.</p></details></div></footer>
  </div>
}
