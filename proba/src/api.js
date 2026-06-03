const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export function getAuthToken() {
  return localStorage.getItem('token')
}

export function setAuthToken(token) {
  localStorage.setItem('token', token)
}

export function clearAuthData() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

export async function apiRequest(path, options = {}) {
  const token = getAuthToken()
  const headers = {
    ...(options.headers || {}),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body && !(options.body instanceof FormData)
      ? JSON.stringify(options.body)
      : options.body
  })

  const text = await response.text()
  const data = text ? JSON.parse(text) : null

  if (!response.ok) {
    throw new Error(data?.error || response.statusText || 'API request failed')
  }

  return data
}
