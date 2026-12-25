import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, AppState, Easing, PanResponder, Platform, KeyboardAvoidingView, LayoutAnimation, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Picker from '@react-native-community/datetimepicker';
import { getSupabase } from './lib/supabase';
import { apiFetch, getDeviceId } from './lib/store';
import { CATEGORY_META, getDailyMeta } from './lib/activityConfig';
import { MOTION_MS, useColor, Fade } from './motion';
import { toDate, toTime, fmtDate, fmtTime } from './lib/due';

export const THEMES = {
  dark: { bg: '#0b0f19', card: '#151b2b', soft: '#202840', border: '#252d42', text: '#f1f5f9', muted: '#8d98af', accent: '#8b5cf6', danger: '#f87171' },
  light: { bg: '#f4f5fb', card: '#ffffff', soft: '#eeeafd', border: '#e6e8f0', text: '#111827', muted: '#6b7280', accent: '#6d28d9', danger: '#dc2626' },
  purple: { bg: '#180428', card: '#27103f', soft: '#3a1a5c', border: '#452064', text: '#faf5ff', muted: '#bfa6e0', accent: '#a855f7', danger: '#fb7185' },
};
export const Theme = createContext(THEMES.dark);
export const useTheme = () => useContext(Theme);
export const OK = '#22c55e';
export const T = ({ style, muted, b, ...p }) => { const c = useTheme(); return <Text {...p} style={[{ color: muted ? c.muted : c.text, fontWeight: b ? '700' : '400', fontSize: 15 }, style]} />; };
export const Card = ({ style, ...p }) => { const c = useTheme(); return <View {...p} style={[{ backgroundColor: c.card, borderRadius: 18, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: c.border }, style]} />; };
export const Row = ({ style, ...p }) => <View {...p} style={[{ flexDirection: 'row', alignItems: 'center', gap: 10 }, style]} />;
// list row with a bottom divider only
export function Line({ done, style, ...p }) {
  const c = useTheme();
  const backgroundColor = useColor(done ? c.accent + '26' : c.accent + '00');
  return <Animated.View {...p} style={[{ paddingVertical: 12, paddingHorizontal: 8, borderBottomWidth: 1, borderColor: c.muted + '55', backgroundColor }, style]} />;
}
// drag the grip to move a row among its siblings
export function DragRow({ index, count, heights, onMove, children }) {
  const c = useTheme();
  const y = useRef(new Animated.Value(0)).current;
  const [lifted, setLifted] = useState(false);
  const live = useRef();
  live.current = { index, count, heights, onMove };
  const release = () => { y.setValue(0); setLifted(false); };
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onStartShouldSetPanResponderCapture: () => true,
    onPanResponderTerminationRequest: () => false,
    onShouldBlockNativeResponder: () => true,
    onPanResponderGrant: () => setLifted(true),
    onPanResponderMove: (_e, g) => y.setValue(g.dy),
    onPanResponderTerminate: release,
    onPanResponderRelease: (_e, g) => {
      const { index, count, heights, onMove } = live.current;
      const step = g.dy > 0 ? 1 : -1;
      let to = index;
      let left = Math.abs(g.dy);
      while (to + step >= 0 && to + step < count && left > (heights[to + step] || 60) / 2) {
        left -= heights[to + step] || 60;
        to += step;
      }
      release();
      if (to !== index) onMove(to);
    },
  })).current;
  const grip = <View {...pan.panHandlers} accessibilityLabel="Drag to reorder" style={{ padding: 6 }}><MaterialCommunityIcons name="drag-vertical" size={24} color={c.muted} /></View>;
  return (
    <Animated.View onLayout={(e) => { heights[index] = e.nativeEvent.layout.height; }} style={{ transform: [{ translateY: y }], zIndex: lifted ? 10 : 0, elevation: lifted ? 8 : 0, opacity: lifted ? 0.85 : 1 }}>
      {children(grip)}
    </Animated.View>
  );
}
export const smooth = () => LayoutAnimation.configureNext(LayoutAnimation.create(MOTION_MS, 'easeInEaseOut', 'opacity'));
export const Title = ({ children, right, color }) => <Row style={{ marginTop: 6, marginBottom: 8, paddingHorizontal: 4 }}><T b muted style={[{ flex: 1, fontSize: 13, textTransform: 'uppercase' }, color && { color }]}>{children}</T>{!!right && <T muted b>{right}</T>}</Row>;
export function Icon({ name, onPress, color, size = 22, label, style }) {
  const c = useTheme();
  const icon = <Ionicons name={name} size={size} color={color || c.text} />;
  return onPress ? <Pressable onPress={onPress} hitSlop={8} accessibilityLabel={label || name} style={({ pressed }) => [{ padding: 6, opacity: pressed ? 0.5 : 1 }, style]}>{icon}</Pressable> : icon;
}
export function Btn({ title, onPress, ghost, disabled, style, icon, color }) {
  const c = useTheme();
  const fg = ghost ? color || c.text : '#fff';
  const bg = useColor(ghost ? c.soft : c.accent);
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [{ opacity: disabled || pressed ? 0.6 : 1 }, style]}>
      <Animated.View style={{  flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center', backgroundColor: bg, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 16 }}>
      {icon && <Ionicons name={icon} size={18} color={fg} />}
      <Text style={{ color: fg, fontWeight: '700', fontSize: 15 }}>{title}</Text>
      </Animated.View>
    </Pressable>
  );
}
export function Input({ icon, style, secureTextEntry, ...props }) {
  const c = useTheme();
  const [show, setShow] = useState(false);
  return (
    <Row style={[{ backgroundColor: c.soft, borderRadius: 14, paddingHorizontal: 14, marginBottom: 12 }, style]}>
      {icon && <Ionicons name={icon} size={18} color={c.muted} />}
      <TextInput placeholderTextColor={c.muted} {...props} secureTextEntry={secureTextEntry && !show} autoCapitalize={secureTextEntry ? 'none' : props.autoCapitalize} autoCorrect={secureTextEntry ? false : props.autoCorrect} style={{ flex: 1, color: c.text, fontSize: 16, paddingVertical: 13 }} />
      {secureTextEntry && <Icon name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={c.muted} label={show ? 'Hide password' : 'Show password'} onPress={() => setShow(!show)} />}
    </Row>
  );
}
export function Chips({ options, value, onPick, scroll }) {
  const c = useTheme();
  const chips = options.map((o) => {
    const on = Array.isArray(value) ? value.includes(o) : value === o;
    return <Pressable key={o} onPress={() => onPick(o)} style={{ paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, backgroundColor: on ? c.accent : c.soft }}><T b={on} style={[{ fontSize: 13 }, on && { color: '#fff' }]}>{o}</T></Pressable>;
  });
  return scroll ? <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12, flexGrow: 0 }} contentContainerStyle={{ gap: 8 }}>{chips}</ScrollView> : <Row style={{ flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>{chips}</Row>;
}
export const Pill = ({ category }) => {
  const m = CATEGORY_META[category] || CATEGORY_META['Other / Custom'];
  return <Text style={{ backgroundColor: m.color + '30', fontSize: 11, color: useTheme().text, borderRadius: 8, overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 3 }}>{m.icon} {category}</Text>;
};
export function Check({ on, onPress }) {
  const c = useTheme();
  return <Fade on={on}><Icon name={on ? 'checkmark-circle' : 'ellipse-outline'} size={28} color={on ? OK : c.muted} onPress={onPress} label={on ? 'Mark as not completed' : 'Mark as completed'} /></Fade>;
}
export const Bar = ({ value, color = '#fff', track = '#ffffff40' }) => <View style={{ height: 8, borderRadius: 4, backgroundColor: track, overflow: 'hidden' }}><View style={{ height: 8, width: `${value * 100}%`, backgroundColor: color }} /></View>;
export function Hero({ title, done, total }) {
  const c = useTheme();
  const white = { color: '#fff' };
  return (
    <View style={{ backgroundColor: c.accent, borderRadius: 22, padding: 18, marginBottom: 14, gap: 10 }}>
      <Row><View style={{ flex: 1 }}><T b style={[white, { fontSize: 17 }]}>{title}</T><T style={white}>{done} of {total} completed</T></View><Fade on={done + '/' + total}><T b style={[white, { fontSize: 32 }]}>{total ? Math.round((done / total) * 100) : 0}%</T></Fade></Row>
      <Bar value={total ? done / total : 0} />
    </View>
  );
}
export const Empty = ({ icon, text }) => <View style={{ alignItems: 'center', padding: 30, gap: 8 }}><Icon name={icon} size={44} color={useTheme().muted} /><T muted style={{ textAlign: 'center' }}>{text}</T></View>;
export function Sheet({ visible, title, onClose, children }) {
  const c = useTheme();
  const rise = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!visible) return rise.setValue(0);
    Animated.timing(rise, { toValue: 1, duration: MOTION_MS, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [visible]);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: '#0008' }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <Animated.View style={{ transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) }], backgroundColor: c.card, borderTopLeftRadius: 26, borderTopRightRadius: 26, maxHeight: '85%', padding: 18, paddingBottom: 30 }}>
          <Row style={{ marginBottom: 14 }}><T b style={{ flex: 1, fontSize: 19 }}>{title}</T><Icon name="close" onPress={onClose} label="Close" /></Row>
          <ScrollView keyboardShouldPersistTaps="handled">{children}</ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
export function Screen({ children, onAdd }) {
  const c = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: onAdd ? 100 : 24 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      {onAdd && <Pressable onPress={onAdd} accessibilityLabel="Add" style={{ position: 'absolute', right: 20, bottom: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center', elevation: 6, boxShadow: '0 6px 16px #0005' }}><Ionicons name="add" size={32} color="#fff" /></Pressable>}
    </View>
  );
}
// date / time field. value: "YYYY-MM-DD" or "HH:mm"
export function When({ mode, value, onChange, clearable }) {
  const [open, setOpen] = useState(false);
  const c = useTheme();
  const date = !value ? new Date() : new Date(mode === 'date' ? `${value}T12:00:00` : `${toDate(new Date())}T${value}:00`);
  return (
    <Row style={{ flexWrap: 'wrap' }}>
      <Btn ghost title={value ? (mode === 'date' ? fmtDate(value) : fmtTime(value)) : mode === 'date' ? '📅 Date' : '🕒 Time'} onPress={() => setOpen(!open)} />
      {clearable && !!value && <Btn ghost title="✕" onPress={() => onChange('')} />}
      {open && (
        <Picker mode={mode} value={date} is24Hour={false} locale={mode === 'time' ? 'en_US' : undefined} themeVariant={c === THEMES.light ? 'light' : 'dark'} display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(e, d) => { if (Platform.OS !== 'ios') setOpen(false); if (e.type !== 'dismissed' && d) onChange(mode === 'date' ? toDate(d) : toTime(d)); }} />
      )}
    </Row>
  );
}
// Loads paths, and reloads when another device changes data or the app is reopened
export function useData(...paths) {
  const [data, setData] = useState(null);
  const [version, setVersion] = useState(0);
  const reload = () => setVersion((v) => v + 1);
  useEffect(() => {
    const supabase = getSupabase();
    const channel = supabase.channel(`user_data-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'user_data' }, (p) => p.new?.device !== getDeviceId() && reload())
      .subscribe();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && reload());
    return () => { sub.remove(); supabase.removeChannel(channel); };
  }, []);
  useEffect(() => {
    Promise.all(paths.map((p) => apiFetch(p).then((r) => r.json()))).then((d) => setData((old) => { if (JSON.stringify(old) === JSON.stringify(d)) return old; smooth(); return d; })).catch(() => {});
  }, [version]);
  return [data, setData, reload];
}
export const Loading = () => <ActivityIndicator style={{ margin: 40 }} />;
export const byTime = (names, meta) => [...names].sort((a, b) => getDailyMeta(a, meta).sortKey.localeCompare(getDailyMeta(b, meta).sortKey));
export const dayOf = (date) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${date}T12:00:00`).getDay()];
