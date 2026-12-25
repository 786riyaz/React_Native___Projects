import { useState } from 'react'
import { KeyboardAvoidingView, Modal, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Store } from '../data'
import { hhmm, iso, percentOf, Task, toDate } from '../lib'
import { requestPermission } from '../reminders'
import { useTheme } from '../theme'
import { Btn, Check, DateField, Input, RangeBar, Select, TimeField, Txt } from '../ui'

export function Detail({ task, store, close, onDelete }: { task: Task; store: Store; close: () => void; onDelete: () => void }) {
  const { c } = useTheme()
  const insets = useSafeAreaInsets()
  const [title, setTitle] = useState(task.title)
  const [sub, setSub] = useState('')
  const set = (p: Partial<Task>) => store.edit('tasks', task.id, p)
  const saveTitle = () => { if (title.trim() && title !== task.title) set({ title: title.trim() }) }
  const inDay = task.my_day_date === iso()
  const home = store.data.lists.find(l => l.is_my_day)?.id === task.list_id
  const current = () => {
    store.data.tasks.filter(t => t.is_current && t.id !== task.id).forEach(t => store.edit('tasks', t.id, { is_current: false }))
    set({ is_current: !task.is_current, my_day_date: iso() })
  }
  const rDate = task.reminder_at ? iso(new Date(task.reminder_at)) : ''
  const rTime = task.reminder_at ? hhmm(new Date(task.reminder_at)) : ''
  const remind = (d: string, t: string) => {
    if (d) requestPermission().catch(() => {})
    set({ reminder_at: d ? toDate(d, t || '09:00').toISOString() : null })
  }
  const addSub = () => { if (sub.trim()) { store.add('subtasks', { task_id: task.id, title: sub.trim(), is_completed: false }); setSub('') } }
  const done = () => { saveTitle(); close() }
  const progress = percentOf(task)
  const setProgress = (v: number) => {
  if (v === 100) { if (!task.is_completed) store.toggle(task); return }
  set({ progress_done: v || null, progress_total: v ? 100 : null, ...(task.is_completed && { is_completed: false, completed_at: null }) })
  }
  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <Txt w={500} mut>{label}</Txt>{children}
    </View>
  )
  // Row is called as a function, so the fields inside keep their state between renders
  return (
    <Modal animationType="slide" onRequestClose={done}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: c.side, paddingTop: insets.top }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderColor: c.line }}>
          <Txt w={800} size={18}>Task details</Txt>
          <Btn kind="primary" title="Done" onPress={done} />
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: insets.bottom + 30 }}>
          <Input multiline value={title} onChangeText={setTitle} onBlur={saveTitle} style={{ minHeight: 100, textAlignVertical: 'top' }} />
          {!home && <Btn kind="primary" title={inDay ? 'Remove from My Day' : 'Add to My Day'} onPress={() => set(inDay ? { my_day_date: null, is_current: false } : { my_day_date: iso() })} />}
          {Row({ label: 'List', children: <Select label="List" value={task.list_id} options={store.data.lists.map(l => [l.id, l.name])} onChange={v => { if (v !== task.list_id) set({ list_id: v, group_id: null }) }} /> })}
          {!task.is_completed && <Btn kind="primary" title={task.is_current ? 'Stop working on this' : 'Work on this now'} onPress={current} />}
          <RangeBar key={progress} label="Progress" value={progress} onCommit={setProgress} />
          {Row({ label: 'Due date', children: <DateField label="Due date" value={task.due_date ?? ''} onChange={v => set({ due_date: v || null, ...(!v && { due_time: null }) })} /> })}
          {Row({ label: 'Time', children: <TimeField label="Due time" value={task.due_time?.slice(0, 5) ?? ''} onChange={v => set({ due_time: v || null, due_date: task.due_date ?? iso() })} /> })}
          {Row({ label: 'Remind me', children: (
            <View style={{ alignItems: 'flex-end', gap: 8 }}>
              <DateField label="Reminder date" value={rDate} onChange={v => remind(v, rTime)} />
              <TimeField label="Reminder time" value={rTime} onChange={v => remind(rDate || (v && iso()), v)} />
            </View>
          ) })}
          {Row({ label: 'Repeat', children: <Select label="Repeat" value={task.repeat_rule ?? ''} options={[['', 'Never'], ['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']]} onChange={v => set({ repeat_rule: (v || null) as Task['repeat_rule'] })} /> })}
          <Txt w={700}>Subtasks</Txt>
          {store.data.subtasks.filter(s => s.task_id === task.id).map(s => (
            <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Check on={s.is_completed} label={s.title} onPress={() => store.edit('subtasks', s.id, { is_completed: !s.is_completed })} />
              <Txt mut={s.is_completed} style={[{ flex: 1 }, s.is_completed && { textDecorationLine: 'line-through' }]}>{s.title}</Txt>
              <Btn small title="Remove" onPress={() => store.remove('subtasks', s.id)} />
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Input style={{ flex: 1 }} value={sub} placeholder="Add a subtask" onChangeText={setSub} onSubmitEditing={addSub} submitBehavior="submit" />
            <Btn icon="plus" title="Add" onPress={addSub} />
          </View>
          <Btn kind="danger" icon="trash" title="Delete task" onPress={onDelete} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  )
}
