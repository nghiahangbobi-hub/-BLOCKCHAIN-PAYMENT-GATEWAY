// Existing operational API wire; authentication is verified by the backend.
export function operationsClient({ fetchImpl = globalThis.fetch, base = '/api/operations' } = {}) {
  return async (path, body, method = 'POST') => {
    let response
    try {
      response = await fetchImpl(`${base}/${path}`, { method: body === undefined ? 'GET' : method,
        headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
        credentials: 'same-origin', redirect: 'error', cache: 'no-store',
        ...(body === undefined ? {} : { body: JSON.stringify(body) }) })
    } catch { throw Object.assign(Error('Không kết nối được dịch vụ. Hãy kiểm tra lại; không gửi lại giao dịch.'), { code: 'api_unavailable' }) }
    if (!response.ok) {
      let code = response.status === 401 ? 'auth_required' : 'api_error'
      if (response.status === 403) {
        try {
          const data = await response.json()
          if (data?.detail === 'Origin is not allowed') code = 'origin_not_allowed'
        } catch { /* Never display arbitrary backend error text. */ }
      }
      throw Object.assign(Error(response.status === 401 ? 'Cần phiên SIWE hợp lệ.'
      : response.status === 409 ? 'Đã có yêu cầu hoặc dữ liệu xung đột. Kiểm tra kết quả trước khi thử lại.'
        : 'Dịch vụ chưa sẵn sàng hoặc từ chối yêu cầu.'), { status: response.status, code })
    }
    return response.json()
  }
}
