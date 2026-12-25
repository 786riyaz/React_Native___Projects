// Shared touch-friendly building blocks
import { ReactNode, useEffect, useRef, useState } from 'react'
import { PanResponder, KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleProp, Text, TextInput, TextInputProps, TextProps, View, ViewStyle, ScrollViewInstance } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { formatDate, formatTime, iso, LONG_MONTHS, pad, toDate } from './lib'
import { font, useTheme } from './theme'

const star = 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2 7.5 14 3 9.6l6.2-.9z'
const paths: Record<string, string> = {
  sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 15.5A8.5 8.5 0 018.5 4a8.5 8.5 0 1011.5 11.5z',
  star, important: star,
  planned: 'M4 4h16v16H4zM8 12l3 3 5-6',
  calendar: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
  report: 'M4 20h16M7 20v-7M12 20V5M17 20v-10',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5',
  menu: 'M4 6h16M4 12h16M4 18h16',
  plus: 'M12 5v14M5 12h14',
  grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
  check: 'M5 12l5 5 9-10',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zM12 9a3 3 0 100 6 3 3 0 000-6z',
  eyeOff: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zM12 9a3 3 0 100 6 3 3 0 000-6zM4 4l16 16',
}
export function Icon({ name, size = 20, color, fill = 'none' }: { name: string; size?: number; color?: string; fill?: string }) {
  const { c } = useTheme()
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={paths[name]} stroke={color ?? c.ink} strokeWidth={name === 'grip' ? 2.6 : 1.9} strokeLinecap="round" strokeLinejoin="round" fill={fill} />
    </Svg>
  )
}

export function Txt({ w = 400, mut, size = 15, style, ...p }: TextProps & { w?: keyof typeof font; mut?: boolean; size?: number }) {
  const { c } = useTheme()
  return <Text {...p} style={[{ fontFamily: font[w], fontSize: size, color: mut ? c.mut : c.ink }, style]} />
}

export function Input({ style, ...p }: TextInputProps) {
  const { c } = useTheme()
  return <TextInput placeholderTextColor={c.mut} {...p} style={[{ fontFamily: font[400], fontSize: 16, color: c.ink, backgroundColor: c.bg, borderWidth: 1, borderColor: c.line, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, minHeight: 48 }, style]} />
}

type BtnProps = { title: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'danger'; icon?: string; small?: boolean; style?: StyleProp<ViewStyle> }
export function Btn({ title, onPress, kind = 'ghost', icon, small, style }: BtnProps) {
  const { c } = useTheme()
  const color = kind === 'primary' ? c.on : kind === 'danger' ? c.bad : c.ink
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [{ flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', minHeight: small ? 40 : 48, paddingHorizontal: small ? 12 : 16, borderRadius: 12, borderWidth: 1, borderColor: kind === 'primary' ? c.brand : kind === 'danger' ? c.bad + '77' : c.line, backgroundColor: kind === 'primary' ? c.brand : kind === 'ghost' ? c.card : 'transparent', opacity: pressed ? 0.7 : 1 }, style]}>
      {icon && <Icon name={icon} size={18} color={color} />}
      <Txt w={700} size={small ? 13 : 15} style={{ color }}>{title}</Txt>
    </Pressable>
  )
}

export function Check({ on, onPress, label, fraction = 0 }: { on: boolean; onPress: () => void; label: string; fraction?: number }) {
  const { c } = useTheme()
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={label} onPress={onPress} hitSlop={6} style={{ width: 40, height: 44, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: c.brand, backgroundColor: on ? c.brand : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
        {on && <Icon name="check" size={16} color={c.on} />}
        {!on && fraction > 0 && (
          <Svg width={22} height={22} viewBox="0 0 22 22">
            <Path d={`M11 11V0A11 11 0 ${fraction > 0.5 ? 1 : 0} 1 ${11 + 11 * Math.sin(2 * Math.PI * fraction)} ${11 - 11 * Math.cos(2 * Math.PI * fraction)}Z`} fill={c.brand} />
          </Svg>
        )}
      </View>
    </Pressable>
  )
}

export function Bar({ value }: { value: number }) {
  const { c } = useTheme()
  return <View style={{ height: 6, borderRadius: 9, backgroundColor: c.line, overflow: 'hidden' }}><View style={{ height: 6, width: `${value}%`, backgroundColor: c.brand }} /></View>
}

/** 0 to 100 in steps of 10. Saves on release */
export function RangeBar({ value, onCommit, label }: { value: number; onCommit: (v: number) => void; label: string }) {
  const { c } = useTheme()
  const [v, setV] = useState(value)
  const s = useRef({ width: 1, start: 0, v: value, value, onCommit })
  s.current.value = value; s.current.onCommit = onCommit
  const at = (x: number) => { const n = Math.max(0, Math.min(100, Math.round((x / s.current.width) * 10) * 10)); s.current.v = n; setV(n) }
  const save = (n: number) => { if (n !== s.current.value) s.current.onCommit(n) }
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onStartShouldSetPanResponderCapture: () => true,
    onPanResponderTerminationRequest: () => false,
    onShouldBlockNativeResponder: () => true,
    onPanResponderGrant: e => { s.current.start = e.nativeEvent.locationX; at(s.current.start) },
    onPanResponderMove: (_e, g) => at(s.current.start + g.dx),
    onPanResponderRelease: () => save(s.current.v),
    onPanResponderTerminate: () => setV(s.current.value),
  })).current
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Txt w={500} mut>{label}</Txt><Txt w={800}>{v}%</Txt></View>
      <View style={{ paddingHorizontal: 13 }}>
        <View {...pan.panHandlers} onLayout={e => { s.current.width = e.nativeEvent.layout.width }} accessible accessibilityRole="adjustable" accessibilityLabel={label}
          accessibilityValue={{ min: 0, max: 100, now: v, text: `${v}%` }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={e => save(Math.max(0, Math.min(100, v + (e.nativeEvent.actionName === 'increment' ? 10 : -10))))} style={{ height: 44, justifyContent: 'center' }}>
          <View pointerEvents="none" style={{ height: 8, borderRadius: 8, backgroundColor: c.line }}><View style={{ height: 8, borderRadius: 8, width: `${v}%`, backgroundColor: c.brand }} /></View>
          <View pointerEvents="none" style={{ position: 'absolute', left: `${v}%`, marginLeft: -13, width: 26, height: 26, borderRadius: 13, backgroundColor: c.brand, borderWidth: 3, borderColor: c.ink }} />
        </View>
      </View>
    </View>
  )
}

/** Bottom sheet used by the pickers and dialogs */
export function Sheet({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const { c } = useTheme()
  return (
    <Modal transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable accessibilityLabel="Close" onPress={close} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: '#0009' }} />
        <View style={{ backgroundColor: c.side, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 18, paddingBottom: 34, gap: 14, maxHeight: '88%' }}>
          <Txt w={800} size={18}>{title}</Txt>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

type Ask = { title: string; initial: string; yesNo: boolean; done: (v: string | null) => void }
let show: (a: Ask) => void
export const ask = (title: string, initial = '', yesNo = false) => new Promise<string | null>(done => show({ title, initial, yesNo, done }))
export function Dialogs() {
  const [a, setA] = useState<Ask | null>(null)
  const [v, setV] = useState('')
  show = next => { setV(next.initial); setA(next) }
  if (!a) return null
  const end = (r: string | null) => { a.done(r); setA(null) }
  const submit = () => { if (a.yesNo) end('yes'); else if (v) end(v) }
  return (
    <Sheet title={a.title} close={() => end(null)}>
      {!a.yesNo && <Input autoFocus value={v} onChangeText={setV} onSubmitEditing={submit} autoCapitalize={a.title.startsWith('Type DELETE') ? 'characters' : 'sentences'} />}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Btn title="Cancel" onPress={() => end(null)} style={{ flex: 1 }} />
        <Btn kind="primary" title={a.yesNo || a.title.startsWith('Type DELETE') ? 'Delete' : 'Save'} onPress={submit} style={{ flex: 1 }} />
      </View>
    </Sheet>
  )
}

function Field({ text, icon, label, onPress }: { text: string; icon?: string; label: string; onPress: () => void }) {
  const { c } = useTheme()
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${text}`} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 46, paddingHorizontal: 12, borderWidth: 1, borderColor: c.line, borderRadius: 12, backgroundColor: c.bg }}>
      <Txt w={500}>{text}</Txt>
      {icon && <Icon name={icon} size={18} color={c.mut} />}
    </Pressable>
  )
}

export function Select({ value, options, onChange, label }: { value: string; options: [string, string][]; onChange: (v: string) => void; label: string }) {
  const { c } = useTheme()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Field label={label} text={(options.find(o => o[0] === value)?.[1] ?? options[0]?.[1] ?? '') + '  ▾'} onPress={() => setOpen(true)} />
      {open && (
        <Sheet title={label} close={() => setOpen(false)}>
          <ScrollView>
            {options.map(([id, name]) => (
              <Pressable key={id} onPress={() => { onChange(id); setOpen(false) }} style={{ minHeight: 50, justifyContent: 'center', borderBottomWidth: 1, borderColor: c.line }}>
                <Txt w={id === value ? 800 : 400} style={id === value && { color: c.brand }}>{name}</Txt>
              </Pressable>
            ))}
          </ScrollView>
        </Sheet>
      )}
    </>
  )
}

/** Own date picker, so dates read DD-MMM-YYYY whatever the phone's settings are */
export function DateField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const { c } = useTheme()
  const [open, setOpen] = useState(false)
  const [view, setView] = useState(new Date())
  const y = view.getFullYear(), m = view.getMonth()
  const lead = (new Date(y, m, 1).getDay() + 6) % 7
  const days = Array.from({ length: 42 }, (_, i) => new Date(y, m, i + 1 - lead))
  const pick = (v: string) => { setOpen(false); onChange(v) }
  return (
    <>
      <Field label={label} icon="calendar" text={value ? formatDate(value) : 'DD-MMM-YYYY'} onPress={() => { setView(value ? toDate(value) : new Date()); setOpen(true) }} />
      {open && (
        <Sheet title={`${label}${value ? ': ' + formatDate(value) : ''}`} close={() => setOpen(false)}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Btn small title="«" onPress={() => setView(new Date(y - 1, m, 1))} />
            <Btn small title="‹" onPress={() => setView(new Date(y, m - 1, 1))} />
            <Txt w={700}>{LONG_MONTHS[m]} {y}</Txt>
            <Btn small title="›" onPress={() => setView(new Date(y, m + 1, 1))} />
            <Btn small title="»" onPress={() => setView(new Date(y + 1, m, 1))} />
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <Txt key={d} mut w={700} size={12} style={{ width: '14.28%', textAlign: 'center', paddingBottom: 4 }}>{d}</Txt>)}
            {days.map(d => {
              const id = iso(d), on = id === value
              return (
                <Pressable key={id} accessibilityLabel={formatDate(id)} onPress={() => pick(id)} style={{ width: '14.28%', height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: on ? c.brand : 'transparent', opacity: d.getMonth() === m ? 1 : 0.35 }}>
                  <Txt w={id === iso() ? 800 : 500} style={{ color: on ? c.on : id === iso() ? c.brand : c.ink }}>{d.getDate()}</Txt>
                </Pressable>
              )
            })}
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn title="Clear" onPress={() => pick('')} style={{ flex: 1 }} />
            <Btn kind="primary" title="Today" onPress={() => pick(iso())} style={{ flex: 1 }} />
          </View>
        </Sheet>
      )}
    </>
  )
}

const ROW = 44
function Wheel({ items, value, set }: { items: string[]; value: string; set: (v: string) => void }) {
  const { c } = useTheme()
  const ref = useRef<ScrollViewInstance>(null)
  useEffect(() => { const t = setTimeout(() => ref.current?.scrollTo({ y: Math.max(0, items.indexOf(value) - 2) * ROW, animated: false }), 50); return () => clearTimeout(t) }, [])
  return (
    <ScrollView ref={ref} style={{ height: ROW * 5, flex: 1 }} nestedScrollEnabled>
      {items.map(i => (
        <Pressable key={i} onPress={() => set(i)} style={{ height: ROW, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: i === value ? c.brand : 'transparent' }}>
          <Txt w={700} size={18} style={{ color: i === value ? c.on : c.ink }}>{i}</Txt>
        </Pressable>
      ))}
    </ScrollView>
  )
}

/** Always 12-hour, whatever the phone setting. Value is "HH:MM" or '' */
export function TimeField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const [open, setOpen] = useState(false)
  const [h, setH] = useState('09'), [m, setM] = useState('00'), [half, setHalf] = useState('AM')
  const start = () => {
    const h24 = value ? +value.slice(0, 2) : 9
    setH(pad(h24 % 12 || 12)); setM(value ? value.slice(3, 5) : '00'); setHalf(h24 < 12 ? 'AM' : 'PM'); setOpen(true)
  }
  const pick = (v: string) => { setOpen(false); onChange(v) }
  return (
    <>
      <Field label={label} text={value ? formatTime(value) : '--:-- AM'} onPress={start} />
      {open && (
        <Sheet title={`${label}: ${h}:${m} ${half}`} close={() => setOpen(false)}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Wheel items={Array.from({ length: 12 }, (_, i) => pad(i + 1))} value={h} set={setH} />
            <Wheel items={Array.from({ length: 60 }, (_, i) => pad(i))} value={m} set={setM} />
            <Wheel items={['AM', 'PM']} value={half} set={setHalf} />
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn title="Clear" onPress={() => pick('')} style={{ flex: 1 }} />
            <Btn kind="primary" title="Set time" onPress={() => pick(`${pad(+h % 12 + (half === 'PM' ? 12 : 0))}:${m}`)} style={{ flex: 1 }} />
          </View>
        </Sheet>
      )}
    </>
  )
}
