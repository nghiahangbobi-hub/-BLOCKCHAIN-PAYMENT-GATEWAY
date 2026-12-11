import { validateDeployment } from './deployment.js'
import { Web3ReadError } from './errors.js'

// The caller chooses a public manifest URL; there is no default deployment.
// Semantic validation does not certify an artifact's provenance or approval.
export async function loadDeployment({ url, fetchImpl = globalThis.fetch, signal }) {
  let target
  try {
    target = new URL(url)
    if (!['https:', 'http:'].includes(target.protocol) || target.username || target.password || target.search || target.hash
      || typeof fetchImpl !== 'function') throw Error()
  } catch { throw new Web3ReadError('invalid_deployment') }
  try {
    if (signal?.aborted) throw new Web3ReadError('read_cancelled')
    const response = await fetchImpl(target.href, { method: 'GET', headers: { Accept: 'application/json' },
      credentials: 'omit', redirect: 'error', cache: 'no-store', signal })
    if (!response.ok) throw new Web3ReadError('deployment_unavailable')
    const manifest = await response.json()
    if (signal?.aborted) throw new Web3ReadError('read_cancelled')
    return validateDeployment(manifest)
  } catch (error) {
    if (signal?.aborted) throw new Web3ReadError('read_cancelled')
    if (error instanceof Web3ReadError) throw error
    throw new Web3ReadError('deployment_unavailable')
  }
}
