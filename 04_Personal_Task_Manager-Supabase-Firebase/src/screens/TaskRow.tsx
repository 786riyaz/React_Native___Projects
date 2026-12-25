import { Pressable, View } from 'react-native'
import { Store } from '../data'
import { Drop, Handle } from '../drag'
import { formatTime, friendlyDate, hhmm, iso, percentOf, Task } from '../lib'
import { useTheme } from '../theme'
import { Check, Icon, Txt } from '../ui'

export function TaskRow({ task, store, open, showList }: { task: Task; store: Store; open: () => void; showList: boolean }) {
  const { c } = useTheme()
  const today = iso()
  const time = task.due_time?.slice(0, 5)
  const late = !!task.due_date && !task.is_completed && (task.due_date < today || (task.due_date === today && !!time && time < hhmm()))
  const due = task.due_date && `${late ? 'Overdue: ' : ''}${friendlyDate(task.due_date)}${time ? ', ' + formatTime(time) : ''}`
  const part = !task.is_completed && task.progress_total ? `${percentOf(task)}%` : ''
  const info = [showList && store.data.lists.find(l => l.id === task.list_id)?.name, part, due, task.repeat_rule].filter(Boolean) as string[]
  return (
    <Drop id={task.id} data={{ task }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: c.card, borderWidth: 1, borderColor: task.is_current ? c.now : c.line, borderLeftWidth: task.is_current ? 4 : 1, borderRadius: 14, paddingVertical: 8, paddingHorizontal: 2 }}>
        <Handle id={task.id} data={{ task }} label={task.title} />
        <Check on={task.is_completed} onPress={() => store.toggle(task)} label={part ? `Complete (${part})` : 'Complete'} fraction={part ? task.progress_done! / task.progress_total! : 0} />
        <Pressable onPress={open} style={{ flex: 1, minHeight: 44, justifyContent: 'center', paddingLeft: 4 }}>
          <Txt mut={task.is_completed} style={task.is_completed && { textDecorationLine: 'line-through' }}>{task.title}</Txt>
          {task.is_current && <Txt size={12} style={{ color: c.now }}>Working on now</Txt>}
          {info.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              {info.map(x => (
                <View key={x} style={{ borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, backgroundColor: (late && x === due ? c.bad : c.brand) + '22' }}>
                  <Txt w={500} size={12} style={late && x === due && { color: c.bad }}>{x}</Txt>
                </View>
              ))}
            </View>
          )}
        </Pressable>
        <Pressable accessibilityLabel="Important" accessibilityState={{ selected: task.is_important }} onPress={() => store.edit('tasks', task.id, { is_important: !task.is_important })} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="star" size={22} color={task.is_important ? c.now : c.mut} fill={task.is_important ? c.now : 'none'} />
        </Pressable>
      </View>
    </Drop>
  )
}
