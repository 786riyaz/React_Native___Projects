import { useEffect, useRef, useState } from 'react';
import { Alert, Image, Linking, Pressable, View, Animated, AppState, Easing } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { getSupabase, isConfigured } from './src/lib/supabase';
import { apiFetch } from './src/lib/store';
import { toDate, fmtDate } from './src/lib/due';
import * as Reminders from './src/reminders';
import { Theme, THEMES, T, Btn, Row, Sheet, Icon } from './src/ui';
import { MOTION_MS, Fade } from './src/motion';
import Auth from './src/screens/Auth';
import Tracker from './src/screens/Tracker';
import Todo from './src/screens/Todo';
import Dashboard from './src/screens/Dashboard';
import Month from './src/screens/Month';
import Setup from './src/screens/Setup';

const SCREENS = { Tracker, ToDo: Todo, Dashboard, Month, Setup };
const TABS = { Tracker: 'checkmark-done-circle', ToDo: 'list-circle', Dashboard: 'stats-chart', Month: 'calendar', Setup: 'settings' };
const GH = 'https://github.com/786riyaz';
const LINKS = [
  ['Web', 'https://habit-tracker-riyaz.vercel.app/tracker'],
  ['Web - Stand Alone', 'https://786riyaz.github.io/Personal_Habit_Tracker___ReactJS'],
  ['Windows', `${GH}/Electron___Projects/releases/tag/Habit_Tracker_2_SupaBase`],
  ['Windows - Stand Alone', `${GH}/Electron___Projects/releases/tag/Habit_Tracker_1`],
  ['Android APK', `${GH}/React_Native___Projects/releases/tag/Habit_Tracker_1_SupaBase`],
  ['Android APK - Stand Alone', `${GH}/React_Native___Projects/releases/tag/Habit_Tracker_1`],
];

export default function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [session, setSession] = useState(undefined);
  const [tab, setTab] = useState('Tracker');
  const [remind, setRemind] = useState(Reminders.isOn());
  const [menu, setMenu] = useState(null); // null, 'main' or 'links'
  const [refresh, setRefresh] = useState(0);
  const c = THEMES[theme] || THEMES.dark;

  useEffect(() => {
    if (!isConfigured) return;
    const { data } = getSupabase().auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  // keep reminders current: at sign in, on reopening, and when tasks change on another device
  useEffect(() => {
    if (!session) return;
    Reminders.sync();
    const supabase = getSupabase();
    const channel = supabase.channel('reminder-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'user_data' }, () => Reminders.sync())
      .subscribe();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && Reminders.sync());
    return () => { sub.remove(); supabase.removeChannel(channel); };
  }, [session?.user.id]);
  const fade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: MOTION_MS, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [tab, refresh]);
  async function testNotification() {
    const count = await Reminders.test();
    if (count === null) return Alert.alert('Notifications are blocked', 'Allow them in your phone settings.');
    setRemind(true);
    Alert.alert('Test sent', `It should appear in 5 seconds.\n\n${Reminders.pushError
      ? `Reminders from other devices: OFF (${Reminders.pushError}). Scheduled on this phone: ${count}`
      : 'Reminders from other devices: ON'}`);
  }

  function cycle() {
    const names = Object.keys(THEMES);
    const next = names[(names.indexOf(theme) + 1) % names.length];
    localStorage.setItem('theme', next);
    setTheme(next);
  }
  async function signOut() {
    await Reminders.setOn(false);
    setRemind(false);
    await getSupabase().auth.signOut({ scope: 'local' });
  }
  async function exportBackup() {
    try {
      const data = await (await apiFetch('/api/backup')).json();
      const file = new File(Paths.cache, `personal-habit-tracker-backup-${fmtDate(new Date()).replaceAll(' ', '-')}.json`);
      file.create({ overwrite: true });
      file.write(JSON.stringify(data, null, 2));
      await Sharing.shareAsync(file.uri, { mimeType: 'application/json' });
    } catch (e) { Alert.alert('Export failed', e.message); }
  }
  async function importBackup() {
    const res = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
    if (res.canceled) return;
    setMenu(null);
    Alert.alert('Import backup', 'This will overwrite all current data. Continue?', [
      { text: 'Cancel' },
      { text: 'Overwrite', style: 'destructive', onPress: async () => {
        try {
          await apiFetch('/api/backup', { method: 'POST', body: await new File(res.assets[0].uri).text() });
          setRefresh((n) => n + 1);
        } catch (e) { Alert.alert('Import failed', e.message); }
      } },
    ]);
  }

  const Current = SCREENS[tab];
  const item = (icon, text, onPress, color) => (
    <Pressable key={text} onPress={onPress}><Row style={{ paddingVertical: 14, gap: 14 }}><Icon name={icon} color={color || c.accent} /><T style={color && { color }}>{text}</T></Row></Pressable>
  );
  async function toggleReminders() {
    const on = await Reminders.setOn(!remind);
    if (!remind && !on) Alert.alert('Notifications are blocked', 'Allow them in your phone settings.');
    setRemind(on);
  }
  return (
    <SafeAreaProvider>
      <Theme.Provider value={c}>
        <Fade on={theme} style={{ flex: 1, backgroundColor: c.bg }}>
        <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
          <StatusBar style={theme === 'light' ? 'dark' : 'light'} />
          {!isConfigured ? (
            <T style={{ padding: 20 }}>Supabase is not set up. Add your URL and key to the .env file, then run: npx expo start -c</T>
          ) : session === undefined ? null : !session ? (
            <Auth />
          ) : (
            <>
              <Row style={{ paddingHorizontal: 20, paddingVertical: 10 }}>
                <Image source={require('./assets/logo.png')} style={{ width: 40, height: 40 }} />
                <View style={{ flex: 1 }}><T b style={{ fontSize: 26 }}>{tab}</T><T muted style={{ fontSize: 12 }}>Personal Habit Tracker · {fmtDate(new Date())}</T></View>
                <Icon name={remind ? 'notifications' : 'notifications-off-outline'} label="Reminders" onPress={toggleReminders} />
                <Icon name="ellipsis-horizontal-circle" size={28} label="Menu" onPress={() => setMenu('main')} />
              </Row>
              <Animated.View style={{ flex: 1, opacity: fade, transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }} key={`${session.user.id}-${tab}-${refresh}`}><Current /></Animated.View>
              <Row style={{ backgroundColor: c.card, borderTopWidth: 1, borderColor: c.border, gap: 0, paddingVertical: 8 }}>
                {Object.entries(TABS).map(([name, icon]) => (
                  <Pressable key={name} onPress={() => setTab(name)} style={{ flex: 1, alignItems: 'center', gap: 3 }}>
                    <View style={{ paddingHorizontal: 14, paddingVertical: 4, borderRadius: 16, backgroundColor: tab === name ? c.soft : 'transparent' }}><Icon name={tab === name ? icon : `${icon}-outline`} color={tab === name ? c.accent : c.muted} /></View>
                    <T style={{ fontSize: 11, color: tab === name ? c.accent : c.muted }}>{name}</T>
                  </Pressable>
                ))}
              </Row>
            </>
          )}
          <Sheet visible={!!menu && !!session} title={menu === 'links' ? 'Get App' : 'Menu'} onClose={() => setMenu(null)}>
            {menu === 'links' ? LINKS.map(([text, url]) => item('open-outline', text, () => Linking.openURL(url))) : [
              <T key="e" muted style={{ marginBottom: 8 }}>{session?.user.email}</T>,
              item('color-palette-outline', `Theme: ${theme}`, cycle),
              item(remind ? 'notifications' : 'notifications-off-outline', `Reminders: ${remind ? 'on' : 'off'}`, toggleReminders),
              item('paper-plane-outline', 'Send test notification', testNotification),
              item('battery-charging-outline', 'Phone settings (battery, autostart)', () => Linking.openSettings()),
              item('download-outline', 'Export backup', exportBackup),
              item('cloud-upload-outline', 'Import backup', importBackup),
              item('phone-portrait-outline', 'Get App', () => setMenu('links')),
              item('log-out-outline', 'Sign out', () => { setMenu(null); signOut(); }, c.danger),
            ]}
          </Sheet>
        </SafeAreaView>
        </Fade>
      </Theme.Provider>
    </SafeAreaProvider>
  );
}
