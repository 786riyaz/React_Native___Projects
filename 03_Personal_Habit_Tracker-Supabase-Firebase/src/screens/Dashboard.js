import { useState } from 'react';
import { View } from 'react-native';
import { fmtDate } from '../lib/due';
import { Fade } from '../motion';
import { getDailyMeta, getWeeklyMeta } from '../lib/activityConfig';
import { T, Card, Line, Row, Pill, Loading, useData, byTime, dayOf, Screen, Hero, Title, Chips, Icon, Empty, OK } from '../ui';

const label = (d) => fmtDate(d);

export default function Dashboard() {
  const [data] = useData('/api/history', '/api/activities', '/api/activities/meta');
  const [picked, setSelected] = useState(null);
  if (!data) return <Loading />;
  const [history, acts, meta] = data;
  const dates = Object.keys(history).sort().reverse();
  const selected = picked || dates[0];
  if (!selected) return <Empty icon="stats-chart-outline" text="No history yet." />;
  const entry = history[selected];
  const weekly = acts.weekly.filter((w) => w.days.includes(dayOf(selected))).map((w) => w.name);
  const daily = byTime(acts.daily, meta);
  const done = daily.filter((n) => entry.daily[n]).length + weekly.filter((n) => entry.weekly[n]).length;
  const block = (title, type, names, get) => !!names.length && (
    <>
      <Title right={`${names.filter((n) => entry[type][n]).length}/${names.length}`}>{title}</Title>
      <Card>
        {names.map((n) => (
          <Line key={n} done={entry[type][n]}>
          <Row>
            <Icon name={entry[type][n] ? 'checkmark-circle' : 'close-circle'} color={entry[type][n] ? OK : '#ef4444'} label={entry[type][n] ? 'Done' : 'Missed'} />
            <View style={{ flex: 1, gap: 4, alignItems: 'flex-start' }}><T>{n}</T><Pill category={get(n, meta).category} /></View>
          </Row>
          </Line>
        ))}
      </Card>
    </>
  );
  return (
    <Screen>
      <Chips scroll options={dates.map(label)} value={label(selected)} onPick={(v) => setSelected(dates.find((d) => label(d) === v))} />
      <Hero title={label(selected)} done={done} total={daily.length + weekly.length} />
      <Fade on={selected}>
      {block('Daily Tasks', 'daily', daily, getDailyMeta)}
      {block(`Weekly Tasks (${dayOf(selected)})`, 'weekly', weekly, getWeeklyMeta)}
      </Fade>
    </Screen>
  );
}
