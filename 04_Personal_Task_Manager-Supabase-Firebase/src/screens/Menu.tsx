import { useEffect, useState } from 'react'
import { Alert, Linking, Pressable, View } from 'react-native'
import { exportBackup, importBackup } from '../backup'
import { Store } from '../data'
import { DragArea, Drop, Handle } from '../drag'
import { List } from '../lib'
import { signOut } from '../push'
import { Logo } from '../Logo'
import { notify, permission, requestPermission } from '../reminders'
import { hue, useTheme } from '../theme'
import { ask, Btn, Icon, Txt } from '../ui'

function NotifyButton() {
  const [state, setState] = useState('default')
  useEffect(() => { permission().then(setState) }, [])
  const click = async () => {
    const p = await requestPermission()
    setState(p)
    if (p === 'granted') notify('Notifications are on', 'You will be alerted for reminders and due times.').catch(e => Alert.alert('Could not show a notification', e.message))
  }
  if (state === 'denied') return (
    <View style={{ gap: 8 }}>
      <Txt mut size={13}>Notifications are blocked. Allow them in your system settings.</Txt>
      <Btn title="Open settings" onPress={() => Linking.openSettings()} />
    </View>
  )
  return <Btn title={state === 'granted' ? 'Send test notification' : 'Enable notifications'} onPress={click} />
}

type Props = { store: Store; uid: string; view: string; go: (v: string) => void; newList: () => void }
export function Menu({ store, uid, view, go, newList }: Props) {
  const { c, mode, toggle } = useTheme()
  const [more, setMore] = useState(false)
  const others = store.data.lists.filter(l => !l.is_my_day)

  const reorder = (from: string, _d: any, over: string) => {
    const i = others.findIndex(l => 'list:' + l.id === from), j = others.findIndex(l => 'list:' + l.id === over)
    if (i < 0 || j < 0) return
    const next: List[] = [...others]
    next.splice(j, 0, ...next.splice(i, 1))
    next.forEach((l, n) => { if (l.position !== n) store.edit('lists', l.id, { position: n }) })
  }
  const item = (id: string, name: string, icon: string) => (
    <Pressable key={id} onPress={() => go(id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 12, borderRadius: 12, backgroundColor: view === id ? c.brand + '29' : 'transparent' }}>
      <Icon name={icon} /><Txt w={view === id ? 800 : 500}>{name}</Txt>
    </Pressable>
  )
  const wipeAfter = async (question: string, run: () => void) => { if ((await ask(question))?.trim() === 'DELETE') { run(); go('myday') } }

  return (
    <DragArea onDrop={reorder}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Logo size={40} />
        <Txt w={800} size={22} style={{ flex: 1 }}>Personal Task Manager</Txt>
      </View>
      <View style={{ gap: 2 }}>
        {item('search', 'Search tasks', 'search')}
        {item('myday', 'My Day', 'sun')}
        {item('important', 'Important', 'important')}
        {item('planned', 'Planned', 'planned')}
        {item('calendar', 'Calendar', 'calendar')}
        {item('report', 'Weekly report', 'report')}
        {item('trash', 'Trash', 'trash')}
      </View>
      <Txt mut w={700} size={13}>My lists</Txt>
      <View style={{ gap: 4 }}>
        {others.map(l => (
          <Drop key={l.id} id={'list:' + l.id} data={{}}>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderRadius: 12, backgroundColor: view === l.id ? c.brand + '29' : c.side }}>
              <Handle id={'list:' + l.id} data={{}} label={l.name} />
              <Pressable onPress={() => go(l.id)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 }}>
                <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: hue(l.id) }} />
                <Txt w={view === l.id ? 800 : 500} style={{ flex: 1 }}>{l.name}</Txt>
              </Pressable>
            </View>
          </Drop>
        ))}
      </View>
      <Btn icon="plus" title="New list" onPress={newList} />
      {!others.length && <Btn kind="primary" title="Add default lists" onPress={() => ['Work', 'Personal', 'Grocery', 'Learning', 'Entertainment'].forEach((name, i) => store.add('lists', { name, position: i }))} />}
      <View style={{ height: 1, backgroundColor: c.line }} />
      <NotifyButton />
      <Btn icon={mode === 'dark' ? 'sun' : 'moon'} title={mode === 'dark' ? 'Light mode' : 'Dark mode'} onPress={toggle} />
      <Btn title="Log out" onPress={() => { signOut() }} />
      <Pressable onPress={() => setMore(!more)} style={{ minHeight: 44, justifyContent: 'center' }}><Txt mut w={700}>{more ? '▾' : '▸'}  Backup and cleanup</Txt></Pressable>
      {more && (
        <View style={{ gap: 8 }}>
          <Btn title="Export backup" onPress={() => exportBackup(store)} />
          <Btn title="Import backup" onPress={() => importBackup(store, uid)} />
          <Btn kind="danger" title="Delete completed" onPress={async () => { if (await ask('Delete completed tasks from all lists?', '', true)) store.wipeDone() }} />
          <Btn kind="danger" title="Delete all tasks" onPress={() => wipeAfter('Type DELETE to remove every task in all lists', store.wipe)} />
          <Btn kind="danger" title="Delete all data" onPress={() => wipeAfter('Type DELETE to remove all tasks, groups and lists', store.wipeData)} />
        </View>
      )}
    </DragArea>
  )
}
