// Touch drag and drop: hold the grip handle, move, release. Works in Expo Go without extra native code.
import { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react'
import { Animated, PanResponder, ScrollView, StyleProp, View, ViewStyle, ViewInstance, ScrollViewInstance } from 'react-native'
import { useTheme } from './theme'
import { Icon, Txt } from './ui'

type Rect = { x: number; y: number; w: number; h: number }
type Target = { ref: ViewInstance; data: any; fixed: boolean; rect?: Rect }
type Drag = { id: string; label: string; data: any }
type Ctx = {
  targets: Map<string, Target>; overId: string | null; dragging: Drag | null
  start: (d: Drag, y: number) => void; move: (y: number, x: number) => void; end: (drop: boolean) => void
  measure: (t: Target) => void
}
const DragCtx = createContext<Ctx>(null!)

type Props = { children: ReactNode; onDrop: (id: string, data: any, overId: string, overData: any) => void; floating?: (d: Drag) => ReactNode }
export function DragArea({ children, onDrop, floating }: Props) {
  const { c } = useTheme()
  const [dragging, setDragging] = useState<Drag | null>(null)
  const [overId, setOverId] = useState<string | null>(null)
  const targets = useRef(new Map<string, Target>()).current
  const root = useRef<ViewInstance>(null), scroller = useRef<ScrollViewInstance>(null)
  const ghost = useRef(new Animated.Value(0)).current
  const s = useRef({ drag: null as Drag | null, over: null as string | null, x: 0, y: 0, scroll: 0, startScroll: 0, top: 0, height: 0, viewH: 0, contentH: 0, timer: null as ReturnType<typeof setInterval> | null }).current

  const measure = (t: Target) => t.ref.measureInWindow((x, y, w, h) => { t.rect = { x, y, w, h } })
  const hit = () => {
    let best: string | null = null, area = Infinity
    targets.forEach((t, id) => {
      const r = t.rect
      if (!r || !s.drag || id.startsWith('list:') !== s.drag.id.startsWith('list:')) return
      const y = s.y + (t.fixed ? 0 : s.scroll - s.startScroll)
      if (s.x >= r.x && s.x <= r.x + r.w && y >= r.y && y <= r.y + r.h && (t.fixed ? 0 : r.w * r.h) < area) { best = id; area = t.fixed ? 0 : r.w * r.h }
    })
    if (best !== s.over) { s.over = best; setOverId(best) }
  }
  const stopScroll = () => { if (s.timer) clearInterval(s.timer); s.timer = null }
  const start = (d: Drag, y: number) => {
    s.drag = d; s.over = null; s.startScroll = s.scroll; s.y = y
    root.current?.measureInWindow((_x, top, _w, height) => { s.top = top; s.height = height; ghost.setValue(y - top - 28) })
    targets.forEach(measure)
    setDragging(d)
  }
  const move = (y: number, x: number) => {
    s.x = x; s.y = y
    ghost.setValue(y - s.top - 28)
    hit()
    if (s.over && targets.get(s.over)?.fixed) return stopScroll()
    const dir = y > s.top + s.height - 70 ? 1 : y < s.top + 70 ? -1 : 0
    if (!dir) return stopScroll()
    stopScroll()
    s.timer = setInterval(() => {
      const next = Math.max(0, Math.min(s.contentH - s.viewH, s.scroll + dir * 12))
      s.scroll = next
      scroller.current?.scrollTo({ y: next, animated: false })
      hit()
    }, 16)
  }
  const end = (drop: boolean) => {
    stopScroll()
    const d = s.drag, id = s.over
    s.drag = null; s.over = null
    setDragging(null); setOverId(null)
    if (drop && d && id && id !== d.id) onDrop(d.id, d.data, id, targets.get(id)?.data)
  }
  useEffect(() => stopScroll, [])

  return (
    <DragCtx.Provider value={{ targets, overId, dragging, start, move, end, measure }}>
      <View ref={root} collapsable={false} style={{ flex: 1 }}>
        <ScrollView ref={scroller} scrollEnabled={!dragging} keyboardShouldPersistTaps="handled" scrollEventThrottle={16}
          onScroll={e => { if (!s.timer) s.scroll = e.nativeEvent.contentOffset.y }}
          onLayout={e => { s.viewH = e.nativeEvent.layout.height }}
          onContentSizeChange={(_w, h) => { s.contentH = h }}
          contentContainerStyle={{ padding: 14, paddingBottom: 40, gap: 12 }}>
          {children}
        </ScrollView>
        {dragging && floating?.(dragging)}
        {dragging && (
          <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 20, right: 20, top: 0, transform: [{ translateY: ghost }], backgroundColor: c.card, borderColor: c.brand, borderWidth: 2, borderRadius: 14, padding: 14, opacity: 0.95, elevation: 8 }}>
            <Txt w={700} numberOfLines={1}>{dragging.label}</Txt>
          </Animated.View>
        )}
      </View>
    </DragCtx.Provider>
  )
}

export function Drop({ id, data, children, style, fixed = false }: { id: string; data: any; children: ReactNode; style?: StyleProp<ViewStyle>; fixed?: boolean }) {
  const { c } = useTheme()
  const ctx = useContext(DragCtx)
  const ref = useRef<ViewInstance>(null)
  const target = useRef({ data, fixed } as Target).current
  target.data = data
  useEffect(() => {
    target.ref = ref.current!
    ctx.targets.set(id, target)
    if (fixed) ctx.measure(target)
    return () => { ctx.targets.delete(id) }
  }, [id])
  const over = ctx.overId === id && ctx.dragging?.id !== id
  return (
    <View ref={ref} collapsable={false} style={[style, over && { borderColor: c.brand, borderWidth: 2, borderStyle: 'dashed', borderRadius: 14 }]}
      onLayout={() => { if (fixed && target.ref) ctx.measure(target) }}>
      {children}
    </View>
  )
}

export function Handle({ id, data, label }: { id: string; data: any; label: string }) {
  const { c } = useTheme()
  const ctx = useContext(DragCtx)
  const latest = useRef({ ctx, id, data, label })
  latest.current = { ctx, id, data, label }
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onStartShouldSetPanResponderCapture: () => true,
    onPanResponderTerminationRequest: () => false,
    onShouldBlockNativeResponder: () => true,
    onPanResponderGrant: e => { const p = latest.current; p.ctx.start({ id: p.id, data: p.data, label: p.label }, e.nativeEvent.pageY) },
    onPanResponderMove: (_e, g) => latest.current.ctx.move(g.moveY, g.moveX),
    onPanResponderRelease: () => latest.current.ctx.end(true),
    onPanResponderTerminate: () => latest.current.ctx.end(false),
  })).current
  return (
    <View {...pan.panHandlers} accessibilityLabel={'Drag ' + label} style={{ width: 34, height: 44, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="grip" color={c.mut} />
    </View>
  )
}
