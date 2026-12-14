import test from 'node:test'
import assert from 'node:assert/strict'
import { localUiOrigin } from '../build/localUiOrigin.js'

function server(host = '127.0.0.1', port = 5173) {
  let middleware
  localUiOrigin().configureServer({ config: { server: { host, port } },
    middlewares: { use: action => { middleware = action } } })
  return middleware
}

test('local HTML navigation redirects to the canonical SIWE origin while preserving path/query', () => {
  for (const port of [5173, 5175]) {
    let status, headers, ended = false
    server('127.0.0.1', port)({ method: 'GET', url: '/?demo=1', headers: { host: `localhost:${port}`, accept: 'text/html' } },
      { writeHead: (value, fields) => { status = value; headers = fields }, end: () => { ended = true } }, () => assert.fail('Must redirect'))
    assert.equal(status, 307)
    assert.equal(headers.Location, `http://127.0.0.1:${port}/?demo=1`)
    assert.equal(headers['Cache-Control'], 'no-store')
    assert.equal(ended, true)
  }
})

test('the origin helper never rewrites or redirects auth/API requests, foreign hosts or static files', () => {
  for (const [method, host, url, accept] of [
    ['POST', 'localhost:5173', '/api/auth/challenge', 'application/json'],
    ['GET', 'localhost:5173', '/api/operations/session', 'text/html'],
    ['GET', '127.0.0.1:5173', '/', 'text/html'],
    ['GET', 'attacker.example:5173', '/', 'text/html'],
    ['GET', 'localhost:5173', '/src/main.jsx', '*/*'],
  ]) {
    const headers = { host, accept, origin: 'http://localhost:5173' }
    let next = false
    server()({ method, url, headers }, { writeHead: () => assert.fail('Must not redirect') }, () => { next = true })
    assert.equal(next, true)
    assert.equal(headers.origin, 'http://localhost:5173')
  }
  assert.equal(server('0.0.0.0'), undefined)
})
