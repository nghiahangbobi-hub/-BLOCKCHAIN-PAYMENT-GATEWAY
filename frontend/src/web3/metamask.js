export function observeMetaMask(browser, onProvider) {
  let selected = false
  const select = provider => {
    if (selected || typeof provider?.request !== 'function') return
    selected = true
    onProvider(provider)
  }
  const onAnnouncement = ({ detail }) => {
    if (detail?.info?.rdns === 'io.metamask') select(detail.provider)
  }
  const onLegacyReady = () => {
    const injected = browser.ethereum
    if (Array.isArray(injected?.providers)) {
      select(injected.providers.find(provider => provider?.isMetaMask && typeof provider.request === 'function'))
    }
    if (injected?.isMetaMask) select(injected)
  }
  browser.addEventListener('eip6963:announceProvider', onAnnouncement)
  browser.addEventListener('ethereum#initialized', onLegacyReady)
  browser.dispatchEvent(new Event('eip6963:requestProvider'))
  onLegacyReady()
  return () => {
    browser.removeEventListener('eip6963:announceProvider', onAnnouncement)
    browser.removeEventListener('ethereum#initialized', onLegacyReady)
  }
}
