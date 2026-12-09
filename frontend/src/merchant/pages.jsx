import { merchantMock } from './mockData.js'
import { draftTotal, invoiceStatusFor } from './scenarios.js'
import { AmountSummary, Breadcrumb, Button, Card, Field, Heading, InvoiceIdentity, KeyValue, Modal, Notice, Product, Status } from './components.jsx'

const { invoice, context } = merchantMock

export function AccessPage({ state, go }) {
  const copy = {
    connect: ['Truy cập Merchant', 'Quản lý hóa đơn và khoản thanh toán của bạn.'],
    authenticate: ['Xác thực quyền sở hữu ví', 'Ví đã kết nối. Ký thông điệp đăng nhập để mở khu vực Merchant.'],
    network: ['Chuyển sang Sepolia', 'Ví hiện tại chưa ở mạng được hỗ trợ.'],
    expired: ['Phiên xác thực đã hết hạn', 'Xác thực lại ví để tiếp tục truy cập dữ liệu Merchant.'],
  }[state]
  return <div className="access-workspace"><Card className="access-card"><Heading title={copy[0]} subtitle={copy[1]} />
    {state === 'connect' && <><p>1. Kết nối MetaMask</p><p>2. Kiểm tra mạng Sepolia</p><p>3. Ký thông điệp xác thực ví</p><p className="muted">Xác thực ví không gửi token và không mất phí mạng.</p></>}
    {state === 'authenticate' && <><KeyValue label="Ví mẫu" value={context.merchant} /><KeyValue label="Mạng" value={context.network} /><p>Đây là chữ ký xác thực, không phải giao dịch tạo hóa đơn.</p></>}
    {state === 'network' && <><p className="waiting">Mạng cần dùng: Ethereum Sepolia</p><p>Chuyển mạng trong MetaMask để tiếp tục xác thực.</p></>}
    {state === 'expired' && <p>Dữ liệu riêng tư tạm khóa đến khi xác thực lại.</p>}
    <div className="stack"><Button onClick={() => go(state === 'authenticate' ? 'M01' : 'A02')}>
      {{ connect: 'Kết nối MetaMask', authenticate: 'Xác thực ví', network: 'Chuyển mạng', expired: 'Xác thực lại ví' }[state]}</Button>
      {state !== 'connect' && <Button variant="neutral" onClick={() => go('A01')}>{state === 'expired' ? 'Đổi ví' : 'Quay lại'}</Button>}
    </div><p className="muted demo-note">Bản mẫu UI · Không kết nối hoặc ký bằng ví thật.</p>
  </Card></div>
}

export function InvoiceListPage({ state, go, invoiceView = invoice, invoiceStatus = 'Unpaid' }) {
  const invoice = invoiceView
  return <><Heading title="Hóa đơn" subtitle={state === 'loading' ? 'Đang đọc danh sách theo ví đã xác thực.' : state === 'error' ? 'Không thể tải danh sách hiện tại.' : 'Các hóa đơn được tạo qua ứng dụng.'}>
    {state === 'ready' && <Button onClick={() => go('M02')}>Tạo hóa đơn</Button>}
  </Heading>
    {state === 'ready' && <Card className="invoice-table"><table><thead><tr>{['Hóa đơn', 'Order ID', 'Gateway / mạng', 'Giá gốc', 'Trạng thái', ''].map((label, i) => <th key={i} scope="col">{label}</th>)}</tr></thead>
      <tbody><tr><td data-label="Hóa đơn"><strong>{invoice.displayId}</strong><small className="muted">ID gốc: {invoice.id}</small></td><td data-label="Order ID">{invoice.orderId}</td>
        <td data-label="Gateway / mạng" className="muted">{context.gateway}<br />{context.network}</td><td data-label="Giá gốc"><strong>{invoice.original} MyUSD</strong></td>
        <td data-label="Trạng thái"><Status value={invoiceStatus} compact /></td><td><Button variant="subtle" onClick={() => go('M03')}>Xem chi tiết</Button></td></tr></tbody></table></Card>}
    {state === 'empty' && <Card className="empty-state"><h2>Chưa có hóa đơn</h2><p>Chưa có hóa đơn được tạo qua ứng dụng cho ví này.</p><Button onClick={() => go('M02')}>Tạo hóa đơn</Button></Card>}
    {state === 'loading' && <><Notice title="Đang tải hóa đơn">Đang đọc thông tin hóa đơn…</Notice><Card className="stack" aria-busy="true"><p>Đang đọc thông tin hóa đơn…</p>{[0, 1, 2].map(n => <div key={n} className="skeleton" />)}</Card></>}
    {state === 'error' && <><Notice tone="error" title="Chưa đọc được dữ liệu">Hãy thử tải lại danh sách. Không suy diễn trạng thái hóa đơn từ lỗi kết nối.</Notice><div><Button variant="neutral" onClick={() => go('M01')}>Tải lại danh sách</Button></div></>}
    <p className="muted">Dữ liệu minh họa · Thời gian hiển thị UTC+7</p></>
}

function DraftSnapshot({ draft, context: currentContext = context }) {
  return <Card className="stack"><h2>Nội dung hóa đơn</h2><KeyValue label="Order ID" value={draft.orderId} />
    <KeyValue label="Gateway / mạng" value={`${currentContext.gateway} · ${currentContext.network}`} /><KeyValue label="Merchant" value={currentContext.merchant} />
    <Product items={draft.items} /><p className="amount-small">Tổng: {draftTotal(draft.items) ?? '—'} MyUSD</p><p className="muted">Bản dữ liệu đã kiểm tra cho yêu cầu này.</p></Card>
}

export function CreatePage({ state, draft, setDraft, snapshot, onReview, onComplete, go, live = false, busy = false, onSign, context: currentContext = context }) {
  const editing = state === 'draft'
  const data = editing ? draft : snapshot ?? draft
  const amount = draftTotal(data.items)
  const updateItem = (id, key, value) => setDraft(current => ({ ...current, items: current.items.map(item => item.id === id ? { ...item, [key]: value } : item) }))
  const notices = {
    signing: ['Đang chờ xác nhận trong MetaMask', 'Yêu cầu tạo hóa đơn đang chờ xác nhận.'],
    pending: ['Giao dịch tạo · Pending', 'Đang xác minh giao dịch đã gửi. Không gửi lại khi chưa rõ kết quả.'],
    unknown: ['Chưa xác định kết quả · Unknown', 'Chưa có đủ dữ liệu xác định kết quả. Chỉ kiểm tra lại, không tự gửi giao dịch.'],
    rejected: ['Yêu cầu ký đã bị từ chối', 'Chưa tạo invoice hoặc đường dẫn thanh toán. Bạn có thể về bản nháp.'],
  }
  return <><Breadcrumb go={go} /><Heading title={state === 'review' ? 'Kiểm tra hóa đơn' : 'Tạo hóa đơn'} subtitle={editing ? 'Chọn gateway và kiểm tra tổng tiền từ mặt hàng.' : state === 'review' ? 'Đối chiếu số tiền, ví Merchant, mạng và gateway.' : notices[state][1]} />
    {notices[state] && <Notice tone={state === 'rejected' ? 'error' : 'info'} title={notices[state][0]}>{notices[state][1]}</Notice>}
    <div className="two-columns">
      {editing ? <Card className="stack"><h2>Thông tin hóa đơn</h2><Field label="Gateway" value={`${currentContext.gateway} · ${currentContext.network}`} readOnly />
        <Field label="Order ID" value={draft.orderId} onChange={e => setDraft({ ...draft, orderId: e.target.value })} />
        {draft.items.map(item => <div className="item-editor" key={item.id}><Field label="Mặt hàng" value={item.name} onChange={e => updateItem(item.id, 'name', e.target.value)} />
          <p className="muted">Số lượng: 1 acc / dòng</p>
          <Field label="Đơn giá MyUSD" inputMode="decimal" value={item.unitPrice} onChange={e => updateItem(item.id, 'unitPrice', e.target.value)} />
          {draft.items.length > 1 && <Button variant="subtle" onClick={() => setDraft({ ...draft, items: draft.items.filter(row => row.id !== item.id) })}>Xóa dòng</Button>}
        </div>)}
        <KeyValue label="Thành tiền" value={`${amount ?? '—'} MyUSD`} />
        <div><Button variant="neutral" onClick={() => setDraft({ ...draft, items: [...draft.items, { ...draft.items[0], id: crypto.randomUUID() }] })}>Thêm mặt hàng</Button></div>
        <p className="muted">Chỉ chỉnh sửa trước khi gửi giao dịch.</p>
        {amount === null && <Notice tone="error" title="Kiểm tra số tiền">Nhập số thập phân hợp lệ; đơn giá tối đa hai chữ số, tổng phải dương và biểu diễn được tới hai chữ số. Không tự làm tròn dữ liệu nhập.</Notice>}
      </Card> : <DraftSnapshot draft={data} context={currentContext} />}
      <AmountSummary amount={amount ?? '—'}>
        {editing && <Button disabled={!amount || !draft.orderId.trim() || draft.items.some(item => !item.name.trim())} onClick={onReview}>Kiểm tra hóa đơn</Button>}
        {state === 'review' && <Button disabled={busy} onClick={live ? onSign : () => go('M02b')}>Ký tạo hóa đơn</Button>}
        {['signing', 'pending', 'unknown'].includes(state) && <Button disabled={busy} variant="neutral" onClick={live ? onComplete : () => state === 'pending' ? onComplete(data) : go(state === 'signing' ? 'M02c' : 'M02d')}>Kiểm tra trạng thái</Button>}
        {!editing && <p className="muted">Link và QR chỉ có sau khi tạo thành công và xác minh đúng invoice.</p>}
        {['review', 'rejected'].includes(state) && <Button variant="neutral" onClick={() => go('M02')}>{state === 'review' ? 'Quay lại chỉnh sửa' : 'Về bản nháp'}</Button>}
        {state === 'signing' && !live && <Button variant="subtle" onClick={() => go('M02f')}>Từ chối ký (mẫu)</Button>}
        {!editing && <p className="muted demo-note">{live ? 'R snapshot và attempt được lưu trước khi mở MetaMask. Chỉ dữ liệu đã xác minh mới tạo link Checkout.' : 'Kịch bản mock · Không mở MetaMask, không gửi giao dịch. Kiểm tra trạng thái chỉ chuyển dữ liệu minh họa.'}</p>}
      </AmountSummary>
    </div></>
}

export function DetailPage({ state, go, notify, download, onWithdraw, openTransaction, openDocument, invoiceView = invoice, items = [merchantMock.product] }) {
  const invoice = invoiceView
  const status = invoiceStatusFor({ page: 'detail', state })
  const receiptReady = status !== 'Unpaid' && state !== 'receipt-pending'
  return <><Breadcrumb go={go} /><Heading title="Chi tiết hóa đơn" subtitle="Một hóa đơn minh họa xuyên suốt luồng Merchant." /><InvoiceIdentity status={status} invoice={invoice} />
    <div className="two-columns"><Card className="stack detail-content"><h2>Nội dung hóa đơn</h2><Product items={items} /><KeyValue label="Số lượng / đơn giá" value={items.map(item => `${item.quantity} / ${item.unitPrice} MyUSD`).join('; ')} /><h2>Chứng từ</h2>
      <div className="document-row"><div><h3>Hóa đơn chi tiết · JSON</h3><p className="muted">{state === 'upload-error' ? 'Chưa upload được tài liệu' : 'Sẵn sàng'}</p></div><div className="actions">
        {state === 'upload-error' ? <Button variant="neutral" onClick={() => { notify('Đã thử upload lại trong kịch bản mẫu, không tạo invoice mới.'); go('M03a') }}>Thử upload lại</Button> : <><Button variant="neutral" onClick={() => openDocument('D02', status)}>Xem hóa đơn</Button><Button variant="neutral" onClick={() => download('invoice')}>Tải tài liệu</Button></>}
      </div></div>
      <div className="document-row"><div><h3>Biên nhận thanh toán · PDF</h3><p className="muted">{receiptReady ? 'Sẵn sàng' : status === 'Unpaid' ? 'Chưa có thanh toán' : 'Chưa sẵn sàng'}</p></div><div className="actions">
        {receiptReady ? <><Button variant="neutral" onClick={() => openDocument('D01', status)}>Xem biên nhận</Button><Button variant="neutral" disabled title="Chưa có PDF thật; xem bản minh họa trong ứng dụng.">Tải tài liệu</Button></> : <Button variant="neutral" onClick={() => notify('Mock: biên nhận chưa sẵn sàng. Trạng thái payment không đổi.')}>Kiểm tra lại</Button>}
      </div></div>
      {status !== 'Unpaid' && <><KeyValue label="Người thanh toán" value={context.customer} /><KeyValue label="Xác nhận" value="Dữ liệu minh họa · Chưa có block thực" /><p className="muted">Transaction hash</p><p>Chưa có hash thực trong bản mẫu</p></>}
      {status === 'Unpaid' && <p className="muted">Tạo hóa đơn: thành công trong kịch bản mẫu.</p>}
      <div><Button variant="subtle" onClick={() => openTransaction(status)}>Xem thông tin giao dịch</Button></div>
    </Card>
      <AmountSummary compact showNetworkFee={status === 'Unpaid'} amount={invoice.original} title={status === 'Unpaid' ? 'Giá gốc' : status === 'Paid' ? 'Số tiền đã nhận' : 'Số tiền đã rút'}>
        {status === 'Unpaid' ? <><Button onClick={async () => { try { await navigator.clipboard.writeText(invoice.paymentLink); notify('Đã sao chép liên kết minh họa, không dùng thanh toán.') } catch { notify('Không thể sao chép. Liên kết mẫu: ' + invoice.paymentLink) } }}>Sao chép liên kết</Button><p className="muted">Liên kết thanh toán của invoice này</p><img className="qr-demo" src={invoice.qr} width="128" height="128" alt="QR minh họa định danh, không dùng thanh toán" /><p className="muted">QR minh họa · không dùng thanh toán</p></> : <>
          <KeyValue label="Giá gốc" value={`${invoice.original} MyUSD`} /><KeyValue label="Giảm giá" value={`${invoice.discount} MyUSD`} /><KeyValue label="Thực thu" value={`${invoice.actualPaid} MyUSD`} />
          <p className="muted">Phí mạng thanh toán bằng ETH.</p>
          {status === 'Paid' && <Button onClick={onWithdraw}>Rút tiền</Button>}
          <KeyValue label="Ví nhận" value={context.merchant} /><KeyValue label="Phí dịch vụ" value="0%" />
          <p className="muted">{status === 'Withdrawn' ? 'Đã rút toàn bộ thực thu. Còn được rút: 0 MyUSD.' : state === 'receipt-pending' ? 'Biên nhận chưa sẵn sàng. Bạn vẫn có thể rút tiền hợp lệ.' : 'Rút toàn bộ tiền thực thu về ví Merchant.'}</p></>}
      </AmountSummary></div></>
}

export function WithdrawPage({ state, go, invoiceView = invoice }) {
  const invoice = invoiceView
  const success = state === 'success'
  return <><Breadcrumb go={go} /><Heading title="Rút tiền theo hóa đơn" subtitle={`${invoice.displayId} · ${context.network} · ${context.gateway}`} /><InvoiceIdentity status={success ? 'Withdrawn' : 'Paid'} invoice={invoice} />
    <Notice title={success ? 'Invoice · Withdrawn' : state === 'failed' ? 'Giao dịch rút · Failed' : 'Giao dịch rút · Pending'} tone={state === 'failed' ? 'error' : success ? 'success' : 'info'}>
      {success ? 'Kịch bản minh họa: toàn bộ số tiền thực thu đã về ví Merchant.' : state === 'failed' ? 'Giao dịch rút thất bại trong kịch bản mẫu. Invoice vẫn Paid; kiểm tra lại trước khi rút.' : 'Invoice vẫn Paid cho đến khi kết quả Withdrawn được xác minh.'}
    </Notice>
    <Card className="stack withdraw-result"><h2>{success ? 'Rút tiền thành công' : state === 'failed' ? 'Chưa rút được tiền' : 'Đang chờ xác nhận rút tiền'}</h2><p className="amount">{invoice.actualPaid} MyUSD</p>
      <KeyValue label="Ví nhận" value={context.merchant} /><KeyValue label="Phí dịch vụ" value="0%" /><KeyValue label="Còn được rút" value={`${success ? '0.00' : invoice.actualPaid} MyUSD`} /><p className="muted">Chưa có hash thực trong bản mẫu.</p>
      <div className="actions">{state === 'pending' && <><Button variant="neutral" onClick={() => go('M04b')}>Kiểm tra trạng thái</Button><Button disabled>Rút tiền</Button></>}
        {state !== 'pending' && <Button variant="neutral" onClick={() => go(success ? 'M03d' : 'M03a')}>{success ? 'Xem hóa đơn' : 'Về hóa đơn'}</Button>}</div>
      {state === 'pending' && <p className="muted">Tạm khóa gửi lại khi giao dịch đang Pending.</p>}
    </Card></>
}

export function WithdrawModal({ go, invoiceView = invoice }) {
  const invoice = invoiceView
  return <Modal title="Xác nhận rút tiền" onClose={() => go('M03a')}><p className="modal-intro">Rút toàn bộ số MyUSD thực thu của hóa đơn.</p>
    <KeyValue label="Hóa đơn" value={invoice.displayId} /><KeyValue label="ID gốc / gateway" value={`${invoice.id} / ${context.gateway}`} /><KeyValue label="Mạng" value={context.network} /><KeyValue label="Ví Merchant nhận" value={context.merchant} />
    <p className="amount">{invoice.actualPaid} MyUSD</p><KeyValue label="Phí dịch vụ" value="0%" /><p className="muted">Phí mạng bằng ETH được xác nhận trong MetaMask.</p><div className="actions"><Button variant="neutral" onClick={() => go('M03a')}>Quay lại</Button><Button onClick={() => go('M04a')}>Xác nhận rút tiền</Button></div></Modal>
}

export function ProfilePage({ state, go, profile, setProfile, download }) {
  const editable = state === 'draft'
  const title = { draft: 'Hồ sơ Merchant', review: 'Kiểm tra trước upload', uploading: 'Đang upload hồ sơ', ready: 'Hồ sơ đã upload' }[state]
  return <><Heading title="Hồ sơ Merchant" subtitle="Thông tin và tài liệu của ví Merchant." /><div className="two-columns"><Card className="stack"><h2>{title}</h2><p className="muted">Hồ sơ gắn với ví Merchant sở hữu.</p>
    <Field label="Ví Merchant" value={context.merchant} readOnly /><Field label="Thông tin nhận diện" value={profile.name} readOnly={!editable} onChange={e => setProfile({ ...profile, name: e.target.value })} />
    <label className="field">Chính sách hoàn tiền<textarea value={profile.policy} readOnly={!editable} onChange={e => setProfile({ ...profile, policy: e.target.value })} /></label>
    <div className="actions"><Button onClick={() => go({ draft: 'M05a', review: 'M05b', uploading: 'M05c', ready: 'D03' }[state])} disabled={!profile.name.trim()}>
      {{ draft: 'Kiểm tra hồ sơ', review: 'Upload hồ sơ', uploading: 'Kiểm tra trạng thái', ready: 'Xem hồ sơ' }[state]}</Button>
      {state === 'review' && <Button variant="neutral" onClick={() => go('M05')}>Quay lại chỉnh sửa</Button>}
    </div></Card><Card className="stack"><h2>Dữ liệu hồ sơ</h2><p className="muted">Thông tin của ví Merchant hiện tại.</p><KeyValue label="Merchant" value={context.merchant} />
      <p>{{ draft: 'Chưa upload', review: 'Dữ liệu chờ xác nhận', uploading: 'Đang xử lý', ready: 'Tài liệu có sẵn' }[state]}</p><p className="muted">Xem/tải khi có tài liệu và đủ quyền.</p><Button variant="neutral" disabled={state !== 'ready'} onClick={() => download('profile')}>Tải hồ sơ</Button>
      <p className="muted demo-note">Chỉ mô phỏng trạng thái; không upload IPFS hoặc xác thực thật.</p></Card></div></>
}

export function SecurityPage({ state, go, invoiceView = invoice }) {
  const invoice = invoiceView
  const forbidden = state === 'forbidden'
  return <>{!forbidden && <Breadcrumb go={go} />}<Heading title={forbidden ? 'Không có quyền truy cập' : 'Chưa tải được tài liệu'} subtitle={forbidden ? 'Ví hiện tại không có quyền với tài nguyên này.' : `${invoice.displayId} · Hóa đơn vẫn Đã thanh toán.`} />
    {!forbidden && <InvoiceIdentity status="Paid" invoice={invoice} />}<Notice tone="error" title={forbidden ? 'Truy cập bị từ chối' : 'Tài liệu tạm thời chưa khả dụng'}>{forbidden ? 'Dữ liệu riêng tư chỉ hiển thị khi ví có quyền với tài nguyên.' : 'Thử tải lại tài liệu. Lỗi truy xuất không thay đổi kết quả thanh toán.'}</Notice>
    <div className="actions">{!forbidden && <Button variant="neutral" onClick={() => go('D01')}>Thử tải lại</Button>}<Button variant="neutral" onClick={() => go(forbidden ? 'M01' : 'M03a')}>{forbidden ? 'Về danh sách hóa đơn' : 'Về chi tiết hóa đơn'}</Button></div></>
}

export function DocumentPage({ state, go, profile, download, transactionStatus = 'Paid', invoiceView = invoice, items = [merchantMock.product] }) {
  const invoice = invoiceView
  const title = { receipt: 'Biên nhận thanh toán', invoice: 'Hóa đơn chi tiết', profile: 'Hồ sơ Merchant', transaction: 'Thông tin giao dịch' }[state]
  return <><Heading title={title} subtitle={state === 'profile' ? 'Tài liệu thuộc ví Merchant hiện tại.' : `Dữ liệu minh họa của ${invoice.displayId}.`} /><div className="document-toolbar"><Button variant="neutral" onClick={() => go(state === 'profile' ? 'M05c' : transactionStatus === 'Unpaid' ? 'M03' : transactionStatus === 'Withdrawn' ? 'M03d' : 'M03a')}>Quay lại</Button>
    {state !== 'transaction' && <Button variant="neutral" disabled={state === 'receipt'} title={state === 'receipt' ? 'Chưa có PDF thật. Đây là bản xem trước bằng HTML.' : undefined} onClick={() => download(state)}>{state === 'receipt' ? 'Tải PDF (chưa nối)' : 'Tải tài liệu'}</Button>}</div>
    {state === 'receipt' && <div className="two-columns receipt-layout"><Card className="receipt-paper"><h2>GameVault Demo</h2><h1>Biên nhận thanh toán</h1><p className="muted">BẢN MINH HỌA</p>
      {[['Hóa đơn', invoice.displayId], ['Order ID', invoice.orderId], ['Merchant', context.merchant], ['Người thanh toán', context.customer], ['Mặt hàng', items.map(item => item.name).join(', ')], ['Giá gốc', `${invoice.original} MyUSD`], ['Giảm giá', `${invoice.discount} MyUSD`], ['Thực trả', `${invoice.actualPaid} MyUSD`], ['Mạng / gateway', `${context.network} · ${context.gateway}`]].map(([label, value]) => <KeyValue key={label} label={label} value={value} />)}
      <p className="muted">Chưa có transaction hash thực trong bản mẫu.</p></Card><Card className="stack"><h2>Thông tin tài liệu</h2><p>Biên nhận thuộc hóa đơn và ví đang xem.</p><p className="muted">Bản xem trước HTML · Chưa có PDF, CID hoặc kiểm quyền thực.</p></Card></div>}
    {state === 'invoice' && <Card className="stack"><Product items={items} />{[['Mã hóa đơn', invoice.displayId], ['Order ID', invoice.orderId], ['Mặt hàng', items.map(item => item.name).join(', ')], ['Số lượng', items.map(item => item.quantity).join(', ')], ['Đơn giá', items.map(item => `${item.unitPrice} MyUSD`).join(', ')], ['Tổng tiền', `${invoice.original} MyUSD`], ['Merchant', context.merchant]].map(([label, value]) => <KeyValue key={label} label={label} value={value} />)}<p className="muted">Chưa có tỷ giá quy đổi.</p></Card>}
    {state === 'profile' && <Card className="stack"><h2>Thông tin nhận diện</h2><h1>{profile.name}</h1><KeyValue label="Merchant" value={context.merchant} /><h2>Chính sách hoàn tiền</h2><p>{profile.policy}</p><p className="muted">Chỉ xem dữ liệu thuộc quyền của ví hiện tại · Mô phỏng UI.</p></Card>}
    {state === 'transaction' && <><InvoiceIdentity status={transactionStatus} invoice={invoice} /><Card className="stack">{[['Mạng / gateway', `${context.network} · ${context.gateway}`], ['Merchant', context.merchant], ['Người thanh toán', transactionStatus === 'Unpaid' ? 'Chưa có thanh toán' : context.customer], ['Giá gốc', `${invoice.original} MyUSD`], ['Thực trả', transactionStatus === 'Unpaid' ? 'Chưa có thanh toán' : `${invoice.actualPaid} MyUSD`]].map(([label, value]) => <KeyValue key={label} label={label} value={value} />)}<p>Chưa có transaction hash thực trong bản mẫu.</p><div><Button variant="neutral" disabled>Chưa có liên kết explorer</Button></div><p className="muted">Liên kết explorer khả dụng khi có hash thực.</p></Card></>}
  </>
}
