import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import { localUiOrigin } from './build/localUiOrigin.js'

const root = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig(({ mode }) => {
  const local = mode === 'gamevault-local'
  const env = loadEnv(mode, root, 'GAMEVAULT_')
  if (local && (!env.GAMEVAULT_MANIFEST || !env.GAMEVAULT_API_ORIGIN)) {
    throw new Error('Configure GAMEVAULT_MANIFEST and GAMEVAULT_API_ORIGIN for Hardhat mode')
  }
  const manifest = local ? env.GAMEVAULT_MANIFEST : '../contracts/ignition/deployments/payments-11155111-sepolia-v1.manifest.json'
  const apiOrigin = local ? env.GAMEVAULT_API_ORIGIN : 'http://127.0.0.1:8000'
  return {
    plugins: [react(), localUiOrigin()],
    resolve: { alias: { '#gamevault-manifest': resolve(root, manifest) } },
    // Local same-origin cookie transport; production needs the equivalent reverse proxy.
    server: { host: '127.0.0.1', port: local ? 5175 : 5173, strictPort: true,
      proxy: { '/api': { target: apiOrigin, rewrite: path => path.replace(/^\/api/, '') } } },
  }
})
