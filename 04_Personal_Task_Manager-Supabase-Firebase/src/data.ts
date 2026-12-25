import NetInfo from '@react-native-community/netinfo'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { randomUUID } from 'expo-crypto'
import { useEffect, useMemo } from 'react'
import { Alert, AppState } from 'react-native'
import { read, write } from './kv'
import { sb, Data, Task, iso, nextDate } from './lib'

type Table = keyof Data
type Op = { t: Table; kind: 'add' | 'edit' | 'editMany' | 'remove'; id: string; row?: any }
const empty: Data = { lists: [], task_groups: [], tasks: [], subtasks: [] }

function apply(d: Data, { t, kind, id, row }: Op): Data {
  const rows = d[t] as any[]
  if (kind === 'editMany') return { ...d, [t]: rows.map(r => row.ids.includes(r.id) ? { ...r, ...row.set } : r) }
  if (kind === 'add') return { ...d, [t]: [...rows.filter(r => r.id !== id), row] }
  if (kind === 'edit') return { ...d, [t]: rows.map(r => r.id === id ? { ...r, ...row } : r) }
  return { ...d, [t]: rows.filter(r => r.id !== id) }
}
// hides trashed items; tasks of a trashed group show as ungrouped until it is restored
function visible(d: Data): Data {
  const lists = d.lists.filter(l => !l.deleted_at), L = new Set(lists.map(l => l.id))
  const task_groups = d.task_groups.filter(g => !g.deleted_at && L.has(g.list_id)), G = new Set(task_groups.map(g => g.id))
  const tasks = d.tasks.filter(t => !t.deleted_at && L.has(t.list_id)).map(t => t.group_id && !G.has(t.group_id) ? { ...t, group_id: null } : t)
  const T = new Set(tasks.map(t => t.id))
  return { lists, task_groups, tasks, subtasks: d.subtasks.filter(x => T.has(x.task_id)) }
}

let flushing = false

export function useData(uid: string) {
  const qc = useQueryClient()
  const CACHE = 'cache:' + uid, BOX = 'outbox:' + uid, key = ['data', uid]
  const pending = () => read<Op[]>(BOX, [])

  // send queued changes in order; stop (and keep them) while offline
  async function flush() {
    if (flushing) return
    flushing = true
    let sent = false
    try {
      if ((await NetInfo.fetch()).isConnected === false) return
      while (pending().length) {
        const op = pending()[0], q = sb.from(op.t)
        const res = op.kind === 'add' ? await q.upsert(op.row) : op.kind === 'edit' ? await q.update(op.row).eq('id', op.id) : op.kind === 'editMany' ? await q.update(op.row.set).in('id', op.row.ids) : await q.delete().eq('id', op.id)
        if (res.error && (res.status === 0 || res.status >= 500)) break
        if (res.error) Alert.alert('Personal Task Manager', 'Could not save: ' + res.error.message)
        write(BOX, pending().slice(1))
        sent = true
      }
    } finally { flushing = false }
    if (sent) qc.invalidateQueries({ queryKey: key })
  }

  const q = useQuery({
    queryKey: key, networkMode: 'always', retry: false, refetchInterval: 30000,
    queryFn: async () => {
      const names: Table[] = ['lists', 'task_groups', 'tasks', 'subtasks']
      const load = () => Promise.all(names.map(n => sb.from(n).select('*').order('position')))
      let res = await load()
      const failed = res.find(r => r.error)
      if (failed) {
        const cached = read<Data | null>(CACHE, null)
        if (failed.status === 0 && cached) return pending().reduce(apply, cached)
        throw failed.error
      }
      if (!res[0].data!.some((l: any) => l.is_my_day)) {
        await sb.from('lists').insert({ name: 'My Day', is_my_day: true, position: -1 })
        res = await load()
      }
      const data = Object.fromEntries(names.map((n, i) => [n, res[i].data])) as unknown as Data
      return pending().reduce(apply, data)
    },
  })

  useEffect(() => { if (q.data) write(CACHE, q.data) }, [q.data])
  useEffect(() => {
    flush()
    const t = setInterval(flush, 15000)
    const net = NetInfo.addEventListener(s => { if (s.isConnected) flush() })
    const app = AppState.addEventListener('change', s => { if (s === 'active') flush().then(() => q.refetch()) })
    return () => { clearInterval(t); net(); app.remove() }
  }, [uid])

  function run(op: Op) {
    qc.cancelQueries({ queryKey: key })
    qc.setQueryData<Data>(key, d => apply(d ?? empty, op))
    write(BOX, [...pending(), op])
    flush()
  }
  const add = (t: Table, row: any) => {
    const full = { id: randomUUID(), position: Date.now(), ...row }
    run({ t, kind: 'add', id: full.id, row: full })
    return full.id as string
  }
  const edit = (t: Table, id: string, row: any) => run({ t, kind: 'edit', id, row })
  const remove = (t: Table, id: string) => t === 'subtasks' ? run({ t, kind: 'remove', id }) : edit(t, id, { deleted_at: new Date().toISOString() })
  // sent in batches so the request URL stays short
  const trashMany = (t: Table, ids: string[]) => { for (let i = 0; i < ids.length; i += 100) run({ t, kind: 'editMany', id: '', row: { ids: ids.slice(i, i + 100), set: { deleted_at: new Date().toISOString() } } }) }
  const data = useMemo(() => visible(q.data ?? empty), [q.data])
  const removeTasks = (ids: string[]) => trashMany('tasks', ids)
  const wipe = () => removeTasks(data.tasks.map(t => t.id))
  const wipeDone = () => removeTasks(data.tasks.filter(t => t.is_completed).map(t => t.id))
  const wipeData = () => { wipe(); trashMany('task_groups', data.task_groups.map(g => g.id)); trashMany('lists', data.lists.filter(l => !l.is_my_day).map(l => l.id)) }
  const newTask = (row: Partial<Task>) => add('tasks', { group_id: null, is_important: false, is_completed: false, completed_at: null, due_date: null, due_time: null, reminder_at: null, my_day_date: null, repeat_rule: null, is_current: false, ...row })
  const toggle = (t: Task) => {
    const done = !t.is_completed
    edit('tasks', t.id, { is_completed: done, completed_at: done ? new Date().toISOString() : null, is_current: false, ...(done && { repeat_rule: null }) })
    if (done && t.repeat_rule) {
      const { id: _, created_at, updated_at, user_id, ...copy } = t as any
      const id = newTask({ ...copy, due_date: nextDate(t.due_date ?? iso(), t.repeat_rule), reminder_at: null, my_day_date: null, is_current: false, position: Date.now(), ...('progress_done' in copy && { progress_done: null, progress_total: null }) })
      q.data!.subtasks.filter(s => s.task_id === t.id).forEach(s => add('subtasks', { task_id: id, title: s.title, is_completed: false, position: s.position }))
    }
  }
  return { data, all: q.data ?? empty, loaded: !!q.data, loading: q.isLoading, error: q.error as any, add, edit, remove, removeTasks, wipe, wipeDone, wipeData, newTask, toggle }
}
export type Store = ReturnType<typeof useData>
