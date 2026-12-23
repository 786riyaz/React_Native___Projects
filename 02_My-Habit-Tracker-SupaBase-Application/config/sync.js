// Keeps AsyncStorage (offline cache) in step with the Supabase "user_data" table.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { AppState } from "react-native";
import "react-native-url-polyfill/auto";
import { merge3, same, updateRow } from "./cloud";
import { SUPABASE_KEY, SUPABASE_URL } from "./supabaseConfig";
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
AppState.addEventListener("change", (s) =>
  s === "active"
    ? supabase.auth.startAutoRefresh()
    : supabase.auth.stopAutoRefresh(),
);
const KEYS = [
  "activities",
  "activity_history",
  "activity_meta",
  "personal-tracker-todos",
];
const DIRTY = "sync_dirty";
const OWNER = "sync_owner";
const device = `mobile-${Date.now()}-${Math.random().toString(36).slice(2)}`;
let userId = null;
let dirty = new Set();
let net = Promise.resolve(); // network jobs, one at a time
let disk = Promise.resolve(); // local writes, one at a time
const onNet = (fn) => (net = net.then(fn, fn));
const onDisk = (fn) => (disk = disk.then(fn, fn));
const listeners = new Set();
// jsonb reorders object keys, so compare with sorted keys
const canon = (v) =>
  JSON.stringify(v, (_, x) =>
    x && typeof x === "object" && !Array.isArray(x)
      ? Object.fromEntries(
          Object.entries(x).sort(([a], [b]) => a.localeCompare(b)),
        )
      : x,
  );
const persistDirty = () =>
  AsyncStorage.setItem(DIRTY, JSON.stringify([...dirty]));
export const read = async (key) => {
  await disk;
  const raw = await AsyncStorage.getItem(key);
  return raw ? JSON.parse(raw) : null;
};
const BASE = "base_"; // last cloud value this device saw

async function upload() {
  let changed = false;
  for (const key of [...dirty]) {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) continue;
    const mine = JSON.parse(raw);
    const base = JSON.parse((await AsyncStorage.getItem(BASE + key)) || "null");
    let value;
    try {
      value = await updateRow(supabase, { userId, key, device }, (cloud) =>
        cloud === null || base === null ? mine : merge3(base, mine, cloud),
      );
    } catch (e) {
      console.warn("Upload failed:", e.message);
      break;
    }
    await onDisk(async () => {
      if ((await AsyncStorage.getItem(key)) !== raw)
        return AsyncStorage.setItem(BASE + key, raw);
      if (!same(value, mine)) changed = true;
      await AsyncStorage.setItem(key, JSON.stringify(value));
      await AsyncStorage.setItem(BASE + key, JSON.stringify(value));
      dirty.delete(key);
      await persistDirty();
    });
  }
  return changed;
}

const push = async () => (await upload()) && listeners.forEach((fn) => fn());

export function save(key, value) {
  return onDisk(async () => {
    const old = await AsyncStorage.getItem(key);
    if (old !== null && canon(JSON.parse(old)) === canon(value)) return;
    await AsyncStorage.setItem(key, JSON.stringify(value));
    dirty.add(key);
    await persistDirty();
    onNet(push);
  });
}
// First sign-in on this phone: keep phone-only history and tasks
function merge(key, mine, cloud) {
  if (key === "personal-tracker-todos") {
    const ids = new Set(cloud.map((t) => t.id));
    return [...cloud, ...mine.filter((t) => !ids.has(t.id))];
  }
  if (key === "activity_history") {
    const out = { ...mine };
    for (const [date, day] of Object.entries(cloud))
      out[date] = {
        daily: { ...mine[date]?.daily, ...day.daily },
        weekly: { ...mine[date]?.weekly, ...day.weekly },
      };
    return out;
  }
  return cloud;
}
export const pull = (first = false) =>
  onNet(async () => {
    const merged = first ? false : await upload();
    const { data, error } = await supabase
      .from("user_data")
      .select("key, value");
    if (error) {
      console.warn("Download failed:", error.message);
      return merged;
    }
    let changed = merged;
    await onDisk(async () => {
      for (const { key, value } of data) {
        if (!first && dirty.has(key)) continue;
        await AsyncStorage.setItem(BASE + key, JSON.stringify(value));
        const raw = await AsyncStorage.getItem(key);
        const next = first && raw ? merge(key, JSON.parse(raw), value) : value;
        if (canon(next) !== canon(value)) dirty.add(key);
        else dirty.delete(key);
        if (raw && canon(JSON.parse(raw)) === canon(next)) continue;
        await AsyncStorage.setItem(key, JSON.stringify(next));
        changed = true;
      }
      // data that exists only on this phone
      const remote = new Set(data.map((r) => r.key));
      for (const k of KEYS)
        if (!remote.has(k) && (await AsyncStorage.getItem(k)) !== null)
          dirty.add(k);
      await persistDirty();
    });
    await upload();
    if (first) await AsyncStorage.setItem(OWNER, userId);
    return changed;
  });
const refresh = async () => {
  if (await pull()) listeners.forEach((fn) => fn());
};
const clearLocal = () => {
  dirty = new Set();
  return AsyncStorage.multiRemove([
    ...KEYS,
    ...KEYS.map((k) => BASE + k),
    DIRTY,
    OWNER,
  ]);
};
export async function start(id) {
  userId = id;
  const owner = await AsyncStorage.getItem(OWNER);
  if (owner && owner !== id) await clearLocal();
  dirty = new Set(JSON.parse((await AsyncStorage.getItem(DIRTY)) || "[]"));
  // returning user: open at once with local data, refresh in background
  if (owner === id) return;
  await pull(true);
}
export function watch(onChange) {
  listeners.add(onChange);
  const channel = supabase
    .channel("user_data")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "user_data" },
      (p) => {
        if (p.new?.device !== device) refresh();
      },
    )
    .subscribe();
  const sub = AppState.addEventListener(
    "change",
    (s) => s === "active" && refresh(),
  );
  refresh();
  return () => {
    listeners.delete(onChange);
    supabase.removeChannel(channel);
    sub.remove();
  };
}
export async function flush() {
  await disk;
  await onNet(push);
  return dirty.size === 0;
}
export async function signOut() {
  await supabase.auth.signOut({ scope: "local" });
  await disk;
  await clearLocal();
}
