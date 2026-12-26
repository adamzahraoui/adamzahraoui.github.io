import { useEffect, useState } from 'react'
import { parseApiOrigin } from './api-origin'

export const staticOnly = import.meta.env.VITE_STATIC_ONLY === '1'
const apiOrigin = staticOnly ? '' : parseApiOrigin(import.meta.env.VITE_API_BASE_URL)

export function apiFetch(
  path: '/status' | '/chat' | '/contact' | '/github',
  options: RequestInit = {},
  timeout = 6500,
) {
  if (staticOnly) return Promise.reject(new Error('No site API configured'))
  const deadline = AbortSignal.timeout(timeout)
  return fetch(apiOrigin + '/api' + path, {
    ...options,
    credentials: 'omit',
    signal: options.signal ? AbortSignal.any([options.signal, deadline]) : deadline,
  })
}

type Capabilities = { assistant: 'ai' | 'local'; contact: 'email' | 'mailto' }
export function useApiCapabilities() {
  const [status, setStatus] = useState<Capabilities | 'pending' | 'offline'>(
    staticOnly ? 'offline' : 'pending',
  )
  useEffect(() => {
    if (staticOnly) return
    const controller = new AbortController()
    apiFetch('/status', { signal: controller.signal }, 5000)
      .then(async (response) => {
        const result = await response.json()
        if (
          !response.ok ||
          !['ai', 'local'].includes(result.assistant) ||
          !['email', 'mailto'].includes(result.contact)
        )
          throw new Error('Invalid API status')
        if (!controller.signal.aborted) setStatus(result)
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('offline')
      })
    return () => controller.abort()
  }, [])
  return status
}
