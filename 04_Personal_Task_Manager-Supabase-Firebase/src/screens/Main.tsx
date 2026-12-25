import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, BackHandler, KeyboardAvoidingView, Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useData } from '../data'
import { DragArea, Drop } from '../drag'
import { formatDate, iso, shift, Task, weekday } from '../lib'
import { Logo } from '../Logo'
import { useReminders } from '../reminders'
import { hue, useTheme } from '../theme'
import { ask, Bar, Btn, DateField, Icon, Input, Select, TimeField, Txt } from '../ui'
import { Calendar } from './Calendar'
import { Detail } from './Detail'
import { Menu } from './Menu'
import { TaskRow } from './TaskRow'
import { Report, Trash } from './Views'

const TITLES: Record<string, string> = { myday: 'My Day', report: 'Weekly report', calendar: 'Calendar', trash: 'Trash', important: 'Important', planned: 'Planned', search: 'Search' }

export default function Main({ uid }: { uid: string }) {
  const { c } = useTheme()
  const insets = useSafeAreaInsets()
  const store = useData(uid)
  useReminders(store.data, store.loaded)
  const [text, setText] = useState(''), [date, setDate] = useState(''), [time, setTime] = useState('')
  const [more, setMore] = useState(false), [menu, setMenu] = useState(false), [showDone, setShowDone] = useState(false)
  const { lists, task_groups, tasks } = store.data
  const [view, setView] = useState('myday')
  const [search, setSearch] = useState(''), [openId, setOpenId] = useState<string | null>(null)
  const [closed, setClosed] = useState<Record<string, boolean>>({})
  const [undo, setUndo] = useState<null | (() => void)>(null)
  const [today, setToday] = useState(iso())
  const [target, setTarget] = useState(''), [group, setGroup] = useState('')

  useEffect(() => { const t = setInterval(() => setToday(iso()), 30000); return () => clearInterval(t) }, [])
  useEffect(() => { if (!undo) return; const t = setTimeout(() => setUndo(null), 8000); return () => clearTimeout(t) }, [undo])
  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (menu) { setMenu(false); return true }
      if (view !== 'myday') { setView('myday'); return true }
      return false
    })
    return () => back.remove()
  }, [menu, view])

  const go = (v: string) => { setView(v); setMenu(false); setShowDone(false) }
  const home = lists.find(l => l.is_my_day)
  const list = view === 'myday' ? home : lists.find(l => l.id === view)
  const smart: Record<string, (t: Task) => boolean> = {
    myday: t => t.my_day_date === today, important: t => t.is_important, planned: t => !!t.due_date,
    search: t => !!search && t.title.toLowerCase().includes(search.toLowerCase()),
  }
  const shown = tasks.filter(view === 'myday' ? t => t.list_id === home?.id || t.my_day_date === today : list ? t => t.list_id === list.id : smart[view] ?? (() => false)).sort((a, b) =>
    view === 'myday' ? +b.is_current - +a.is_current || a.position - b.position
      : view === 'planned' ? (a.due_date! + (a.due_time ?? '')).localeCompare(b.due_date! + (b.due_time ?? '')) : a.position - b.position)
  const active = shown.filter(t => !t.is_completed), done = shown.filter(t => t.is_completed)
  const groups = task_groups.filter(g => g.list_id === list?.id)
  const suggestions = view === 'myday' ? tasks.filter(t => !t.is_completed && t.my_day_date !== today && t.list_id !== home?.id && (t.my_day_date === shift(-1) || t.due_date === today)) : []
  const open = tasks.find(t => t.id === openId)
  const doneToday = done.filter(t => t.completed_at && iso(new Date(t.completed_at)) === today).length
  const total = active.length + doneToday
  const accent = view === 'myday' ? '#ffc857' : view === 'important' ? '#ff8fab' : view === 'planned' ? '#5eead4' : lists.some(l => l.id === view) ? hue(view) : '#a78bfa'
  const plain = !['report', 'calendar', 'trash'].includes(view)

  function drop(id: string, _data: any, _overId: string, to: any) {
    const task = tasks.find(t => t.id === id)
    if (!task || !to) return
    const other: Task | undefined = to.task
    if (other && (!list || (view === 'myday' && other.list_id !== home?.id))) return
    const list_id = other?.list_id ?? to.list_id, group_id = other ? other.group_id : to.group_id
    if (!list_id) return
    let position = Date.now()
    if (other) {
      const rows = tasks.filter(t => t.list_id === list_id && t.group_id === group_id && t.id !== task.id).sort((x, y) => x.position - y.position)
      let i = rows.findIndex(t => t.id === other.id)
      if (task.group_id === group_id && task.position < other.position) i++
      const prev = rows[i - 1]?.position, next = rows[i]?.position
      position = prev == null ? next - 1000 : next == null ? prev + 1000 : (prev + next) / 2
    } else if (task.list_id === list_id && task.group_id === group_id) return
    store.edit('tasks', task.id, { list_id, group_id, position })
  }

  const targetId = lists.some(l => l.id === target) ? target : home?.id ?? ''
  const addTask = () => {
    const title = text.trim()
    if (!title) return
    const list_id = list?.id ?? targetId
    if (!list_id) return Alert.alert('Personal Task Manager', 'Create a list first.')
    store.newTask({ title, list_id, group_id: groups.some(g => g.id === group) ? group : null,
      my_day_date: view === 'myday' ? today : null, is_important: view === 'important', due_date: date || (time || view === 'planned' ? today : null), due_time: time || null })
    setText(''); setDate(''); setTime('')
  }
  const remove = (t: Task) => { store.remove('tasks', t.id); setUndo(() => () => store.edit('tasks', t.id, { deleted_at: null })); setOpenId(null) }
  const rename = (t: 'lists' | 'task_groups', id: string, old: string) => ask('Rename', old).then(v => { if (v?.trim()) store.edit(t, id, { name: v.trim() }) })
  const newList = () => ask('New list').then(v => { if (v?.trim()) go(store.add('lists', { name: v.trim() })) })
  const rows = (items: Task[]) => <View style={{ gap: 8 }}>{items.map(t => <TaskRow key={t.id} task={t} store={store} showList={t.list_id !== list?.id} open={() => setOpenId(t.id)} />)}</View>

  if (store.loading) return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 }}><Logo size={88} /><ActivityIndicator color={c.brand} /><Txt>Loading your tasks…</Txt></View>
  if (store.error) return <Txt style={{ padding: 24 }}>Could not load tasks: {store.error.message}. Check that supabase/schema.sql has been run.</Txt>

  const chips: [string, string][] = [['Today', today], ['Tomorrow', shift(1)], ['Sunday', shift(7 - new Date().getDay())]]
  const tab = (id: string, name: string, icon: string) => {
    const on = id === 'menu' ? menu : !menu && view === id
    return (
      <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => id === 'menu' ? setMenu(!menu) : go(id)} style={{ flex: 1, height: 62, alignItems: 'center', justifyContent: 'center', gap: 3 }}>
        <Icon name={icon} size={22} color={on ? c.brand : c.mut} />
        <Txt w={700} size={11} style={{ color: on ? c.brand : c.mut }}>{name}</Txt>
      </Pressable>
    )
  }

  return (
    <View style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        {menu ? <Menu store={store} uid={uid} view={view} go={go} newList={newList} /> : (
          <DragArea key={view} onDrop={drop} floating={() => home ? (
            <Drop fixed id="myday" data={{ list_id: home.id, group_id: null }} style={{ position: 'absolute', top: 8, left: 14, right: 14, height: 56, borderRadius: 14, borderWidth: 2, borderColor: c.line, backgroundColor: c.side, alignItems: 'center', justifyContent: 'center' }}>
              <Txt w={700}>Drop here to move to My Day</Txt>
            </Drop>
          ) : null}>
            <View style={{ gap: 8 }}>
              <Txt w={800} size={30}>{list?.name ?? TITLES[view]}</Txt>
              <View style={{ height: 3, width: 48, borderRadius: 2, backgroundColor: accent }} />
              {list && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  <Btn small title="+ Group" onPress={() => ask('New group').then(v => { if (v?.trim()) store.add('task_groups', { name: v.trim(), list_id: list.id }) })} />
                  {!list.is_my_day && <>
                    <Btn small title="Rename" onPress={() => rename('lists', list.id, list.name)} />
                    <Btn small kind="danger" title="Delete" onPress={() => ask('Move this list and its tasks to Trash?', '', true).then(v => { if (v) { store.remove('lists', list.id); go('myday') } })} />
                  </>}
                </View>
              )}
              {view === 'myday' && <>
                <Txt mut>{weekday(today, true)}, {formatDate(today)}. {total ? `${doneToday} of ${total} done today.` : 'Nothing planned yet.'}</Txt>
                <Bar value={total ? doneToday / total * 100 : 0} />
              </>}
            </View>

            {view === 'search' && <Input autoFocus placeholder="Search tasks" value={search} onChangeText={setSearch} returnKeyType="search" />}
            {view === 'report' && <Report data={store.data} color={accent} />}
            {view === 'calendar' && <Calendar tasks={tasks} open={setOpenId} />}
            {view === 'trash' && <Trash store={store} />}

            {plain && view !== 'search' && (
              <View style={{ backgroundColor: c.side, borderColor: c.line, borderWidth: 1, borderRadius: 18, padding: 10, gap: 10 }}>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
                  <Input style={{ flex: 1, maxHeight: 140 }} multiline placeholder="Add a task" value={text} onChangeText={setText} />
                  <Btn kind="primary" icon="plus" title="Add" onPress={addTask} />
                </View>
                <Pressable accessibilityState={{ expanded: more }} onPress={() => setMore(!more)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 }}>
                  <Icon name="planned" color={c.brand} />
                  <Txt w={700} size={13} style={{ color: c.brand }}>{date || time ? 'Schedule set' : 'Set date and time'}</Txt>
                </Pressable>
                {(more || !!date || !!time) && (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {chips.map(([name, d]) => <Btn key={name} small kind={date === d ? 'primary' : 'ghost'} title={name} onPress={() => setDate(date === d ? '' : d)} />)}
                    <DateField label="Due date" value={date} onChange={setDate} />
                    <TimeField label="Due time" value={time} onChange={setTime} />
                  </View>
                )}
                {((!list && lists.length > 0) || groups.length > 0) && (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {!list && <Select label="List" value={targetId} options={lists.map(l => [l.id, l.name])} onChange={setTarget} />}
                    {groups.length > 0 && <Select label="Group" value={group} options={[['', 'No group'], ...groups.map(g => [g.id, g.name] as [string, string])]} onChange={setGroup} />}
                  </View>
                )}
              </View>
            )}

            {list ? <>
              <Drop id="none" data={{ list_id: list.id, group_id: null }} style={{ minHeight: groups.length ? 12 : 0 }}>{rows(active.filter(t => !t.group_id && t.list_id === list.id))}</Drop>
              {groups.map(g => {
                const all = shown.filter(t => t.group_id === g.id), n = all.filter(t => t.is_completed).length
                return (
                  <Drop key={g.id} id={'g:' + g.id} data={{ list_id: list.id, group_id: g.id }} style={{ backgroundColor: c.side, borderColor: c.line, borderWidth: 1, borderRadius: 18, padding: 10 }}>
                    <View style={{ gap: 8 }}>
                      <Bar value={all.length ? n / all.length * 100 : 0} />
                      <Pressable onPress={() => setClosed({ ...closed, [g.id]: !closed[g.id] })} style={{ minHeight: 40, justifyContent: 'center' }}>
                        <Txt w={800} size={17}>{closed[g.id] ? '▸' : '▾'} {g.name}  <Txt mut size={13}>{n}/{all.length} done</Txt></Txt>
                      </Pressable>
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <Btn small title="Rename" onPress={() => rename('task_groups', g.id, g.name)} />
                        <Btn small kind="danger" title="Delete" onPress={() => ask('Delete group? Its tasks stay in the list.', '', true).then(v => { if (v) store.remove('task_groups', g.id) })} />
                      </View>
                      {!closed[g.id] && rows(all.filter(t => !t.is_completed))}
                    </View>
                  </Drop>
                )
              })}
              {view === 'myday' && active.some(t => t.list_id !== home?.id) && <View style={{ gap: 8 }}><Txt w={700}>From your lists</Txt>{rows(active.filter(t => t.list_id !== home?.id))}</View>}
            </> : plain && rows(active)}

            {plain && !shown.length && (
              <View style={{ alignItems: 'center', paddingVertical: 34, gap: 8 }}>
                <Icon name={view === 'search' ? 'search' : 'sun'} size={48} color={c.brand} />
                <Txt mut>{view === 'search' ? 'Type to find a task.' : 'All clear. Add a task to get started.'}</Txt>
              </View>
            )}
            {plain && done.length > 0 && (
              <View style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Pressable onPress={() => setShowDone(!showDone)} style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}><Txt mut w={700}>{showDone ? '▾' : '▸'}  Completed ({done.length})</Txt></Pressable>
                  <Btn small kind="danger" title="Clear completed" onPress={() => ask(`Delete ${done.length} completed task(s) shown here? You can restore them from Trash for 7 days.`, '', true).then(v => { if (v) { store.removeTasks(done.map(t => t.id)); setOpenId(null) } })} />
                </View>
                {showDone && rows(done)}
              </View>
            )}
            {suggestions.length > 0 && (
              <View style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Txt w={700}>Suggestions</Txt>
                  <Btn small title="Add all" onPress={() => suggestions.forEach(t => store.edit('tasks', t.id, { my_day_date: today }))} />
                </View>
                {suggestions.map(t => (
                  <Pressable key={t.id} onPress={() => store.edit('tasks', t.id, { my_day_date: today })} style={{ borderWidth: 1, borderStyle: 'dashed', borderColor: c.line, borderRadius: 12, padding: 14 }}>
                    <Txt>+ {t.title}</Txt>
                  </Pressable>
                ))}
              </View>
            )}
          </DragArea>
        )}
      </KeyboardAvoidingView>
      <View style={{ flexDirection: 'row', backgroundColor: c.side, borderTopWidth: 1, borderColor: c.line, paddingBottom: insets.bottom }}>
        {tab('myday', 'My Day', 'sun')}{tab('important', 'Important', 'important')}{tab('planned', 'Planned', 'planned')}{tab('calendar', 'Calendar', 'calendar')}{tab('menu', 'Menu', 'menu')}
      </View>
      {open && <Detail key={open.id} task={open} store={store} close={() => setOpenId(null)} onDelete={() => remove(open)} />}
      {undo && (
        <View accessibilityRole="alert" style={{ position: 'absolute', alignSelf: 'center', bottom: 74 + insets.bottom, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, borderRadius: 14, padding: 10, paddingLeft: 16, elevation: 8 }}>
          <Txt>Task deleted</Txt>
          <Btn small kind="primary" title="Undo" onPress={() => { undo(); setUndo(null) }} />
        </View>
      )}
    </View>
  )
}
