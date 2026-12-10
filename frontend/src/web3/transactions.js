import { Contract, getAddress } from 'ethers'
import { validateDeployment } from './deployment.js'
import { createInvoiceReader } from './invoiceAdapter.js'
import { myusdToRaw, UINT256_MAX } from './money.js'
import { quantityIsOne } from './invoicePolicy.js'
import { referenceVnd } from './invoicePolicy.js'

export function operationsClient({ fetchImpl = globalThis.fetch, base = '/api/operations' } = {}) {
  return async (path, body, method = 'POST') => {
    let response
    try {
      response = await fetchImpl(`${base}/${path}`, { method: body === undefined ? 'GET' : method,
        headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
        credentials: 'same-origin', redirect: 'error', cache: 'no-store',
        ...(body === undefined ? {} : { body: JSON.stringify(body) }) })
    } catch { throw Error('Không kết nối được backend. Giữ attempt để phục hồi; không gửi lại.') }
    if (!response.ok) throw Object.assign(Error(response.status === 401 ? 'Cần phiên SIWE hợp lệ.'
      : response.status === 409 ? 'Đã có attempt hoặc dữ liệu xung đột. Kiểm tra lại kết quả, không gửi lại.'
        : 'Backend chưa sẵn sàng hoặc từ chối yêu cầu. Không gửi giao dịch.'),{ status:response.status,code:response.status===401?'auth_required':'api_error' })
    return response.json()
  }
}

// All writes are explicit user actions. This module never imports private keys or signs on refresh.
export function createTransactions({ manifest, provider, api = operationsClient(), onReference = () => {},
  contractFactory = (address, abi, runner) => new Contract(address, abi, runner), uuid = () => crypto.randomUUID() }) {
  const deployment = validateDeployment(manifest)
  const gatewayAddress = deployment.contracts.PaymentGateway.address
  const reader = createInvoiceReader({ manifest, provider, contractFactory })

  async function actor(expectedWallet) {
    const accounts = await provider.send('eth_accounts', [])
    if (!accounts.length || getAddress(accounts[0]) !== getAddress(expectedWallet)
      || (await provider.getNetwork()).chainId !== BigInt(deployment.chainId)) throw Error('Ví hoặc mạng đã thay đổi. Kết nối lại.')
    const session = await api('session')
    if (getAddress(session.wallet) !== getAddress(expectedWallet) || session.chain_id !== deployment.chainId) {
      throw Error('Phiên SIWE không khớp ví/mạng hiện tại.')
    }
    return getAddress(expectedWallet)
  }

  async function refresh(reference, wallet) {
    await actor(wallet)
    if (getAddress(reference.wallet) !== getAddress(wallet) || reference.chainId !== deployment.chainId
      || getAddress(reference.gateway) !== gatewayAddress) throw Error('Tham chiếu thuộc ví/deployment khác.')
    // If saving a broadcast hash lost its response, attach it idempotently before reconciliation.
    if (reference.txHash) await api(`attempts/${reference.attemptId}/hash`, { tx_hash: reference.txHash }, 'PUT')
    return api(`attempts/${reference.attemptId}/reconcile`, {})
  }

  async function send({ operation, wallet, invoiceId, orderId, items, total, confirmedPaidRaw }) {
    const owner = await actor(wallet)
    const attemptId = uuid(), draftId = operation === 'create' ? uuid() : null
    let raw, prepared, method, args
    const readGateway = contractFactory(gatewayAddress, deployment.contracts.PaymentGateway.abi, provider)
    const readToken = contractFactory(deployment.contracts.MyUSD.address, deployment.contracts.MyUSD.abi, provider)
    if (operation === 'create') {
      if (typeof orderId !== 'string' || !orderId || !Array.isArray(items) || !items.length) throw Error('Draft không hợp lệ.')
      raw = myusdToRaw(total, { positive: true })
      const sum = items.reduce((value, item) => {
        if (!quantityIsOne(item.quantity) || typeof item.name !== 'string' || !item.name.trim()) throw Error('Mỗi dòng acc cần quantity = 1.')
        return value + myusdToRaw(item.unit_price, { positive: true })
      }, 0n)
      if (sum !== raw) throw Error('Tổng mặt hàng không khớp invoice.')
      // Check deployment identity/dependencies even though this invoice has no ID yet.
      for (const entry of Object.values(deployment.contracts)) {
        if (await provider.getCode(entry.address) === '0x') throw Error('Thiếu contract theo manifest.')
      }
      if (getAddress(await readGateway.myUsd()) !== deployment.contracts.MyUSD.address
        || getAddress(await readGateway.loyalty()) !== deployment.contracts.MyUSDLoyaltyNFT.address
        || await readToken.decimals() !== 2n) throw Error('Deployment dependency không khớp.')
      onReference({ attemptId, draftId, operation, wallet: owner, chainId: deployment.chainId,
        gateway: gatewayAddress, phase: 'preparing' })
      prepared = await api('prepare-create', { draft_id: draftId, attempt_id: attemptId, gateway_address: gatewayAddress,
        order_id: orderId, items, total_amount: total })
      const snapshot = prepared.snapshot
      if (snapshot?.draft_id !== draftId || snapshot.chain_id !== deployment.chainId
        || getAddress(snapshot.gateway_address) !== gatewayAddress || getAddress(snapshot.merchant_address) !== owner
        || snapshot.order_id !== orderId || myusdToRaw(snapshot.total_amount) !== raw
        || !Array.isArray(snapshot.items) || snapshot.items.length !== items.length
        || snapshot.items.some((item, i) => item.name !== items[i].name || !quantityIsOne(item.quantity)
          || myusdToRaw(item.unit_price) !== myusdToRaw(items[i].unit_price))) throw Error('Snapshot backend không khớp yêu cầu.')
      referenceVnd(snapshot.total_amount, snapshot.exchange_rate)
      method = 'createInvoice'; args = [orderId, raw]
    } else {
      if (!['approve', 'pay', 'withdraw'].includes(operation) || typeof invoiceId !== 'string'
        || !/^[1-9]\d*$/.test(invoiceId) || BigInt(invoiceId) > UINT256_MAX) throw Error('Thao tác/invoice không hợp lệ.')
      const invoice = await reader.readInvoice(invoiceId)
      if (operation === 'withdraw') {
        if (invoice.merchant !== owner || invoice.status !== 'Paid') throw Error('Chỉ Merchant owner được rút invoice Paid.')
        method = 'withdrawFunds'; args = [BigInt(invoiceId)]
      } else {
        if (invoice.status !== 'Unpaid') throw Error('Invoice không còn Unpaid.')
        const quote = await readGateway.quoteInvoice(BigInt(invoiceId), owner)
        raw = quote[2]
        if (typeof raw !== 'bigint' || raw <= 0n || raw > UINT256_MAX
          || typeof confirmedPaidRaw !== 'string' || raw.toString() !== confirmedPaidRaw) throw Error('Quote đã đổi. Đọc lại và xác nhận giá mới.')
        const [allowance, balance] = await Promise.all([readToken.allowance(owner, gatewayAddress), readToken.balanceOf(owner)])
        if (balance < raw) throw Object.assign(Error('Không đủ số dư MyUSD.'), { code: 'insufficient_myusd' })
        if (operation === 'approve' && allowance >= raw) return { status: 'allowance_sufficient' }
        if (operation === 'pay' && allowance < raw) throw Error('Cần approve trước, sau đó đọc lại quote/allowance.')
        method = operation === 'approve' ? 'approve' : 'payInvoice'
        args = operation === 'approve' ? [gatewayAddress, raw] : [BigInt(invoiceId), raw]
      }
      onReference({ attemptId, draftId, operation, wallet: owner, chainId: deployment.chainId,
        gateway: gatewayAddress, phase: 'preparing' })
      prepared = { attempt: await api('attempts', { attempt_id: attemptId, gateway_address: gatewayAddress,
        operation, invoice_id: invoiceId }) }
    }
    const attempt = prepared.attempt
    if (attempt?.attempt_id !== attemptId || attempt.status !== 'Pending' || attempt.tx_hash
      || attempt.operation !== operation || attempt.chain_id !== deployment.chainId
      || getAddress(attempt.gateway_address) !== gatewayAddress || getAddress(attempt.wallet_address) !== owner) {
      throw Error('Attempt không hợp lệ hoặc đã được gửi. Chỉ phục hồi, không ký lại.')
    }
    let reference = { attemptId, draftId, operation, wallet: owner, chainId: deployment.chainId, gateway: gatewayAddress }
    onReference(reference) // cache only refs; DB remains authoritative
    await actor(owner) // catch wallet/session changes while persistence was committing
    const signer = await provider.getSigner(owner)
    const target = operation === 'approve' ? deployment.contracts.MyUSD : deployment.contracts.PaymentGateway
    const contract = contractFactory(target.address, target.abi, signer)
    let transaction
    try { transaction = await contract[method](...args) } catch (error) {
      if (error.code === 4001 || error.code === 'ACTION_REJECTED') {
        onReference({ ...reference, phase: 'wallet_rejected' })
        await api(`attempts/${attemptId}/wallet-rejection`, {})
      }
      throw error
    }
    reference = { ...reference, txHash: transaction.hash }
    onReference(reference) // preserve hash even if backend response is lost
    await api(`attempts/${attemptId}/hash`, { tx_hash: transaction.hash }, 'PUT')
    return api(`attempts/${attemptId}/reconcile`, {})
  }
  return { send, refresh }
}
