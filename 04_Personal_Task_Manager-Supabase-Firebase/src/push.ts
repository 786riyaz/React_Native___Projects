// Server push for installed builds (not available in Expo Go)
import Constants from 'expo-constants'
import * as Notifications from 'expo-notifications'
import { sb } from './lib'

let token = ''
let cache = { at: 0, ok: false }

async function register() {
  if (token || Constants.executionEnvironment === 'storeClient') return
  const projectId = Constants.expoConfig?.extra?.eas?.projectId
  const next = (await Notifications.getExpoPushTokenAsync({ projectId })).data
  const { error } = await sb.rpc('register_device', { p_token: next, p_kind: 'expo', p_data: null, p_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone })
  if (error) throw error
  token = next
}

/** True only if this phone is registered AND the server job ran in the last 5 minutes */
export async function serverPush() {
  if (Date.now() - cache.at < 60000) return cache.ok
  cache = { at: Date.now(), ok: false }
  try {
    await register()
    if (token) {
      const { data } = await sb.from('push_status').select('last_run').maybeSingle()
      cache.ok = !!data && Date.now() - Date.parse(data.last_run) < 300000
    }
  } catch (e) { console.warn('Push not available, using on-phone reminders', e) }
  return cache.ok
}

export async function signOut() {
  if (token) await sb.from('push_devices').delete().eq('token', token)
  token = ''
  cache = { at: 0, ok: false }
  await sb.auth.signOut()
}
