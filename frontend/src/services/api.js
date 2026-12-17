
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081/api'

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('auth_token')

  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] ??= 'application/json'
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (response.status === 204) {
    return {}
  }

  const contentType = response.headers.get('content-type') || ''

  let data = {}

  if (contentType.includes('application/json')) {
    data = await response.json()
  } else {
    const text = await response.text()
    data = text ? { message: text } : {}
  }

  if (!response.ok) {
    throw new Error(
      data.message || 'Ocurrió un error en el servidor.'
    )
  }

  return data
}
