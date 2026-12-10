import { getAddress } from 'ethers'

export async function documentRequest(path, body, signal) {
  const result = await fetch('/api/v1/' + path, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'same-origin', cache: 'no-store', signal,
    headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  if (!result.ok) {
    const body = await result.json().catch(() => null)
    throw Object.assign(new Error(body?.error?.message || 'Không đọc hoặc lưu được tài liệu.'), {
      status: result.status, code: body?.error?.code,
    })
  }
  if (result.status !== 204) return result.json()
}

export function invoiceDocumentPath(manifest, invoiceId) {
  return `documents/invoices/${manifest.chainId}/${manifest.contracts.PaymentGateway.address}/${encodeURIComponent(invoiceId)}`
}

export function receiptUrl(manifest, invoiceId) {
  return '/api/v1/' + invoiceDocumentPath(manifest, invoiceId) + '/receipt'
}

export async function signWalletSession(api, address) {
  const expected = getAddress(address)
  const verifyWallet = async () => {
    if (await api.wallet() !== expected) throw Object.assign(new Error('Ví đã thay đổi.'), { code: 'session_mismatch' })
  }
  await verifyWallet()
  const { message } = await documentRequest('auth/challenge', { wallet_address: expected })
  const signer = await api.provider.getSigner(expected)
  const signature = await signer.signMessage(message)
  await verifyWallet()
  await documentRequest('auth/verify', { message, signature })
  try {
    await api.session(expected)
  } catch (error) {
    await documentRequest('auth/logout', {}).catch(() => {})
    throw error
  }
}
