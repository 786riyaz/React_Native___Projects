// Local notifications on the phone (replaces the web app's VAPID Web Push)
import { Platform } from 'react-native';
import * as N from 'expo-notifications';
import Constants from 'expo-constants';
import { getSupabase } from './lib/supabase';
import { updateRow } from './lib/cloud';
import { getDeviceId } from './lib/store';
import { dueAt } from './lib/due';
import { loadTodos } from './lib/store';

N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });
export const isOn = () => localStorage.getItem('tracker_reminders') === '1';
let queue = Promise.resolve();
let registered = null; // { userId, token } once the server can push to this phone
export let pushError = '';

async function saveDevice(userId, change) {
  await updateRow(getSupabase(), { userId, key: 'expo-push-devices', device: getDeviceId() }, (old) => change(old || []));
}
// true = the server sends reminders (tasks from any device, app closed)
async function usePush() {
  try {
    const { data } = await getSupabase().auth.getSession();
    const userId = data.session?.user.id;
    if (!userId) return false;
    if (registered?.userId === userId) return true;
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    const token = (await N.getExpoPushTokenAsync({ projectId })).data;
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    await saveDevice(userId, (old) => [...old.filter((d) => d.token !== token), { token, timeZone }]);
    registered = { userId, token };
    pushError = '';
    return true;
  } catch (e) {
    pushError = e.message;
    return false;
  }
}
// cancel everything, then schedule the next 60 open tasks (iOS keeps at most 64)
export function sync() {
  queue = queue.then(async () => {
    if (isOn()) await channel();
    // with server push, local copies would show every reminder twice
    const list = isOn() && !(await usePush()) ? await loadTodos() : [];
    await N.cancelAllScheduledNotificationsAsync();
    const next = list.filter((t) => !t.completed && t.due && dueAt(t) > new Date()).sort((a, b) => dueAt(a) - dueAt(b)).slice(0, 60);
    for (const t of next)
      await N.scheduleNotificationAsync({
        content: { title: '⏰ Personal Habit Tracker', body: `${t.task} (${t.category})` },
        trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: dueAt(t), channelId: 'reminders' },
      });
  }).catch((e) => console.warn('Reminders:', e.message));
  return queue;
}
const channel = () => Platform.OS === 'android' && N.setNotificationChannelAsync('reminders', { name: 'Task reminders', importance: N.AndroidImportance.HIGH });
// fires in 5 seconds; returns how many task reminders are waiting (null = notifications blocked)
export async function test() {
  if (!(await setOn(true))) return null;
  const count = (await N.getAllScheduledNotificationsAsync()).length;
  await N.scheduleNotificationAsync({
    content: { title: '✅ Personal Habit Tracker', body: 'Reminders are working on this phone.' },
    trigger: { type: N.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: 'reminders' },
  });
  return count;
}
export async function setOn(on) {
  if (on) {
    await channel();
    if (!(await N.requestPermissionsAsync()).granted) return false;
  }
  localStorage.setItem('tracker_reminders', on ? '1' : '0');
  if (!on && registered) {
    const { userId, token } = registered;
    registered = null;
    await saveDevice(userId, (old) => old.filter((d) => d.token !== token)).catch(() => {});
  }
  await sync();
  return on;
}
