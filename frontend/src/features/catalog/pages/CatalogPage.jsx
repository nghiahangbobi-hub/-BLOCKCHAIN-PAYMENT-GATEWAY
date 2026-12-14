import StatusPanel from '../../../shared/ui/StatusPanel.jsx'
import { Button, Card, Heading, KeyValue } from '../../../shared/ui/index.jsx'
import { catalogLink, productLink } from '../model/catalog.js'
import { useCatalog } from '../model/useCatalog.js'
import CatalogImage from '../components/CatalogImage.jsx'
import ProductCard from '../components/ProductCard.jsx'
import PurchaseAction from '../../marketplace/components/PurchaseAction.jsx'
import CatalogLoading from '../components/CatalogLoading.jsx'

function BackToGames() {
  return <a className="button button--neutral" href="#/customer/home">Chọn lại tựa game</a>
}
export default function CatalogPage({ route }) {
  const { status, loadingGame, games, game, rows, product, total, limit, offset, retry } = useCatalog(route)
  if (status === 'loading') return <CatalogLoading game={loadingGame} detail={route.page === 'product'} />
  if (status === 'error') return <><Heading title="Tài khoản game" />
    <StatusPanel label="Danh mục" title="Chưa tải được danh mục" actions={<><Button onClick={retry}>Thử tải lại</Button><BackToGames /></>}>
      Kiểm tra kết nối rồi thử tải lại danh sách tài khoản.
    </StatusPanel></>
  if (status === 'not-found') return <StatusPanel label="Danh mục" title="Không tìm thấy tài khoản game" actions={<BackToGames />}>
    Sản phẩm hoặc tựa game trong liên kết không có trong danh mục hiện tại.
  </StatusPanel>
  if (route.page === 'home' && !games.length) return <StatusPanel tone="empty" label="Danh mục" title="Chưa có tựa game"
    actions={<Button onClick={retry}>Tải lại</Button>}>Vui lòng quay lại sau để xem các tựa game mới.</StatusPanel>
  if (route.page === 'home') return <>
    <div className="customer-home"><div className="home-intro"><p>TÀI KHOẢN GAME · THANH TOÁN MYUSD</p><h1>Chọn tựa game</h1><p className="muted">Khám phá tài khoản theo tựa game bạn yêu thích.</p></div>
      <div className="game-selection"><p>Chọn game để xem danh sách tài khoản</p><div className="game-cards">{games.map(item => <a className="game-card" key={item.id} href={catalogLink(item.id)} aria-label={`Xem tài khoản ${item.name}`}><CatalogImage src={item.artwork} alt="" /><strong>{item.name}</strong></a>)}</div></div>
    </div>
  </>
  if (route.page === 'product') return <>
    <Heading title={product.name} subtitle={`${product.game} · ${product.code}`} />
    <a className="catalog-back" href={catalogLink(product.gameId)}>← Danh sách tài khoản {product.game}</a>
    <div className="customer-columns"><Card className="stack product-showcase"><CatalogImage src={product.artwork} alt={product.imageAlt || product.name} />{product.imageCaption && <p className="muted">{product.imageCaption}</p>}{product.isDemo && <p className="muted">Dữ liệu demo · Giá minh họa</p>}<h2>Thông tin tài khoản</h2><p>{product.description}</p>{Object.entries(product.details).map(([label, value]) => <KeyValue key={label} label={label} value={value} />)}</Card>
      <Card className="stack"><h2>Giá tài khoản</h2><p className="amount">{product.unitPrice} MyUSD</p><p>Gửi yêu cầu mua đến người bán. Chưa phát sinh thanh toán ở bước này.</p><PurchaseAction product={product} /><a href={catalogLink(product.gameId)}>Tiếp tục xem tài khoản</a></Card>
    </div>
  </>
  return <>
    <Heading title={game ? `Tài khoản ${game.name}` : 'Danh sách tài khoản game'} subtitle="Chọn tài khoản để xem thông tin chi tiết." />
    <a className="button button--neutral marketplace-back" href="#/customer/orders">Đơn hàng của tôi</a>
    <nav className="catalog-tabs" aria-label="Lọc theo tựa game"><a href={catalogLink()} aria-current={!game ? 'page' : undefined}>Tất cả</a>{games.map(item => <a key={item.id} href={catalogLink(item.id)} aria-current={item.id === game?.id ? 'page' : undefined}>{item.name}</a>)}</nav>
    <p className="muted" role="status">{total} tài khoản{total > limit ? ` · Trang ${Math.floor(offset / limit) + 1}` : ''}</p>
    {rows.length ? <div className="catalog-grid">{rows.map(item => <ProductCard key={productLink(item)} product={item} />)}</div>
      : <StatusPanel tone="empty" label="Danh mục" title={total ? 'Trang này chưa có sản phẩm' : `Chưa có tài khoản ${game?.name ?? ''}`}
          actions={<BackToGames />}>Danh mục hiện chưa có sản phẩm để hiển thị.</StatusPanel>}
    {(offset > 0 || offset + limit < total) && <nav className="catalog-tabs" aria-label="Phân trang sản phẩm">
      {offset > 0 && <a href={catalogLink(game?.id ?? '', Math.max(0, offset - limit))}>Trang trước</a>}
      {offset + limit < total && <a href={catalogLink(game?.id ?? '', offset + limit)}>Trang sau</a>}
    </nav>}
  </>
}
