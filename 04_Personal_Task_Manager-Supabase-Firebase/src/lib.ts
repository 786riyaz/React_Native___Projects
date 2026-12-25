import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'
import Constants from 'expo-constants'
import { AppState } from 'react-native'

const extra = (Constants.expoConfig?.extra ?? {}) as { supabaseUrl?: string; supabaseKey?: string }
export const configured = !!extra.supabaseUrl && !!extra.supabaseKey && !extra.supabaseUrl.includes('YOUR')

export const sb = createClient(configured ? extra.supabaseUrl! : 'http://missing.local', configured ? extra.supabaseKey! : 'missing', {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
})
AppState.addEventListener('change', s => { if (s === 'active') sb.auth.startAutoRefresh(); else sb.auth.stopAutoRefresh() })

export type List = { id: string; name: string; position: number; is_my_day?: boolean; deleted_at?: string | null; user_id?: string }
export type Group = List & { list_id: string }
export type Task = { id: string; list_id: string; group_id: string | null; title: string; is_important: boolean; is_completed: boolean; completed_at: string | null; due_date: string | null; my_day_date: string | null; repeat_rule: 'daily' | 'weekly' | 'monthly' | null; position: number; is_current: boolean; due_time: string | null; reminder_at: string | null; deleted_at?: string | null; progress_done?: number | null; progress_total?: number | null }
export type Sub = { id: string; task_id: string; title: string; is_completed: boolean; position: number }
export type Data = { lists: List[]; task_groups: Group[]; tasks: Task[]; subtasks: Sub[] }

export const pad = (n: number) => String(n).padStart(2, '0')
export const iso = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const shift = (days: number) => { const d = new Date(); d.setDate(d.getDate() + days); return iso(d) }
export const hhmm = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`
/** Local Date from "YYYY-MM-DD" and optional "HH:MM" */
export const toDate = (date: string, time = '00:00') => {
  const [y, m, d] = date.split('-').map(Number), [h, min] = time.split(':').map(Number)
  return new Date(y, m - 1, d, h, min)
}
export function nextDate(from: string, rule: string) {
  const [y, m, d] = from.split('-').map(Number)
  if (rule === 'monthly') return iso(new Date(y, m, Math.min(d, new Date(y, m + 1, 0).getDate())))
  return iso(new Date(y, m - 1, d + (rule === 'weekly' ? 7 : 1)))
}

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
/** DD-MMM-YYYY from "YYYY-MM-DD" */
export const formatDate = (s: string) => { const [y, m, d] = s.split('-'); return `${d}-${MONTHS[+m - 1]}-${y}` }
/** 12-hour "hh:mm AM" from "HH:MM[:SS]" */
export const formatTime = (s: string) => { const [h, m] = s.split(':'); return `${pad(+h % 12 || 12)}:${m} ${+h < 12 ? 'AM' : 'PM'}` }
export const weekday = (s: string, long = false) => { const n = DAYS[toDate(s).getDay()]; return long ? n : n.slice(0, 3) }
export const friendlyDate = (s: string) => s === iso() ? `Today, ${formatDate(s)}` : s === shift(1) ? `Tomorrow, ${formatDate(s)}` : formatDate(s)

/** 0 to 100, as shown to the user */
export const percentOf = (t: Task) => t.is_completed ? 100 : t.progress_total ? Math.round(t.progress_done! / t.progress_total * 100) : 0
