import { Card, Heading } from '../../../shared/ui/index.jsx'
import sion from '../../../assets/customer/loading-tft.png'
import jason from '../../../assets/customer/loading-gta.png'
import './CatalogLoading.css'

const screens = {
  tft: { title: 'TFT', image: sion, alt: 'Sion tạo dáng', caption: 'Sion tạo dáng một chút, tài khoản sắp xuất hiện.' },
  gta6: { title: 'GTA 6', image: jason, alt: 'Jason tại Vice City', caption: 'Đang đưa bạn đến Vice City.' },
}

export default function CatalogLoading({ game }) {
  const screen = screens[game]
  if (!screen) return <Card className="empty-state" aria-busy="true"><p role="status">Đang tải danh mục…</p></Card>
  return <>
    <Heading title={`Tài khoản ${screen.title}`} />
    <div className="catalog-loading" role="status">
      <img src={screen.image} alt={screen.alt} width="400" height="400" />
      <h2>Đang tải tài khoản {screen.title}</h2>
      <p className="muted">{screen.caption}</p>
      <span aria-hidden="true"><i /><i /><i /></span>
    </div>
  </>
}
