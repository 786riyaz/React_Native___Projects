import { useState } from 'react';
import { Animated, ScrollView, View } from 'react-native';
import { useColor, Fade } from '../motion';
import { toDate, fmtDate } from '../lib/due';
import { T, Card, Row, Icon, Screen, Loading, useData, byTime, dayOf, useTheme } from '../ui';

function Cell({ color }) {
  return <Animated.View style={{ width: 20, height: 20, borderRadius: 5, backgroundColor: useColor(color) }} />;
}

export default function Month() {
  const c = useTheme();
  const [data] = useData('/api/history', '/api/activities', '/api/activities/meta');
  const [first, setFirst] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1, 12));
  if (!data) return <Loading />;
  const [history, acts, meta] = data;
  const days = Array.from({ length: new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate() }, (_, i) => toDate(new Date(first.getFullYear(), first.getMonth(), i + 1, 12)));
  const move = (n) => setFirst(new Date(first.getFullYear(), first.getMonth() + n, 1, 12));

  const grid = (title, type, items) => !!items.length && (
    <Card>
      <T b style={{ marginBottom: 8 }}>{title}</T>
      <Row style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
        <View style={{ width: 120 }}>
          <View style={{ height: 20 }} />
          {items.map((a) => <View key={a.name} style={{ height: 36, justifyContent: 'center' }}><T numberOfLines={2} style={{ fontSize: 11 }}>{a.name}</T></View>)}
        </View>
        <ScrollView horizontal style={{ flex: 1 }}>
          <View>
            <Row style={{ flexWrap: 'nowrap', gap: 3, height: 20 }}>{days.map((d) => <T key={d} muted style={{ width: 20, fontSize: 11, textAlign: 'center' }}>{d.slice(8)}</T>)}</Row>
            {items.map((a) => (
              <Row key={a.name} style={{ flexWrap: 'nowrap', gap: 3, height: 36 }}>
                {days.map((d) => (
                  <Cell key={d} color={a.days && !a.days.includes(dayOf(d)) ? '#00000000' : !history[d] ? c.border : history[d][type][a.name] ? '#22c55e' : '#ef4444'} />
                ))}
              </Row>
            ))}
          </View>
        </ScrollView>
      </Row>
    </Card>
  );
  return (
    <Screen>
      <Row style={{ justifyContent: 'center', marginBottom: 10 }}>
        <Icon name="chevron-back" onPress={() => move(-1)} />
        <T b style={{ fontSize: 18, minWidth: 200, textAlign: 'center' }}>{fmtDate(days[0])} – {fmtDate(days[days.length - 1])}</T>
        <Icon name="chevron-forward" onPress={() => move(1)} />
      </Row>
      <Fade on={days[0]}>
      {grid('Daily Activities', 'daily', byTime(acts.daily, meta).map((name) => ({ name })))}
      {grid('Weekly Activities', 'weekly', acts.weekly)}
      </Fade>
      <Row style={{ justifyContent: 'center' }}>{[['#22c55e', 'Done'], ['#ef4444', 'Missed'], [c.border, 'No data']].map(([bg, text]) => <Row key={text} style={{ gap: 5 }}><View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: bg }} /><T muted>{text}</T></Row>)}</Row>
    </Screen>
  );
}
