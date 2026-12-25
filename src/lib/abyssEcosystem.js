// Direct in-launcher Abyss Ecosystem client (REST + real-time WebSocket)
// Connects BOTH AbyssLauncher-PC & AbyssLauncher (Android) to the same AbyssBackend.

const DEFAULT_URL = 'http://127.0.0.1:8787'
const URL_KEY = 'abyss.eco.backendUrl'
const TOKEN_KEY = 'abyss.eco.token'

export function getEcoUrl() {
  try { return localStorage.getItem(URL_KEY) || DEFAULT_URL } catch { return DEFAULT_URL }
}
export function setEcoUrl(url) {
  try { localStorage.setItem(URL_KEY, String(url || DEFAULT_URL).trim().replace(/\/+$/, '')) } catch {}
}
export function getEcoToken() {
  try { return localStorage.getItem(TOKEN_KEY) } catch { return null }
}
export function setEcoToken(tok) {
  try {
    if (tok) localStorage.setItem(TOKEN_KEY, tok)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {}
}

async function req(path, method = 'GET', body = undefined, token = getEcoToken()) {
  const res = await fetch(`${getEcoUrl()}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`)
  return data
}

export const ecoApi = {
  register: (username, password, displayName) => req('/api/v1/auth/register', 'POST', { username, password, displayName }, null),
  login: (username, password) => req('/api/v1/auth/login', 'POST', { username, password }, null),
  logout: () => req('/api/v1/auth/logout', 'POST', {}),
  me: () => req('/api/v1/me'),
  updatePrivacy: (patch) => req('/api/v1/me/privacy', 'PUT', patch),
  setPresence: (status, serverIp, mcVersion) => req('/api/v1/presence', 'POST', { status, serverIp, mcVersion }),

  friends: () => req('/api/v1/friends'),
  requests: () => req('/api/v1/friends/requests'),
  searchUsers: (q) => req(`/api/v1/friends/search?q=${encodeURIComponent(q)}`),
  sendRequest: (ref) => req('/api/v1/friends/request', 'POST', { username: ref, abyssId: ref }),
  acceptRequest: (requestId) => req('/api/v1/friends/accept', 'POST', { requestId }),
  rejectRequest: (requestId) => req('/api/v1/friends/reject', 'POST', { requestId }),
  cancelRequest: (requestId) => req('/api/v1/friends/cancel', 'POST', { requestId }),
  removeFriend: (userId) => req('/api/v1/friends/remove', 'POST', { userId }),
  blockUser: (userId) => req('/api/v1/friends/block', 'POST', { userId }),
  unblockUser: (userId) => req(`/api/v1/friends/block/${encodeURIComponent(userId)}`, 'DELETE'),
  blocked: () => req('/api/v1/friends/blocked'),

  messages: (peerId) => req(`/api/v1/messages/${encodeURIComponent(peerId)}`),
  sendMessage: (peerId, body, emoji) => req(`/api/v1/messages/${encodeURIComponent(peerId)}`, 'POST', { body, emoji }),
  markRead: (peerId) => req(`/api/v1/messages/${encodeURIComponent(peerId)}/read`, 'POST', {}),
  notifications: () => req('/api/v1/notifications'),
  markNotificationsRead: () => req('/api/v1/notifications/read', 'POST', {}),

  catalog: () => req('/api/v1/cosmetics/catalog', 'GET', undefined, null),
  inventory: () => req('/api/v1/cosmetics/inventory'),
  buy: (cosmeticId) => req('/api/v1/cosmetics/buy', 'POST', { cosmeticId }),
  equip: (slot, cosmeticId) => req('/api/v1/cosmetics/equip', 'POST', { slot, cosmeticId }),
  favorite: (cosmeticId) => req('/api/v1/cosmetics/favorite', 'POST', { cosmeticId }),
  loadout: (payload) => req('/api/v1/cosmetics/loadouts', 'POST', payload),
  gift: (recipientUserId, cosmeticId, message = '') => req('/api/v1/cosmetics/gift', 'POST', { recipientUserId, cosmeticId, message }),
}

export function connectEcoSocket(token, onEvent, onStatus) {
  const wsUrl = getEcoUrl().replace(/^http/i, 'ws') + `/ws?token=${encodeURIComponent(token)}`
  let closed = false
  let ws = null
  let timer = null
  const open = () => {
    if (closed) return
    try {
      ws = new WebSocket(wsUrl)
      ws.onopen = () => onStatus?.(true)
      ws.onmessage = (ev) => {
        try { onEvent?.(JSON.parse(String(ev.data))) } catch {}
      }
      ws.onclose = () => {
        onStatus?.(false)
        if (!closed) timer = setTimeout(open, 3000)
      }
      ws.onerror = () => { try { ws?.close() } catch {} }
    } catch {
      onStatus?.(false)
    }
  }
  open()
  return () => {
    closed = true
    if (timer) clearTimeout(timer)
    try { ws?.close() } catch {}
  }
}
