// Local notifications. Upcoming alerts are handed to the phone, so they fire even when the app is closed.
import * as Notifications from 'expo-notifications'
import { useEffect } from 'react'
import { Alert, AppState, Platform } from 'react-native'
import { read, write } from './kv'
import { serverPush } from './push'
import { Data, formatTime, toDate } from './lib'

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
})
const DAY = 864e5
const CHANNEL = 'reminders'
let signature = ''
let recheck = () => {}
let queue: Promise<unknown> = Promise.resolve()
const inOrder = (fn: () => Promise<unknown>) => (queue = queue.then(fn).catch(e => console.warn('Notification failed', e)))

async function channel() {
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Reminders', importance: Notifications.AndroidImportance.HIGH })
}
export async function permission() {
  const p = await Notifications.getPermissionsAsync()
  return p.granted ? 'granted' : p.canAskAgain ? 'default' : 'denied'
}
export async function requestPermission() {
  await channel()
  await Notifications.requestPermissionsAsync()
  const result = await permission()
  if (result === 'granted') recheck() // schedule right away
  return result
}
export async function notify(title: string, body: string) {
  await channel()
  await Notifications.scheduleNotificationAsync({ content: { title, body }, trigger: Platform.OS === 'android' ? { channelId: CHANNEL } : null })
}

type Item = { key: string; at: number; title: string; body: string; due: boolean }
function alerts(data: Data): Item[] {
  return data.tasks.filter(t => !t.is_completed).flatMap(t => {
    const out: Item[] = []
    const remind = t.reminder_at ? new Date(t.reminder_at).getTime() : 0
    if (remind) out.push({ key: `reminded:${t.id}:${remind}`, at: remind, title: 'Reminder', body: t.title, due: false })
    if (t.due_date && t.due_time) {
      const at = toDate(t.due_date, t.due_time.slice(0, 5)).getTime()
      if (at !== remind) out.push({ key: `due:${t.id}:${at}`, at, title: `Due at ${formatTime(t.due_time)}`, body: t.title, due: true })
    }
    return out
  })
}

async function sync(data: Data) {
  const now = Date.now(), all = alerts(data)
  const fired = read<Record<string, 1>>('fired', {}), scheduled = read<Record<string, 1>>('scheduled', {})
  const granted = (await permission()) === 'granted'

  // the server delivers reminders when push is working, so nothing is scheduled on the phone
  if (granted) {
    await channel()
    if (await serverPush()) {
      await Notifications.cancelAllScheduledNotificationsAsync()
      all.filter(a => a.at <= now).forEach(a => { fired[a.key] = 1 })
      write('fired', fired)
      write('scheduled', {})
      signature = ''
      return
    }
  }

  // anything missed while the app was closed (and not already delivered by the phone) shows now
  for (const a of all.filter(a => a.at <= now && !fired[a.key])) {
    if (!scheduled[a.key]) {
      if (a.due && now - a.at >= DAY) continue
      if (granted) await notify(a.title, a.body)
      else if (!a.due) Alert.alert(a.title, a.body)
      else continue
    }
    fired[a.key] = 1
    write('fired', fired)
  }

  if (!granted) return
  // iOS keeps at most 64 pending notifications
  const next = all.filter(a => a.at > now).sort((a, b) => a.at - b.at).slice(0, 60)
  const sig = JSON.stringify(next)
  if (sig === signature) return
  await channel()
  // leave alerts whose time has just passed: the phone may still be about to deliver them
  const passed = new Set(all.filter(a => a.at <= now).map(a => a.key))
  for (const p of await Notifications.getAllScheduledNotificationsAsync()) {
    if (!passed.has(p.identifier)) await Notifications.cancelScheduledNotificationAsync(p.identifier)
  }
  for (const a of next) {
    await Notifications.scheduleNotificationAsync({
      identifier: a.key, content: { title: a.title, body: a.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: a.at, channelId: CHANNEL },
    })
  }
  write('scheduled', Object.fromEntries(next.map(a => [a.key, 1])))
  signature = sig
}

export function useReminders(data: Data, ready: boolean) {
  // phones need the user's consent, so ask once after the first sign-in
  useEffect(() => {
    if (read('asked', false)) return
    write('asked', true)
    permission().then(p => { if (p === 'default') return requestPermission() }).catch(e => console.warn('Notification permission', e))
  }, [])
  useEffect(() => {
    if (!ready) return
    const check = () => { inOrder(() => sync(data)) }
    recheck = check
    check()
    const timer = setInterval(check, 15000)
    const app = AppState.addEventListener('change', s => { if (s === 'active') check() })
    return () => { recheck = () => {}; clearInterval(timer); app.remove() }
  }, [data, ready])
}

export const clearReminders = () => inOrder(async () => {
  signature = ''
  write('scheduled', {})
  await Notifications.cancelAllScheduledNotificationsAsync()
})
