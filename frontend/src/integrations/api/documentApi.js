export function invoiceDocumentPath(invoice, kind = 'invoices') {
  return `${kind}/${encodeURIComponent(invoice.gateway_address)}/${encodeURIComponent(invoice.invoice_id)}`
}

async function requestDocument(path, wallet, signal, { pdf = false, method = 'GET', body } = {}) {
  const response = await fetch(`/api/documents/${path}`, {
    method,
    headers: {
      Accept: pdf ? 'application/pdf' : 'application/json',
      ...(wallet ? { 'X-BPG-Wallet': wallet } : {}),
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    credentials: wallet ? 'same-origin' : 'omit', cache: 'no-store', redirect: 'error', signal,
  })
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw Object.assign(new Error('Document request failed'), {
      status: response.status, code: error?.detail?.code,
    })
  }
  if (!pdf) return response.json()
  if (response.headers.get('Content-Type')?.split(';')[0] !== 'application/pdf') {
    throw new Error('Expected a PDF')
  }
  return response.blob()
}

export function getDocument(path, wallet, signal, options) {
  return requestDocument(path, wallet, signal, options)
}

export function putDocument(path, wallet, signal, body) {
  return requestDocument(path, wallet, signal, { method: 'PUT', body })
}

export async function getPublicMerchantProfile(merchant, signal) {
  const profile = await requestDocument(`merchant-profiles/${encodeURIComponent(merchant)}/public`, null, signal)
  if (profile?.merchant_address?.toLowerCase() !== merchant.toLowerCase()
      || typeof profile.store_name !== 'string' || !profile.store_name.trim()) {
    throw new Error('Invalid public Merchant Profile')
  }
  return profile.store_name
}
