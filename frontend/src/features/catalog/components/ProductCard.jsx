import { Card } from '../../../shared/ui/index.jsx'
import { productLink } from '../model/catalog.js'
import CatalogImage from './CatalogImage.jsx'
export default function ProductCard({ product }) {
  return <Card className="catalog-product">
    <a href={productLink(product)} aria-label={`Xem chi tiết ${product.name}`}><CatalogImage src={product.artwork} alt={product.imageAlt || product.name} loading="lazy" /></a>
    <div className="stack"><span className="muted">{product.game} · {product.code}</span><h2><a href={productLink(product)}>{product.name}</a></h2>
      {product.isDemo && <span className="muted">Dữ liệu demo</span>}
      {product.imageCaption && <p className="muted">{product.imageCaption}</p>}
      <p className="amount-small">{product.unitPrice} MyUSD</p><a className="button button--neutral" href={productLink(product)}>Xem chi tiết</a>
    </div>
  </Card>
}
