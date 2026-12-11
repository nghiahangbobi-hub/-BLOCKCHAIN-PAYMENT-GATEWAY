import { Fragment, Interface, ZeroAddress, getAddress } from 'ethers'
import { Web3ReadError } from './errors.js'

const invoiceFields = ['address', 'string', 'uint256', 'uint8', 'address', 'uint256', 'uint256']
const requiredFunctions = {
  PaymentGateway: {
    'getInvoice(uint256)': ['view', ['tuple']],
    'createInvoice(string,uint256)': ['nonpayable', ['uint256']],
    'quoteInvoice(uint256,address)': ['view', ['uint256', 'uint256', 'uint256', 'uint16']],
    'payInvoice(uint256,uint256)': ['nonpayable', []],
    'withdrawFunds(uint256)': ['nonpayable', []],
    'myUsd()': ['view', ['address']],
    'loyalty()': ['view', ['address']],
  },
  MyUSD: { 'decimals()': ['pure', ['uint8']] },
  MyUSDLoyaltyNFT: { 'MINTER_ROLE()': ['view', ['bytes32']], 'hasRole(bytes32,address)': ['view', ['bool']] },
}

// Shape consumed here is the manifest actually produced by deploy-payments.ts.
// No fetching, RPC URL, address defaults, deployment or secret handling occurs here.
export function validateDeployment(manifest) {
  try {
    if (!manifest || typeof manifest.version !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(manifest.version)
      || typeof manifest.network !== 'string' || !manifest.network.trim()
      || !Number.isSafeInteger(manifest.chainId)
      || !((manifest.environment === 'sepolia' && manifest.chainId === 11155111 && manifest.network === 'sepolia')
        || (manifest.environment === 'local-simulation' && manifest.chainId === 31337))) throw Error()
    const contracts = {}
    for (const [name, methods] of Object.entries(requiredFunctions)) {
      const entry = manifest.contracts?.[name]
      if (!entry || typeof entry.address !== 'string' || !Array.isArray(entry.abi) || !entry.abi.length) throw Error()
      const address = getAddress(entry.address)
      if (address === ZeroAddress) throw Error()
      // Fragment.from throws for malformed entries; Interface alone can skip them with a warning.
      const abi = entry.abi.map(fragment => JSON.parse(Fragment.from(fragment).format('json')))
      const iface = new Interface(abi)
      for (const [signature, [mutability, outputs]] of Object.entries(methods)) {
        const method = iface.getFunction(signature)
        if (!method || (method.stateMutability !== mutability
          && !(name === 'MyUSD' && method.stateMutability === 'view'))
          || method.outputs.map(output => output.type).join() !== outputs.join()) throw Error()
      }
      if (name === 'PaymentGateway') {
        const fields = iface.getFunction('getInvoice(uint256)').outputs[0].components
        if (fields.map(field => field.type).join() !== invoiceFields.join() || !iface.getError('InvoiceNotFound()')) throw Error()
      }
      contracts[name] = Object.freeze({ address, abi: Object.freeze(abi) })
    }
    if (new Set(Object.values(contracts).map(entry => entry.address.toLowerCase())).size !== 3) throw Error()
    return Object.freeze({ version: manifest.version, network: manifest.network, chainId: manifest.chainId,
      environment: manifest.environment, contracts: Object.freeze(contracts) })
  } catch {
    throw new Web3ReadError('invalid_deployment')
  }
}
