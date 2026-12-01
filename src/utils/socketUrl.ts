/** HTTP requests and WebSocket connections can share a relative API origin. */
export function resolveSocketUrl(endpoint: string, apiBase = import.meta.env.VITE_API_URL || '/') {
  const base = new URL(apiBase, window.location.origin)
  const url = new URL(endpoint, base)
  if (url.protocol === 'https:') url.protocol = 'wss:'
  if (url.protocol === 'http:') url.protocol = 'ws:'
  return url
}
