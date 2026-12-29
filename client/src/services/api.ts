import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'

interface TracedRequestConfig extends InternalAxiosRequestConfig {
  _requestId?: string
  _startedAt?: number
}

function generateRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config: TracedRequestConfig) => {
  const requestId = generateRequestId()
  config._requestId = requestId
  config._startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now()
  config.headers.set('X-Request-ID', requestId)
  config.headers.set('X-Correlation-ID', requestId)
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; requestId?: string }>) => {
    const config = error.config as TracedRequestConfig | undefined
    const startedAt = config?._startedAt
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now()
    const latencyMs = typeof startedAt === 'number' ? Math.round(now - startedAt) : undefined
    const serverRequestId =
      (error.response?.headers?.['x-request-id'] as string | undefined) ||
      error.response?.data?.requestId
    const requestId = serverRequestId || config?._requestId

    const isExpectedAuthProbe =
      error.response?.status === 401 &&
      typeof config?.url === 'string' &&
      config.url.includes('/api/auth/me')

    if (!isExpectedAuthProbe) {
      console.error('[api_error]', {
        requestId,
        method: config?.method?.toUpperCase(),
        url: config?.url,
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
        latencyMs,
      })
    }

    return Promise.reject(error)
  }
)

export default api