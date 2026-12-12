import { useState } from 'react'
import { tierArtworkSources } from '../model/loyalty.js'

export default function TierArtwork({ name, uri }) {
  const sources = tierArtworkSources(uri)
  const [attempt, setAttempt] = useState(0)
  return <div className={`tier-artwork tier-artwork--${name.toLowerCase()}`}>
    {sources[attempt] ? <img src={sources[attempt]} alt={`Huy hiệu Loyalty NFT hạng ${name}`}
      width="160" height="160" loading="lazy" decoding="async" referrerPolicy="no-referrer"
      onError={() => setAttempt(current => current + 1)} />
      : <span className="tier-artwork-fallback">{name === 'Standard' ? 'Chưa có NFT' : `Ảnh ${name} chưa tải được`}</span>}
  </div>
}
