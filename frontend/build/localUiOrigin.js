// Keep local navigation on the same origin as the documented SIWE config.
// Never rewrite Origin headers or redirect API/mutation requests.
export function localUiOrigin() {
  return {
    name: 'gamevault-local-ui-origin',
    configureServer(server) {
      if (server.config.server.host !== '127.0.0.1') return
      server.middlewares.use((request, response, next) => {
        const port = server.httpServer?.address()?.port ?? server.config.server.port
        if (!['GET', 'HEAD'].includes(request.method)
          || request.headers.host?.toLowerCase() !== `localhost:${port}`
          || !request.headers.accept?.includes('text/html')
          || !request.url?.startsWith('/') || request.url.startsWith('/api/')) return next()
        response.writeHead(307, { Location: `http://127.0.0.1:${port}${request.url}`, 'Cache-Control': 'no-store' })
        response.end()
      })
    },
  }
}
