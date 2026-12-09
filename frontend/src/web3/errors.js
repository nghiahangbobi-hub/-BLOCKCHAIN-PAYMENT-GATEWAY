// Internal adapter errors, not an HTTP/API error-code contract.
export class Web3ReadError extends Error {
  constructor(code) {
    super({
      invalid_deployment: 'Deployment configuration is missing or incompatible.',
      deployment_unavailable: 'The public deployment manifest could not be loaded.',
      read_cancelled: 'The read was cancelled.',
      invalid_money: 'Expected an exact MyUSD amount within uint256.',
      invalid_invoice_id: 'Expected a positive uint256 invoice ID string.',
      invalid_provider: 'A read-only ethers provider is required.',
      network_mismatch: 'Provider network does not match the deployment.',
      missing_contract: 'No contract code at a configured address.',
      dependency_mismatch: 'Gateway dependencies or MyUSD decimals do not match.',
      invoice_not_found: 'The configured contract reported InvoiceNotFound.',
      invalid_invoice: 'Invoice response is inconsistent with the contract interface.',
      read_reverted: 'The contract read reverted without recognized not-found evidence.',
      rpc_timeout: 'The blockchain read timed out.',
      rpc_unavailable: 'The blockchain read could not be completed.',
      snapshot_changed: 'The observed block changed during the read.',
    }[code] ?? 'The blockchain read could not be completed.')
    this.name = 'Web3ReadError'
    this.code = code
  }
}
