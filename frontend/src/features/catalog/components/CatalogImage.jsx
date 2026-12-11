import { useState } from 'react'
export default function CatalogImage({ src, alt, ...props }) {
  const [failedSrc, setFailedSrc] = useState(null)
  return src && failedSrc !== src ? <img src={src} alt={alt} {...props} onError={() => setFailedSrc(src)} />
    : <div className="catalog-image-missing" role="img" aria-label={alt || 'Ảnh chưa sẵn sàng'}>Ảnh chưa sẵn sàng</div>
}
