// Live client for Abyss Accounts Portal (https://pxevwfkhrlesfsllsoqm.supabase.co/functions/v1/abyss-api)
// Authenticates with the player's Abyss ID (ABY-XXXX-XXXX) or Username + Launcher Password
// set in Website -> Settings -> Launcher Login ID & Password.

export const DEFAULT_PORTAL_URL = 'https://pxevwfkhrlesfsllsoqm.supabase.co/functions/v1/abyss-api'
const TOKEN_KEY = 'abyss.portalToken.v1'

export function getPortalToken() {
  try { return localStorage.getItem(TOKEN_KEY) || null } catch { return null }
}

export function setPortalToken(tok) {
  try {
    if (tok) localStorage.setItem(TOKEN_KEY, tok)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {}
}

async function portalReq(path, { method = 'GET', body, token = getPortalToken(), authRequired = true } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (authRequired) {
    if (!token) throw new Error('Please sign in with your Abyss ID & Password first.')
    headers.Authorization = `Bearer ${token}`
  }
  const res = await fetch(`${DEFAULT_PORTAL_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `Portal request failed (HTTP ${res.status})`)
    err.status = res.status
    throw err
  }
  return data
}

export const portalClient = {
  url: DEFAULT_PORTAL_URL,
  login: (identifier, password, client = 'Abyss Launcher PC v2.1') =>
    portalReq('/api/launcher/login', { method: 'POST', body: { identifier, password, client }, authRequired: false }),
  logout: () => portalReq('/api/launcher/logout', { method: 'POST', body: {} }),
  bootstrap: () => portalReq('/api/launcher/bootstrap'),
  setPresence: (status, extra = {}) => portalReq('/api/presence', { method: 'POST', body: { status, ...extra } }),
  buyCosmetic: (cosmeticId) => portalReq('/api/cosmetics/buy', { method: 'POST', body: { cosmeticId } }),
  equipCosmetic: (slot, cosmeticId) => portalReq('/api/cosmetics/equip', { method: 'POST', body: { slot, cosmeticId } }),
  toggleFavorite: (cosmeticId) => portalReq('/api/cosmetics/favorite', { method: 'POST', body: { cosmeticId } }),
  searchPlayers: (q) => portalReq(`/api/friends/search?q=${encodeURIComponent(q)}`),
  sendFriendRequest: (ref) => portalReq('/api/friends/request', { method: 'POST', body: { ref } }),
  respondFriendRequest: (requestId, action) => portalReq('/api/friends/respond', { method: 'POST', body: { requestId, action } }),
  removeFriend: (friendUid) => portalReq('/api/friends/remove', { method: 'POST', body: { friendUid } }),
  getMessages: (peerUid) => portalReq(`/api/launcher/messages?peerUid=${encodeURIComponent(peerUid)}`),
  sendMessage: (toUid, body) => portalReq('/api/messages/send', { method: 'POST', body: { toUid, body } }),
  markMessagesRead: (peerUid) => portalReq('/api/messages/read', { method: 'POST', body: { peerUid } }),
  markNotificationsRead: () => portalReq('/api/notifications/read', { method: 'POST', body: {} }),
}
