import { Button, Card, Heading, KeyValue } from '../../../shared/ui/index.jsx'
import { catalogLink, productLink } from '../model/catalog.js'
import { useCatalog } from '../model/useCatalog.js'
import CatalogImage from '../components/CatalogImage.jsx'
import ProductCard from '../components/ProductCard.jsx'

function InvoiceEntry() {
  return <Card className="stack"><h2>Bạn đã có hóa đơn?</h2><p>Mở liên kết người bán gửi để kiểm tra thông tin và thanh toán.</p><a className="button button--neutral" href="#/customer/checkout">Mở hóa đơn thanh toán</a></Card>
}
function MissingProduct() {
  return <><Heading title="Không tìm thấy tài khoản game" /><Card className="empty-state"><p>Sản phẩm hoặc tựa game trong liên kết không có trong danh mục hiện tại.</p><a className="button button--neutral" href="#/customer/home">Chọn lại tựa game</a></Card></>
}
export default function CatalogPage({ route }) {
  const { status, games, game, rows, product, total, limit, offset, retry } = useCatalog(route)
  if (status === 'loading') return <Card className="empty-state" aria-busy="true"><p role="status">Đang tải danh mục…</p></Card>
  if (status === 'error') return <Card className="empty-state"><h1>Chưa tải được danh mục</h1><p role="alert">Không thể kết nối danh mục sản phẩm. Vui lòng thử lại.</p><Button onClick={retry}>Thử tải lại</Button></Card>
  if (status === 'not-found') return <MissingProduct />
  if (route.page === 'home') return <>
    <div className="customer-home"><div className="home-intro"><p>TÀI KHOẢN GAME · THANH TOÁN MYUSD</p><h1>Chọn tựa game</h1><p className="muted">Khám phá tài khoản theo tựa game bạn yêu thích.</p></div>
      <div className="game-selection"><p>{games.length ? 'Chọn game để xem danh sách tài khoản' : 'Chưa có tựa game trong danh mục.'}</p><div className="game-cards">{games.map(item => <a className="game-card" key={item.id} href={catalogLink(item.id)} aria-label={`Xem tài khoản ${item.name}`}><CatalogImage src={item.artwork} alt="" /><strong>{item.name}</strong></a>)}</div></div>
    </div><InvoiceEntry />
  </>
  if (route.page === 'product') return <>
    <Heading title={product.name} subtitle={`${product.game} · ${product.code}`} />
    <a className="catalog-back" href={catalogLink(product.gameId)}>← Danh sách tài khoản {product.game}</a>
    <div className="customer-columns"><Card className="stack product-showcase"><CatalogImage src={product.artwork} alt={product.imageAlt || product.name} />{product.imageCaption && <p className="muted">{product.imageCaption}</p>}{product.isDemo && <p className="muted">Dữ liệu demo · Giá minh họa</p>}<h2>Thông tin tài khoản</h2><p>{product.description}</p>{Object.entries(product.details).map(([label, value]) => <KeyValue key={label} label={label} value={value} />)}</Card>
      <Card className="stack"><h2>Giá tài khoản</h2><p className="amount">{product.unitPrice} MyUSD</p><p>Người bán cung cấp liên kết hóa đơn riêng cho tài khoản bạn chọn. Kiểm tra mặt hàng và số tiền trên hóa đơn trước khi thanh toán.</p><a className="button button--primary" href="#/customer/checkout">Tôi đã có hóa đơn</a><a href={catalogLink(product.gameId)}>Tiếp tục xem tài khoản</a></Card>
    </div>
  </>
  return <>
    <Heading title={game ? `Tài khoản ${game.name}` : 'Danh sách tài khoản game'} subtitle="Chọn tài khoản để xem thông tin chi tiết." />
    <nav className="catalog-tabs" aria-label="Lọc theo tựa game"><a href={catalogLink()} aria-current={!game ? 'page' : undefined}>Tất cả</a>{games.map(item => <a key={item.id} href={catalogLink(item.id)} aria-current={item.id === game?.id ? 'page' : undefined}>{item.name}</a>)}</nav>
    <p className="muted" role="status">{total} tài khoản{total > limit ? ` · Trang ${Math.floor(offset / limit) + 1}` : ''}</p>
    {rows.length ? <div className="catalog-grid">{rows.map(item => <ProductCard key={productLink(item)} product={item} />)}</div>
      : <Card className="empty-state"><h2>{total ? 'Trang này chưa có sản phẩm' : `Chưa có tài khoản ${game?.name ?? ''}`}</h2><p>Danh mục hiện chưa có sản phẩm để hiển thị ở trang này.</p><a className="button button--neutral" href="#/customer/home">Xem tựa game khác</a></Card>}
    {(offset > 0 || offset + limit < total) && <nav className="catalog-tabs" aria-label="Phân trang sản phẩm">
      {offset > 0 && <a href={catalogLink(game?.id ?? '', Math.max(0, offset - limit))}>Trang trước</a>}
      {offset + limit < total && <a href={catalogLink(game?.id ?? '', offset + limit)}>Trang sau</a>}
    </nav>}
    <InvoiceEntry />
  </>
}
