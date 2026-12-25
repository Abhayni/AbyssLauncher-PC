// Production Supabase Client for AbyssLauncher-PC (Electron/Vite/React)
// Uses ONLY client-safe VITE_SUPABASE_URL & VITE_SUPABASE_PUBLISHABLE_KEY.
// NEVER put SUPABASE_SECRET_KEY in client code!

import { createClient } from '@supabase/supabase-js'

const URL_STORAGE_KEY = 'abyss.supabase.url'
const KEY_STORAGE_KEY = 'abyss.supabase.publishableKey'

export function getSupabaseConfig() {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || ''
  const envKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || ''
  let storedUrl = ''
  let storedKey = ''
  try {
    storedUrl = localStorage.getItem(URL_STORAGE_KEY) || ''
    storedKey = localStorage.getItem(KEY_STORAGE_KEY) || ''
  } catch {}
  return {
    url: (storedUrl || envUrl).trim().replace(/\/+$/, ''),
    publishableKey: (storedKey || envKey).trim(),
  }
}

export function saveSupabaseConfig(url, publishableKey) {
  localStorage.setItem(URL_STORAGE_KEY, String(url || '').trim().replace(/\/+$/, ''))
  localStorage.setItem(KEY_STORAGE_KEY, String(publishableKey || '').trim())
  cached = null
}

export function isSupabaseConfigured() {
  const { url, publishableKey } = getSupabaseConfig()
  return Boolean(url && publishableKey && /^https?:\/\//i.test(url))
}

let cached = null

export function getSupabaseClient() {
  if (!isSupabaseConfigured()) return null
  if (!cached) {
    const { url, publishableKey } = getSupabaseConfig()
    cached = createClient(url, publishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
      realtime: { params: { eventsPerSecond: 10 } },
    })
  }
  return cached
}

export const abyssSupabase = {
  signUp: async (email, password, username) => {
    const sb = getSupabaseClient()
    if (!sb) throw new Error('Supabase not configured')
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { username, display_name: username } } })
    if (error) throw error
    return data
  },
  signIn: async (email, password) => {
    const sb = getSupabaseClient()
    if (!sb) throw new Error('Supabase not configured')
    const { data, error } = await sb.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  },
  signOut: async () => { await getSupabaseClient()?.auth.signOut() },
  getMyProfile: async () => {
    const sb = getSupabaseClient()
    if (!sb) return null
    const { data: u } = await sb.auth.getUser()
    if (!u.user) return null
    const { data, error } = await sb.from('profiles').select('*').eq('id', u.user.id).single()
    if (error) throw error
    return data
  },
  getCatalog: async () => {
    const sb = getSupabaseClient()
    if (!sb) throw new Error('Supabase not configured')
    const { data, error } = await sb.from('cosmetics_catalog').select('*')
    if (error) throw error
    return data
  },
  buyCosmetic: async (cosmeticId, idempotencyKey) => {
    const { data, error } = await getSupabaseClient().functions.invoke('abyss-cosmetics', { body: { action: 'buy', cosmeticId, idempotencyKey } })
    if (error) throw error
    return data
  },
  equipCosmetic: async (slot, cosmeticId) => {
    const { data, error } = await getSupabaseClient().functions.invoke('abyss-cosmetics', { body: { action: 'equip', slot, cosmeticId } })
    if (error) throw error
    return data
  },
  giftCosmetic: async (recipientId, cosmeticId, message = '') => {
    const { data, error } = await getSupabaseClient().functions.invoke('abyss-cosmetics', { body: { action: 'gift', recipientId, cosmeticId, message } })
    if (error) throw error
    return data
  },
  friendAction: async (action, payload = {}) => {
    const { data, error } = await getSupabaseClient().functions.invoke('abyss-friends', { body: { action, ...payload } })
    if (error) throw error
    return data
  },
  sendMessage: async (toId, body, emoji) => {
    const { data, error } = await getSupabaseClient().functions.invoke('abyss-messages', { body: { action: 'send', toId, body, emoji } })
    if (error) throw error
    return data
  },
  markMessagesRead: async (peerId) => {
    const { data, error } = await getSupabaseClient().functions.invoke('abyss-messages', { body: { action: 'read', peerId } })
    if (error) throw error
    return data
  },
  subscribeRealtime: (userId, onChange) => {
    const sb = getSupabaseClient()
    if (!sb) return () => {}
    const ch = sb
      .channel(`abyss-pc-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friend_requests' }, (p) => onChange('friend_requests', p))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friendships' }, (p) => onChange('friendships', p))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, (p) => onChange('messages', p))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, (p) => onChange('notifications', p))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'presence_state' }, (p) => onChange('presence_state', p))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'user_cosmetics' }, (p) => onChange('user_cosmetics', p))
      .subscribe()
    return () => { void sb.removeChannel(ch) }
  },
}
