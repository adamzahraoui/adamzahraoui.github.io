export function parseApiOrigin(value?: string) {
  if (!value?.trim()) return ''
  const origin = new URL(value.trim())
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)
  if (
    origin.username ||
    origin.password ||
    origin.pathname !== '/' ||
    origin.search ||
    origin.hash ||
    (origin.protocol !== 'https:' && !(origin.protocol === 'http:' && loopback))
  ) {
    throw new Error('VITE_API_BASE_URL must be an HTTPS origin or a loopback HTTP origin')
  }
  return origin.origin
}
