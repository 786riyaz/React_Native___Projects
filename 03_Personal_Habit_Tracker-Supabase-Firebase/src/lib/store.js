import { DeviceEventEmitter } from 'react-native';
// Data layer: one row per (user_id, key) in public.user_data.
// apiFetch() answers the same paths and shapes as the old /api routes.
import { getSupabase } from './supabase';
import { merge3, updateRow } from './cloud';
import { normalizeTask } from './due';
import { DEFAULT_DAILY_NAMES, DEFAULT_WEEKLY_ITEMS } from './activityConfig';
const KEYS = {
  activities: 'activities',
  meta: 'activity_meta',
  history: 'activity_history',
  todos: 'personal-tracker-todos',
};
export function getDeviceId() {
  try {
    let id = localStorage.getItem('tracker_device_id');
    if (!id) {
      id = `mobile-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem('tracker_device_id', id);
    }
    return id;
  } catch {
    return 'mobile';
  }
}
async function userId() {
  const { data, error } = await getSupabase().auth.getSession();
  if (error) throw error;
  if (!data.session) throw new Error('You are signed out. Sign in again.');
  return data.session.user.id;
}
async function read(key) {
  const uid = await userId();
  const { data, error } = await getSupabase()
    .from('user_data')
    .select('value')
    .eq('user_id', uid)
    .eq('key', key)
    .maybeSingle();
  if (error) throw error;
  return data ? data.value : null;
}
// Changes one row based on its latest cloud value, so other devices' edits are kept.
async function mutate(key, change) {
  return updateRow(getSupabase(), { userId: await userId(), key, device: getDeviceId() }, change);
}
// What the page last saw, used to merge whole-object saves from the Setup page
const seen = {};
function saveMerged(key, value) {
  const base = seen[key];
  seen[key] = value;
  return enqueue(() =>
    mutate(key, (cloud) => (base && cloud ? merge3(base, value, cloud) : value)),
  );
}
// Writes run one at a time, so quick clicks can't overwrite each other.
let ioQueue = Promise.resolve();
function enqueue(task) {
  const run = ioQueue.then(task);
  ioQueue = run.catch(() => {});
  return run;
}
function cleanActivities(acts) {
  const daily = [...new Set((acts?.daily || []).filter(Boolean))];
  const seen = new Set();
  const weekly = [];
  (acts?.weekly || []).forEach((w) => {
    if (!w?.name || seen.has(w.name)) return;
    seen.add(w.name);
    weekly.push({ ...w, days: w.days || [] });
  });
  return { daily, weekly };
}
function cleanMeta(meta) {
  return Object.fromEntries(
    Object.entries(meta || {}).map(([name, v]) => [
      name,
      { category: v?.category || 'Other / Custom', time: v?.time || '' },
    ]),
  );
}
function cleanHistory(history) {
  return Object.fromEntries(
    Object.entries(history || {}).map(([date, e]) => [
      date,
      { ...e, daily: { ...(e?.daily || {}) }, weekly: { ...(e?.weekly || {}) } },
    ]),
  );
}
const asList = (v) => (Array.isArray(v) ? v : []);
async function getActivities() {
  const acts = cleanActivities(await read(KEYS.activities));
  if (acts.daily.length || acts.weekly.length) return acts;
  const defaults = cleanActivities({ daily: DEFAULT_DAILY_NAMES, weekly: DEFAULT_WEEKLY_ITEMS });
  await enqueue(() => mutate(KEYS.activities, (cloud) => cloud || defaults));
  return defaults;
}
async function getTodos() {
  // array order is the order the user arranged
  return asList(await read(KEYS.todos)).map((t) =>
    normalizeTask({ ...t, completed: !!t.completed }),
  );
}
async function updateTodos(change) {
  const result = await enqueue(() =>
    mutate(KEYS.todos, (cloud) => change(asList(cloud).map(normalizeTask))),
  );
  DeviceEventEmitter.emit('todos');
  return result;
}
export const loadTodos = getTodos;
// Activity names are the keys for history and category/time, so a rename moves all three.
// New copies are written before old ones are removed: a failed save loses nothing and can be retried.
function renameActivity({ type, from, to, category, time }) {
  return enqueue(async () => {
    const acts = cleanActivities(await read(KEYS.activities));
    const names = [...acts.daily, ...acts.weekly.map((w) => w.name)];
    const list = type === 'daily' ? acts.daily : acts.weekly.map((w) => w.name);
    const renamed = to !== from;
    if (!list.includes(from)) throw new Error(`"${from}" was changed on another device`);
    if (renamed && names.includes(to)) throw new Error(`"${to}" already exists`);
    // the same name can be both daily and weekly, which share one category/time entry
    const shared = names.filter((n) => n === from).length > 1;

    const editHistory = (edit) =>
      mutate(KEYS.history, (history) =>
        Object.fromEntries(
          Object.entries(history || {}).map(([date, day]) => {
            if (!day?.[type] || !(from in day[type])) return [date, day];
            const entries = { ...day[type] };
            edit(entries);
            return [date, { ...day, [type]: entries }];
          }),
        ),
      );

    if (renamed) await editHistory((e) => (e[to] = e[from]));
    let meta = await mutate(KEYS.meta, (cloud) => ({ ...cloud, [to]: { category, time } }));
    let activities = acts;
    if (renamed) {
      activities = await mutate(KEYS.activities, (cloud) => {
        const next = cleanActivities(cloud || acts);
        return type === 'daily'
          ? { ...next, daily: next.daily.map((n) => (n === from ? to : n)) }
          : { ...next, weekly: next.weekly.map((w) => (w.name === from ? { ...w, name: to } : w)) };
      });
      await editHistory((e) => delete e[from]);
      if (!shared) {
        meta = await mutate(KEYS.meta, (cloud) => {
          const next = { ...cloud };
          delete next[from];
          return next;
        });
      }
    }
    // later saves from the Setup page must merge against the renamed data
    seen[KEYS.activities] = cleanActivities(activities);
    seen[KEYS.meta] = cleanMeta(meta);
    return { activities: seen[KEYS.activities], meta: seen[KEYS.meta] };
  });
}

// Ticks stay on screen while they are being saved. A refresh that started before a tick
// reached the cloud returns the old value, so that tick is laid back on top of the result.
const ticks = new Map();
let clock = 0;

async function getHistory() {
  const started = ++clock;
  const history = cleanHistory(await read(KEYS.history));
  for (const { date, type, name, value, savedAt } of ticks.values()) {
    if (savedAt < started) continue; // this read already includes it
    const day = (history[date] ||= { daily: {}, weekly: {} });
    day[type][name] = value;
  }
  return history;
}

async function saveTick({ date, type, name, value }) {
  const key = JSON.stringify([date, type, name]);
  const tick = { date, type, name, value: !!value, savedAt: Infinity };
  ticks.set(key, tick);
  try {
    await enqueue(() =>
      mutate(KEYS.history, (history) => {
        const day = { daily: {}, weekly: {}, ...history?.[date] };
        day[type] = { ...day[type], [name]: !!value };
        return { ...history, [date]: day };
      }),
    );
    tick.savedAt = ++clock;
  } catch (e) {
    if (ticks.get(key) === tick) ticks.delete(key); // not saved: show what the cloud has
    throw e;
  }
}

async function handle(path, method, body) {
  if (path === '/api/activities/rename') return renameActivity(body);
  if (path === '/api/activities') {
    if (method === 'GET') return (seen[KEYS.activities] = await getActivities());
    await saveMerged(KEYS.activities, cleanActivities(body));
  } else if (path === '/api/activities/meta') {
    if (method === 'GET') return (seen[KEYS.meta] = cleanMeta(await read(KEYS.meta)));
    await saveMerged(KEYS.meta, cleanMeta(body));
  } else if (path === '/api/history') {
    if (method === 'GET') return getHistory();
    await saveTick(body);
  } else if (path === '/api/todos') {
    if (method === 'GET') return getTodos();
    await updateTodos((list) => [...list, body]);
  } else if (path === '/api/todos/reorder') {
    await updateTodos((list) => {
      const from = list.findIndex((t) => t.id === body.from);
      const to = list.findIndex((t) => t.id === body.to);
      if (from < 0 || to < 0) return list;
      const next = [...list];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });
  } else if (path.startsWith('/api/todos/')) {
    const id = Number(path.split('/').pop());
    await updateTodos((list) =>
      method === 'DELETE'
        ? list.filter((t) => Number(t.id) !== id)
        : list.map((t) => (Number(t.id) === id ? { ...t, ...body } : t)),
    );
  } else if (path === '/api/backup') {
    if (method === 'GET') {
      return {
        activities: cleanActivities(await read(KEYS.activities)),
        customMeta: cleanMeta(await read(KEYS.meta)),
        history: cleanHistory(await read(KEYS.history)),
        exportedAt: new Date().toISOString(),
      };
    }
    if (!body?.activities || !body?.history) throw new Error('Invalid backup file');
    // restoring a backup replaces the data on purpose
    for (const [key, value] of [
      [KEYS.activities, cleanActivities(body.activities)],
      [KEYS.meta, cleanMeta(body.customMeta)],
      [KEYS.history, cleanHistory(body.history)],
    ])
      await enqueue(() => mutate(key, () => value));
  } else {
    throw new Error(`Unknown path ${path}`);
  }
  return { ok: true };
}
// Writes run one at a time, and a read never returns data older than the latest write,
// so a background refresh cannot undo what is already on screen.
let netQueue = Promise.resolve();
let writes = 0;
export async function apiFetch(path, options = {}) {
  if ((options.method || 'GET') === 'GET') {
    let result;
    let before;
    do {
      await netQueue;
      before = writes;
      result = await send(path, options);
    } while (before !== writes);
    return result;
  }
  writes++;
  const run = netQueue.then(() => send(path, options));
  netQueue = run.catch(() => {});
  return run;
}
async function send(path, options) {
  const method = options.method || 'GET';
  try {
    const result = await handle(path, method, options.body ? JSON.parse(options.body) : undefined);
    return { ok: true, json: async () => result };
  } catch (e) {
    const action = method === 'GET' ? 'load' : 'save';
    alert(
      `Could not ${action} your data: ${e.message}\nCheck your connection and try again.`,
    );
    throw e;
  }
}
