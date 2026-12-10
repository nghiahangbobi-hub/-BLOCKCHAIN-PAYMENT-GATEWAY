import { useState } from 'react'
import tftCover from '../assets/merchant/tft-royal-pengu.png'
import gtaCover from '../assets/customer/gta-cover.png'
import tftArtwork from '../assets/customer/loading-tft.png'
import GameVaultHeader from './GameVaultHeader.jsx'

const games = [
  { id: 'tft', name: 'TFT', cover: tftCover, artwork: tftArtwork },
  { id: 'gta-6', name: 'GTA 6', cover: gtaCover, artwork: gtaCover },
]

function GameCatalog({ game }) {
  const [imageState, setImageState] = useState('loading')
  return <>
    <nav aria-label="Đường dẫn" className="storefront-breadcrumb">
      <a href="/">Trang chủ</a><span aria-hidden="true">/</span><strong>{game.name}</strong>
    </nav>
    <h1>Tài khoản {game.name}</h1>
    <section className="storefront-feature" aria-live="polite">
      {imageState !== 'failed' && <img src={game.artwork} alt="" width="500" height="500"
        onLoad={() => setImageState('ready')} onError={() => setImageState('failed')} />}
      <h2>{imageState === 'loading' ? `Đang tải trang ${game.name}` : 'Chưa có tài khoản đang mở bán'}</h2>
      {imageState === 'loading'
        ? <span className="storefront-loading" aria-hidden="true"><i /><i /><i /></span>
        : <a className="button button--neutral" href="/">Quay lại cửa hàng</a>}
    </section>
  </>
}

export default function Storefront({ gameId }) {
  const game = games.find(entry => entry.id === gameId)
  return <div className="storefront">
    <a className="skip-link" href="#noi-dung-cua-hang">Bỏ qua điều hướng</a>
    <GameVaultHeader home={!game}>
      <a className="button button--primary" href="/#/customer/live">
        <span className="storefront-wallet-icon" aria-hidden="true" />Đăng nhập bằng ví
      </a>
    </GameVaultHeader>
    <main id="noi-dung-cua-hang" className={`storefront-main${game ? '' : ' storefront-main--home'}`}>
      {game ? <GameCatalog key={game.id} game={game} /> : <section className="storefront-home">
        <h1>Chọn tựa game</h1>
        <div className="storefront-games">
          {games.map(entry => <a key={entry.id} className="storefront-game" href={`/?game=${entry.id}`}>
            <img src={entry.cover} alt="" width="280" height="160" />
            <strong>{entry.name}</strong>
          </a>)}
        </div>
      </section>}
    </main>
    <footer className="storefront-footer">
      <span>GameVault · Blockchain Payment Gateway</span>
      <a href="/#/merchant/invoices">Merchant · Người bán</a>
    </footer>
  </div>
}
