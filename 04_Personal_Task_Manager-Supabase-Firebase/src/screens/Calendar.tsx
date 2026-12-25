import { useRef, useState } from 'react'
import { PanResponder, Pressable, View } from 'react-native'
import { formatDate, formatTime, iso, LONG_MONTHS, Task, toDate, weekday } from '../lib'
import { useTheme } from '../theme'
import { Btn, Txt } from '../ui'

export function Calendar({ tasks, open }: { tasks: Task[]; open: (id: string) => void }) {
  const { c } = useTheme()
  const [mode, setMode] = useState<'week' | 'month'>('month'), [step, setStep] = useState(0)
  const [picked, setPicked] = useState(iso())
  const now = new Date(), y = now.getFullYear(), m = now.getMonth()
  const first = mode === 'week' ? new Date(y, m, now.getDate() - (now.getDay() + 6) % 7 + step * 7) : new Date(y, m + step, 1)
  const lead = mode === 'week' ? 0 : (first.getDay() + 6) % 7
  const count = mode === 'week' ? 7 : Math.ceil((lead + new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()) / 7) * 7
  const days = Array.from({ length: count }, (_, i) => iso(new Date(first.getFullYear(), first.getMonth(), first.getDate() - lead + i)))
  const on = (d: string) => tasks.filter(t => t.due_date === d).sort((a, b) => (a.due_time ?? '99').localeCompare(b.due_time ?? '99'))
  const go = (n: number) => { const s = n ? step + n : 0; setStep(s); setPicked(n ? iso(mode === 'week' ? new Date(y, m, now.getDate() + s * 7) : new Date(y, m + s, 1)) : iso()) }

  // swipe left or right to change week or month
  const latest = useRef(go)
  latest.current = go
  const horizontal = (dx: number, dy: number) => Math.abs(dx) > 20 && Math.abs(dx) > 1.5 * Math.abs(dy)
  const swipe = useRef(PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_e, g) => horizontal(g.dx, g.dy),
    onPanResponderTerminationRequest: () => false,
    onPanResponderRelease: (_e, g) => { if (Math.abs(g.dx) > 60) latest.current(g.dx < 0 ? 1 : -1) },
  })).current

  const event = (t: Task) => (
    <Pressable key={t.id} onPress={() => open(t.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, borderLeftWidth: 4, borderLeftColor: c.brand, opacity: t.is_completed ? 0.6 : 1 }}>
      {t.due_time && <Txt mut w={700} size={12}>{formatTime(t.due_time)}</Txt>}
      <Txt numberOfLines={2} style={[{ flex: 1 }, t.is_completed && { textDecorationLine: 'line-through' }]}>{t.title}</Txt>
    </Pressable>
  )
  const seg = (title: string, active: boolean, press: () => void) => <Btn key={title} small kind={active ? 'primary' : 'ghost'} title={title} onPress={press} />

  return (
    <View style={{ gap: 12 }} {...swipe.panHandlers}>
      <Txt w={800} size={17}>{mode === 'month' ? `${LONG_MONTHS[first.getMonth()]} ${first.getFullYear()}` : `${formatDate(days[0])} to ${formatDate(days[6])}`}</Txt>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {(['week', 'month'] as const).map(v => seg(v === 'week' ? 'Week' : 'Month', mode === v, () => { setMode(v); setStep(0); setPicked(iso()) }))}
        </View>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {seg('‹', false, () => go(-1))}{seg('Today', false, () => go(0))}{seg('›', false, () => go(1))}
        </View>
      </View>
      {mode === 'week' ? days.map(d => (
        <View key={d} style={{ backgroundColor: c.side, borderRadius: 14, padding: 10, gap: 8, borderWidth: d === iso() ? 2 : 1, borderColor: d === iso() ? c.brand : c.line }}>
          <Txt w={800}>{weekday(d)}  <Txt mut size={13}>{formatDate(d)}</Txt></Txt>
          {on(d).map(event)}
          {!on(d).length && <Txt mut size={13}>No tasks</Txt>}
        </View>
      )) : (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {days.slice(0, 7).map(d => <Txt key={'h' + d} mut w={700} size={12} style={{ width: '14.28%', textAlign: 'center', paddingBottom: 4 }}>{weekday(d)}</Txt>)}
            {days.map(d => (
              <View key={d} style={{ width: '14.28%', padding: 1.5 }}>
                <Pressable accessibilityLabel={`${formatDate(d)}, ${on(d).length} tasks`} onPress={() => setPicked(d)} style={{ height: 54, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: c.side, borderWidth: d === picked ? 2 : 1, borderColor: d === picked ? c.brand : c.line, opacity: toDate(d).getMonth() === first.getMonth() ? 1 : 0.4 }}>
                  <Txt w={d === iso() ? 800 : 700} style={d === iso() && { color: c.brand, textDecorationLine: 'underline' }}>{+d.slice(8)}</Txt>
                  <View style={{ flexDirection: 'row', gap: 3, height: 6 }}>{on(d).slice(0, 3).map(t => <View key={t.id} style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.brand }} />)}</View>
                </Pressable>
              </View>
            ))}
          </View>
          <Txt w={800}>{weekday(picked, true)}, {formatDate(picked)}</Txt>
          {on(picked).map(event)}
          {!on(picked).length && <Txt mut>Nothing due on this day.</Txt>}
        </>
      )}
    </View>
  )
}
