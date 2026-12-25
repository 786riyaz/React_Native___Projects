import { useState } from 'react';
import { Alert, View } from 'react-native';
import { apiFetch } from '../lib/store';
import { CATEGORY_ORDER, getDailyMeta, getWeeklyMeta } from '../lib/activityConfig';
import { T, Line, Row, Btn, Input, Chips, Pill, When, Loading, useData, byTime, Screen, Sheet, Title, Icon, Empty, useTheme } from '../ui';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const blank = (type) => ({ type, name: '', category: 'Other / Custom', time: '', days: [] });

export default function Setup() {
  const [data, setData, reload] = useData('/api/activities', '/api/activities/meta');
  const [form, setForm] = useState(null); // form.from is set when editing
  const [tab, setTab] = useState('Daily');
  const c = useTheme();
  if (!data) return <Loading />;
  const [acts, meta] = data;
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const post = (path, body) => apiFetch(path, { method: 'POST', body: JSON.stringify(body) });

  async function save() {
    const name = form.name.trim();
    const { type, from, category, time, days } = form;
    const taken = [...acts.daily, ...acts.weekly.map((w) => w.name)];
    if (!name) return Alert.alert('Enter a name.');
    if (name !== from && taken.includes(name)) return Alert.alert(`"${name}" already exists.`);
    // show the change and close the form straight away
    const rename = (n) => (n === from ? name : n);
    const next = from
      ? { daily: acts.daily.map(rename), weekly: acts.weekly.map((w) => ({ ...w, name: rename(w.name) })) }
      : type === 'daily' ? { ...acts, daily: [...acts.daily, name] } : { ...acts, weekly: [...acts.weekly, { name, days }] };
    const nextMeta = { ...meta, [name]: { category, time } };
    setData([next, nextMeta]);
    setForm(null);
    try {
      if (from) await post('/api/activities/rename', { type, from, to: name, category, time });
      else {
        await post('/api/activities', next);
        await post('/api/activities/meta', nextMeta);
      }
      reload();
    } catch { reload(); /* apiFetch already showed the reason */ }
  }
  const remove = (type, name) => Alert.alert(`Remove "${name}"?`, '', [
    { text: 'Cancel' },
    { text: 'Remove', style: 'destructive', onPress: async () => {
      const next = type === 'daily' ? { ...acts, daily: acts.daily.filter((n) => n !== name) } : { ...acts, weekly: acts.weekly.filter((w) => w.name !== name) };
      setData([next, meta]);
      await post('/api/activities', next).catch(reload);
    } },
  ]);

  const type = tab === 'Daily' ? 'daily' : 'weekly';
  const items = type === 'daily' ? byTime(acts.daily, meta).map((name) => ({ name })) : acts.weekly;
  return (
    <Screen onAdd={() => setForm(blank(type))}>
      <Chips options={['Daily', 'Weekly']} value={tab} onPick={setTab} />
      <Title right={items.length}>{tab} Activities</Title>
      {items.map(({ name, days }) => {
        const m = (type === 'daily' ? getDailyMeta : getWeeklyMeta)(name, meta);
        return (
          <Line key={name}>
            <Row>
              <View style={{ flex: 1, gap: 6 }}>
                <T b>{name}</T>
                <Row style={{ flexWrap: 'wrap' }}><Pill category={m.category} /><T muted style={{ fontSize: 12 }}>{days ? days.join(' · ') : m.timeLabel}</T></Row>
              </View>
              <Icon name="create-outline" label="Edit" onPress={() => setForm({ ...blank(type), from: name, name, category: m.category, time: m.time })} />
              <Icon name="trash-outline" label="Remove" color={c.danger} onPress={() => remove(type, name)} />
            </Row>
          </Line>
        );
      })}
      {!items.length && <Empty icon="add-circle-outline" text="Nothing here yet. Tap + to add one." />}
      <Sheet visible={!!form} title={form?.from ? 'Edit activity' : `New ${type} activity`} onClose={() => setForm(null)}>
        {form && (
          <>
            <Input placeholder="Activity name" value={form.name} onChangeText={(name) => set({ name })} />
            <Chips options={CATEGORY_ORDER} value={form.category} onPick={(category) => set({ category })} />
            {form.type === 'daily' && <Row style={{ marginBottom: 12 }}><When mode="time" value={form.time} clearable onChange={(time) => set({ time })} /></Row>}
            {form.type === 'weekly' && !form.from && <Chips options={DAYS} value={form.days} onPick={(d) => set({ days: form.days.includes(d) ? form.days.filter((x) => x !== d) : [...form.days, d] })} />}
            <Btn title="Save" onPress={save} />
          </>
        )}
      </Sheet>
    </Screen>
  );
}
