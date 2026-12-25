import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Fade } from '../motion';
import { apiFetch } from '../lib/store';
import { getDailyMeta, getWeeklyMeta } from '../lib/activityConfig';
import { toDate, fmtDate } from '../lib/due';
import { T, Line, smooth, Row, Btn, Pill, When, Loading, useData, byTime, dayOf, Screen, Hero, Title, Check, Icon, Empty, useTheme } from '../ui';

export default function Tracker() {
  const [date, setDate] = useState(toDate(new Date()));
  const c = useTheme();
  const [data, setData, reload] = useData('/api/activities', '/api/history', '/api/activities/meta');
  if (!data) return <Loading />;
  const [acts, history, meta] = data;
  const day = history[date] || { daily: {}, weekly: {} };
  const daily = byTime(acts.daily, meta);
  const weekly = acts.weekly.filter((w) => w.days.includes(dayOf(date))).map((w) => w.name);

  function shift(n) {
    const d = new Date(`${date}T12:00:00`);
    d.setDate(d.getDate() + n);
    setDate(toDate(d));
  }
  async function tick(type, name) {
    const value = !day[type]?.[name];
    smooth();
    setData([acts, { ...history, [date]: { ...day, [type]: { ...day[type], [name]: value } } }, meta]);
    await apiFetch('/api/history', { method: 'POST', body: JSON.stringify({ date, type, name, value }) }).catch(reload);
  }
  const row = (type, name) => {
    const m = (type === 'daily' ? getDailyMeta : getWeeklyMeta)(name, meta);
    const done = !!day[type]?.[name];
    return (
      <Pressable key={name} onPress={() => tick(type, name)}>
        <Line done={done}>
          <Row>
            <Check on={done} />
            <View style={{ flex: 1, gap: 6, opacity: done ? 0.5 : 1 }}>
              <T b style={done && { textDecorationLine: 'line-through' }}>{name}</T>
              <Row style={{ flexWrap: 'wrap' }}><Pill category={m.category} />{!!m.timeLabel && <T muted style={{ fontSize: 12 }}>{m.timeLabel}</T>}</Row>
            </View>
          </Row>
        </Line>
      </Pressable>
    );
  };
  const done = (type, names) => names.filter((n) => day[type]?.[n]).length;
  const week = [-3, -2, -1, 0, 1, 2, 3].map((n) => { const d = new Date(`${date}T12:00:00`); d.setDate(d.getDate() + n); return toDate(d); });
  return (
    <Screen>
      <Row style={{ gap: 6, marginBottom: 10 }}>
        {week.map((d) => (
          <Pressable key={d} onPress={() => setDate(d)} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 14, backgroundColor: d === date ? c.accent : c.card }}>
            <T muted style={[{ fontSize: 11 }, d === date && { color: '#fff' }]}>{dayOf(d)}</T>
            <T b style={d === date && { color: '#fff' }}>{Number(d.slice(8))}</T>
          </Pressable>
        ))}
      </Row>
      <Row style={{ gap: 6, marginBottom: 12 }}>
        <Icon name="chevron-back" onPress={() => shift(-1)} />
        <When mode="date" value={date} onChange={setDate} />
        <Btn ghost={date === toDate(new Date())} disabled={date === toDate(new Date())} title="Today" onPress={() => setDate(toDate(new Date()))} />
        <Fade on={done('daily', daily)}><T muted style={{ fontSize: 12 }}>D: {done('daily', daily)}/{daily.length}</T></Fade>
        <Fade on={done('weekly', weekly)}><T muted style={{ fontSize: 12 }}>W: {done('weekly', weekly)}/{weekly.length}</T></Fade>
        <Icon name="chevron-forward" onPress={() => shift(1)} style={{ marginLeft: 'auto' }} />
      </Row>
      <Hero title={`${dayOf(date)}, ${fmtDate(date)}`} done={done('daily', daily) + done('weekly', weekly)} total={daily.length + weekly.length} />
      <Title right={`${done('daily', daily)}/${daily.length}`}>Daily Activities</Title>
      {daily.map((n) => row('daily', n))}
      <Title right={`${done('weekly', weekly)}/${weekly.length}`}>Weekly ({dayOf(date)})</Title>
      {weekly.length ? weekly.map((n) => row('weekly', n)) : <Empty icon="calendar-clear-outline" text={`No weekly activities scheduled for ${dayOf(date)}.`} />}
    </Screen>
  );
}
