import { Contract, getAddress, isHexString, toQuantity } from 'ethers'
import { myusdToRaw, UINT256_MAX, MYUSD_DECIMALS } from '../../shared/lib/money.js'

const fail = code => { throw Object.assign(Error(code), { code }) }

export function parseAllowance(value) {
  const raw = myusdToRaw(value.trim().replace(',', '.'), { positive: true })
  if (raw === UINT256_MAX) fail('invalid_money')
  return raw
}

// Store only a submitted reference, scoped to the wallet, chain and contracts.
// Restoring this reference never sends a transaction.
export function storedAllowance(deployment, storage, wallet) {
  const { MyUSD, PaymentGateway } = deployment.contracts
  const key = `gamevault:allowance:${deployment.chainId}:${MyUSD.address.toLowerCase()}:${PaymentGateway.address.toLowerCase()}:${wallet.toLowerCase()}`
  return {
    read() {
      try {
        const row = JSON.parse(storage?.getItem(key) ?? 'null')
        return isHexString(row?.txHash, 32) && parseAllowance(row.amount) > 0n ? row : null
      } catch { return null }
    },
    save(reference) { try { storage?.setItem(key, JSON.stringify(reference)) } catch { /* In-memory fallback. */ } },
    clear() { try { storage?.removeItem(key) } catch { /* In-memory fallback. */ } },
  }
}

export function createAllowanceClient({ manifest, provider, session, wallet,
  contract = (entry, runner) => new Contract(entry.address, entry.abi, runner) }) {
  const { MyUSD, PaymentGateway } = manifest.contracts
  const tokenAddress = getAddress(MyUSD.address), gatewayAddress = getAddress(PaymentGateway.address)
  const token = contract(MyUSD, provider)
  return {
    async set(address, amount, current) {
      const owner = getAddress(address), raw = parseAllowance(amount)
      await session(owner)
      if (!current()) return null
      const [pairedToken, decimals, existing] = await Promise.all([
        contract(PaymentGateway, provider).myUsd(), token.decimals(), token.allowance(owner, gatewayAddress),
      ])
      if (getAddress(pairedToken) !== tokenAddress || decimals !== BigInt(MYUSD_DECIMALS)) fail('invalid_deployment')
      if (await wallet() !== owner) fail('session_mismatch')
      if (!current() || existing === raw) return null
      const data = token.interface.encodeFunctionData('approve(address,uint256)', [gatewayAddress, raw])
      let txHash
      try {
        txHash = await provider.send('eth_sendTransaction', [{ from: owner, to: tokenAddress, data, chainId: toQuantity(manifest.chainId) }])
      } catch (error) {
        if (error.code === 'ACTION_REJECTED' || Number(error.code) === 4001 || Number(error.info?.error?.code) === 4001) {
          fail('ACTION_REJECTED')
        }
        throw error
      }
      if (!isHexString(txHash, 32)) fail('allowance_unverified')
      return { txHash, amount }
    },
    async check(address, reference) {
      const owner = getAddress(address)
      await session(owner)
      const receipt = await provider.getTransactionReceipt(reference.txHash)
      if (!receipt) return 'pending'
      if (await wallet() !== owner) fail('session_mismatch')
      if (receipt.hash.toLowerCase() !== reference.txHash.toLowerCase() || receipt.status == null) fail('allowance_unverified')
      if (receipt.status === 0) return 'failed'
      const expected = parseAllowance(reference.amount)
      if (!receipt.logs.some(log => {
        if (getAddress(log.address) !== tokenAddress) return false
        const event = token.interface.parseLog(log)
        return event?.name === 'Approval' && event.args[0] === owner && event.args[1] === gatewayAddress && event.args[2] === expected
      })) fail('allowance_unverified')
      return 'confirmed'
    },
  }
}
