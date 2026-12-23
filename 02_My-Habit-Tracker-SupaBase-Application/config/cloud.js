// Shared by web, desktop and mobile: safe writes to public.user_data.
// Each client merges its own changes into the latest cloud value instead of overwriting it.
const canon = (v) =>
  JSON.stringify(v, (_, x) =>
    x && typeof x === "object" && !Array.isArray(x)
      ? Object.fromEntries(
          Object.entries(x).sort(([a], [b]) => a.localeCompare(b)),
        )
      : x,
  );
export const same = (a, b) => canon(a) === canon(b);
const isObject = (v) => v && typeof v === "object" && !Array.isArray(v);
const idOf = (x) => (isObject(x) ? String(x.id ?? x.name) : String(x));

// base = last value this device saw, mine = local value, theirs = cloud value
export function merge3(base, mine, theirs) {
  if (same(mine, theirs) || same(mine, base)) return theirs;
  if (same(theirs, base)) return mine;
  if (Array.isArray(mine) && Array.isArray(theirs))
    return mergeList(base || [], mine, theirs);
  if (isObject(mine) && isObject(theirs)) {
    const out = {};
    for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
      if (k in mine && k in theirs)
        out[k] = merge3(base?.[k], mine[k], theirs[k]);
      else if (!base || !(k in base)) out[k] = k in mine ? mine[k] : theirs[k]; // added
      // otherwise it was deleted on one side
    }
    return out;
  }
  return mine;
}

function mergeList(base, mine, theirs) {
  const [b, m, t] = [base, mine, theirs].map(
    (list) => new Map(list.map((x) => [idOf(x), x])),
  );
  const keep = (id) => (m.has(id) && t.has(id)) || !b.has(id);
  const value = (id) =>
    m.has(id) && t.has(id)
      ? merge3(b.get(id), m.get(id), t.get(id))
      : (m.get(id) ?? t.get(id));
  // use my order only if I reordered; otherwise keep the cloud order
  const common = (map) =>
    [...map.keys()].filter((id) => b.has(id) && m.has(id) && t.has(id));
  const iMoved = !same(common(m), common(b));
  const [first, second] = iMoved ? [m, t] : [t, m];
  const order = [...first.keys()].filter(keep);
  let previous = null;
  for (const id of second.keys()) {
    if (keep(id) && !order.includes(id))
      order.splice(previous === null ? 0 : order.indexOf(previous) + 1, 0, id);
    if (order.includes(id)) previous = id;
  }
  return order.map(value);
}

// Read, compute and write one row; retries if another device wrote in between
export async function updateRow(supabase, { userId, key, device }, compute) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data: row, error } = await supabase
      .from("user_data")
      .select("value, updated_at")
      .eq("user_id", userId)
      .eq("key", key)
      .maybeSingle();
    if (error) throw error;
    const value = compute(row ? row.value : null);
    if (row && same(row.value, value)) return value;
    const next = { value, device, updated_at: new Date().toISOString() };
    const res = row
      ? await supabase
          .from("user_data")
          .update(next)
          .eq("user_id", userId)
          .eq("key", key)
          .eq("updated_at", row.updated_at)
          .select("key")
      : await supabase
          .from("user_data")
          .insert({ user_id: userId, key, ...next })
          .select("key");
    if (res.error && res.error.code !== "23505") throw res.error;
    if (res.data?.length) return value;
  }
  throw new Error("The data is busy, try again");
}
