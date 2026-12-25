import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { apiFetch } from '../lib/store';
import { CATEGORIES, ICONS, COLORS, SMART, inView } from '../lib/todoConfig';
import { toDate, dueLabel, isOverdue } from '../lib/due';
import * as Reminders from '../reminders';
import { T, smooth, DragRow, Card, Row, Btn, Input, Chips, When, Loading, useData, Screen, Sheet, Hero, Title, Check, Icon, Empty, useTheme } from '../ui';

export default function Todo() {
  const [data, setData, reload] = useData('/api/todos');
  const c = useTheme();
  const [heights] = useState({});
  const [view, setView] = useState('Tasks');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null);
  const [showDone, setShowDone] = useState(true);
  if (!data) return <Loading />;
  const [todos] = data;
  const query = search.trim().toLowerCase();
  const shown = todos.filter((t) => (query ? t.task.toLowerCase().includes(query) : inView(t, view)));
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  // update the screen first, then save; the reload afterwards picks up the stored result
  async function call(path, method, body) {
    const id = Number(path.split('/')[3]);
    smooth();
    setData(([list]) => {
      if (path.endsWith('/reorder')) {
        const next = [...list];
        const from = next.findIndex((t) => t.id === body.from);
        const to = next.findIndex((t) => t.id === body.to);
        next.splice(to, 0, ...next.splice(from, 1));
        return [next];
      }
      if (method === 'POST') return [[...list, body]];
      if (method === 'DELETE') return [list.filter((t) => t.id !== id)];
      return [list.map((t) => (t.id === id ? { ...t, ...body } : t))];
    });
    await apiFetch(path, { method, body: body && JSON.stringify(body) }).catch(() => {});
    reload();
    Reminders.sync();
  }
  const change = (id, patch) => call(`/api/todos/${id}`, 'PATCH', patch);
  function save() {
    if (!form.task.trim()) return;
    const fields = { task: form.task.trim(), category: form.category, important: form.important, due: form.due || (form.dueTime ? toDate(new Date()) : ''), dueTime: form.dueTime };
    if (form.id) change(form.id, fields);
    else call('/api/todos', 'POST', { id: Date.now(), completed: false, createdAt: new Date().toISOString(), note: '', ...fields });
    setForm(null);
  }
  const add = () => setForm({ task: '', category: 'Learning', due: view === 'Planned' ? toDate(new Date()) : '', dueTime: '', important: view === 'Important' });
  const card = (t, i, list) => (
    <DragRow key={t.id} index={i} count={list.length} heights={(heights[`${t.category}-${t.completed}`] ||= [])} onMove={(to) => call('/api/todos/reorder', 'POST', { from: t.id, to: list[to].id })}>
    {(grip) => (
    <Pressable onPress={() => setForm({ ...t })}>
      <Card style={[{ padding: 10, marginBottom: 8 }, isOverdue(t) && { borderColor: c.danger }]}>
        <Row style={{ gap: 6 }}>
          {grip}
          <Check on={t.completed} onPress={() => change(t.id, { completed: !t.completed })} />
          <View style={{ flex: 1, opacity: t.completed ? 0.5 : 1 }}>
            <T style={t.completed && { textDecorationLine: 'line-through' }}>{t.task}</T>
            {!!t.due && <T muted style={[{ fontSize: 12 }, isOverdue(t) && { color: c.danger }]}>{isOverdue(t) ? 'Overdue · ' : ''}{dueLabel(t)}</T>}
          </View>
          <Icon name={t.important ? 'star' : 'star-outline'} color={t.important ? '#f59e0b' : c.muted} label="Important" onPress={() => change(t.id, { important: !t.important })} />
          <Icon name="create-outline" size={20} color={c.muted} label="Edit task" onPress={() => setForm({ ...t })} />
          <Icon name="trash-outline" size={20} color={c.muted} label="Delete task" onPress={() => call(`/api/todos/${t.id}`, 'DELETE')} />
        </Row>
      </Card>
    </Pressable>
    )}
    </DragRow>
  );
  const groups = [...new Set([...CATEGORIES, ...todos.map((t) => t.category)])];
  // reorder among the open (or completed) tasks of the same category
  const peers = form?.id ? shown.filter((t) => t.category === form.category && t.completed === form.completed) : [];
  const at = peers.findIndex((t) => t.id === form?.id);
  const move = (n) => call('/api/todos/reorder', 'POST', { from: form.id, to: peers[at + n].id });
  return (
    <Screen onAdd={add}>
      <Hero title={`${todos.filter(isOverdue).length} overdue`} done={todos.filter((t) => t.completed).length} total={todos.length} />
      <Input icon="search" placeholder="Search tasks" value={search} onChangeText={setSearch} />
      <Chips scroll options={SMART} value={query ? '' : view} onPick={(v) => { setSearch(''); setView(v); }} />
      {groups.map((g) => {
        const list = shown.filter((t) => t.category === g);
        if (!list.length) return null;
        const done = list.filter((t) => t.completed);
        return (
          <View key={g} style={{ marginBottom: 6 }}>
            <Title color={COLORS[g]} right={`${done.length}/${list.length}`}>{ICONS[g]} {g}</Title>
            {list.filter((t) => !t.completed).map(card)}
            {showDone && done.map(card)}
          </View>
        );
      })}
      {!shown.length && <Empty icon="clipboard-outline" text={query ? 'No matching tasks' : 'No tasks yet. Tap + to add one.'} />}
      {shown.some((t) => t.completed) && <Btn ghost title={showDone ? 'Hide completed' : 'Show completed'} onPress={() => setShowDone(!showDone)} />}
      <Sheet visible={!!form} title={form?.id ? 'Edit task' : 'New task'} onClose={() => setForm(null)}>
        {form && (
          <>
            <Input placeholder="What needs doing?" value={form.task} autoFocus={!form.id} onChangeText={(task) => set({ task })} />
            <Chips options={CATEGORIES} value={form.category} onPick={(category) => set({ category })} />
            <Row style={{ flexWrap: 'wrap', marginBottom: 12 }}>
              <When mode="date" value={form.due} clearable onChange={(due) => set({ due, dueTime: due ? form.dueTime : '' })} />
              <When mode="time" value={form.dueTime} clearable onChange={(dueTime) => set({ dueTime })} />
            </Row>
            <Btn ghost icon={form.important ? 'star' : 'star-outline'} title="Important" onPress={() => set({ important: !form.important })} style={{ marginBottom: 10 }} />
            {!!form.id && (
              <Row style={{ marginBottom: 10 }}>
                <Btn ghost icon="arrow-up" title="Move up" disabled={at < 1} onPress={() => move(-1)} style={{ flex: 1 }} />
                <Btn ghost icon="arrow-down" title="Move down" disabled={at < 0 || at >= peers.length - 1} onPress={() => move(1)} style={{ flex: 1 }} />
              </Row>
            )}
            <Btn title={form.id ? 'Save' : 'Add task'} disabled={!form.task.trim()} onPress={save} />
          </>
        )}
      </Sheet>
    </Screen>
  );
}
