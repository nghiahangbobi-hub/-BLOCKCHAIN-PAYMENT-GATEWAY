import { myusdToRaw } from '../../../shared/lib/money.js'

// Accepted D03–D04, business-rules §9; mirrors MyUSDLoyaltyNFT.sol.
// The current discount remains contract-owned, never calculated from this UI table.
export const VIP_TIERS = [
  { name: 'Standard', bps: 0, minimum: 0n, range: '0 NFT' },
  { name: 'Silver', bps: 1000, minimum: 1n, range: '1–2 NFT' },
  { name: 'Gold', bps: 1500, minimum: 3n, range: '3–4 NFT' },
  { name: 'Diamond', bps: 2000, minimum: 5n, range: 'Từ 5 NFT' },
]

// Public artwork from the deployment manifest; never a source of wallet tier/discount.
export function tierArtworkSources(uri) {
  if (typeof uri !== 'string' || !/^ipfs:\/\/(?:bafy[a-z2-7]+|Qm[1-9A-HJ-NP-Za-km-z]+)(?:\/[^?#\\\s]*)?$/.test(uri)) return []
  const path = uri.slice(7)
  if (path.split('/').some(part => part === '.' || part === '..')) return []
  return ['https://gateway.pinata.cloud/ipfs/', 'https://ipfs.io/ipfs/'].map(gateway => gateway + path)
}

export function loyaltyProgress(count, bps) {
  if (typeof count !== 'string' || !/^\d+$/.test(count)) return null
  const owned = BigInt(count), index = VIP_TIERS.findIndex(tier => tier.bps === bps)
  if (index < 0 || owned < VIP_TIERS[index].minimum || (VIP_TIERS[index + 1] && owned >= VIP_TIERS[index + 1].minimum)) return null
  const next = VIP_TIERS[index + 1]
  return next ? { next: next.name, target: next.minimum.toString(), count, percent: Number(owned * 100n / next.minimum) }
    : { next: null, count, percent: 100 }
}

// Reward evidence is bound to this Gateway/invoice, not the wallet's current NFT count.
// Failure to read NFT evidence must never undo an independently verified payment.
export async function readInvoiceReward({ collection, gateway, invoice }) {
  if (!['Paid', 'Withdrawn'].includes(invoice?.status)) return null
  try {
    const paid = myusdToRaw(invoice.paidAmount)
    const [threshold, tokenId] = await Promise.all([
      collection.REWARD_THRESHOLD_RAW(), collection.rewardTokenId(gateway, BigInt(invoice.invoiceId)),
    ])
    if (threshold !== 10000n || typeof tokenId !== 'bigint' || tokenId < 0n) return { status: 'unavailable' }
    if (paid <= threshold) return { status: tokenId === 0n ? 'ineligible' : 'unavailable' }
    if (tokenId === 0n) return { status: 'unavailable' }
    const owner = await collection.ownerOf(tokenId)
    return owner.toLowerCase() === invoice.customer?.toLowerCase()
      ? { status: 'minted', tokenId: tokenId.toString() } : { status: 'unavailable' }
  } catch { return { status: 'unavailable' } }
}
