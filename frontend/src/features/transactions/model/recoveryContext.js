import { getAddress } from 'ethers'

export function invoiceLink(manifest, invoiceId) {
  if (!/^[1-9]\d*$/.test(invoiceId)) throw Error('Invalid invoice ID')
  const query = new URLSearchParams({ invoice: invoiceId, chain: String(manifest.chainId),
    gateway: manifest.contracts.PaymentGateway.address })
  return `#/customer/checkout?${query}`
}

export function matchesDeployment(manifest, hash) {
  const params = new URLSearchParams(hash.split('?')[1])
  try {
    return (!params.has('chain') || params.get('chain') === String(manifest.chainId))
      && (!params.has('gateway') || getAddress(params.get('gateway')) === getAddress(manifest.contracts.PaymentGateway.address))
  } catch { return false }
}

function referenceKey(manifest, wallet) {
  return `bpg-attempt:${manifest.chainId}:${manifest.contracts.PaymentGateway.address.toLowerCase()}:${getAddress(wallet).toLowerCase()}`
}
export function referenceCache(manifest, storage) {
  return {
    read(wallet) {
      try {
        const row = JSON.parse(storage.getItem(referenceKey(manifest, wallet)) || storage.getItem('bpg-live-attempt') || 'null')
        return row && getAddress(row.wallet) === getAddress(wallet) && row.chainId === manifest.chainId
          && getAddress(row.gateway) === getAddress(manifest.contracts.PaymentGateway.address) ? row : null
      } catch { return null }
    },
    save(row) { try { storage.setItem(referenceKey(manifest, row.wallet), JSON.stringify(row)) } catch { /* Keep ref in UI memory. */ } },
    clear(wallet) {
      try {
        storage.removeItem(referenceKey(manifest, wallet))
        const old = JSON.parse(storage.getItem('bpg-live-attempt') || 'null')
        if (old?.wallet?.toLowerCase() === wallet.toLowerCase()) storage.removeItem('bpg-live-attempt')
      } catch { /* DB remains authoritative. */ }
    },
  }
}
