import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { RecordRow } from '@/components/RecordRow';
import { AppText, Button, Card, Screen, Segmented } from '@/components/ui';
import { Colors, IntensityColors, intensityColor, onIntensityColor, Radius, Spacing } from '@/constants/theme';
import {
  addMonths,
  dayKey,
  formatLongDay,
  formatMonth,
  parseDayKey,
  relativeDayLabel,
  startOfDay,
  startOfMonth,
} from '@/lib/dates';
import { buildTimeline, type RecordKind, type TimelineItem } from '@/lib/timeline';
import { useRecords } from '@/lib/useRecords';

type View_ = 'list' | 'calendar';
type Filter = 'all' | RecordKind;

const VIEWS = [
  { value: 'list', label: 'List' },
  { value: 'calendar', label: 'Calendar' },
] as const;

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'headache', label: 'Headache' },
  { value: 'bp', label: 'BP' },
  { value: 'note', label: 'Notes' },
] as const;

const EMPTY_FILTERED: Record<RecordKind, string> = {
  headache: 'No headaches logged yet.',
  bp: 'No blood pressure readings yet.',
  note: 'No notes yet.',
};

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** History (Figma R1–R4, C1–C4): everything logged, as a list grouped by day or as a month calendar. */
export default function History() {
  const params = useLocalSearchParams<{ view?: string; day?: string; filter?: string }>();
  const [view, setView] = useState<View_>('list');
  const [filter, setFilter] = useState<Filter>('all');
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  // Deep links from Home: a tapped day in the 7-day strip, or the latest BP card.
  useEffect(() => {
    const day = parseDayKey(params.day);
    if (params.view === 'calendar' || day) {
      setView('calendar');
      if (day) {
        setMonth(startOfMonth(day));
        setSelectedDay(day);
      }
    } else if (params.view === 'list') {
      setView('list');
    }
    if (params.filter && FILTERS.some((f) => f.value === params.filter)) {
      setView('list');
      setFilter(params.filter as Filter);
    }
  }, [params.view, params.day, params.filter]);

  const { episodes, readings, notes, medications, reload } = useRecords();
  const timeline = useMemo(
    () => buildTimeline(episodes, readings, notes, medications),
    [episodes, readings, notes, medications],
  );

  return (
    <Screen>
      <AppText variant="largeTitle">History</AppText>
      <Segmented options={VIEWS} value={view} onChange={setView} />

      {view === 'list' ? (
        <ListView timeline={timeline} filter={filter} setFilter={setFilter} reload={reload} />
      ) : (
        <CalendarView
          timeline={timeline}
          month={month}
          setMonth={setMonth}
          selectedDay={selectedDay}
          setSelectedDay={setSelectedDay}
          reload={reload}
        />
      )}
    </Screen>
  );
}

function ListView({
  timeline,
  filter,
  setFilter,
  reload,
}: {
  timeline: TimelineItem[];
  filter: Filter;
  setFilter: (f: Filter) => void;
  reload: () => void;
}) {
  const items = filter === 'all' ? timeline : timeline.filter((i) => i.kind === filter);

  const groups: { key: string; label: string; items: TimelineItem[] }[] = [];
  for (const item of items) {
    const key = dayKey(item.at);
    const last = groups[groups.length - 1];
    if (last?.key === key) last.items.push(item);
    else groups.push({ key, label: relativeDayLabel(new Date(item.at)), items: [item] });
  }

  return (
    <>
      <Segmented options={FILTERS} value={filter} onChange={setFilter} />
      {items.length === 0 && (
        <AppText variant="caption" style={{ textAlign: 'center', marginTop: Spacing.lg }}>
          {filter === 'all'
            ? 'No records yet. Log a headache or a blood pressure reading from Home.'
            : EMPTY_FILTERED[filter]}
        </AppText>
      )}
      {groups.map((g) => (
        <View key={g.key} style={{ gap: Spacing.sm }}>
          <AppText variant="caption">{g.label}</AppText>
          <Card style={{ paddingVertical: Spacing.sm }}>
            {g.items.map((item) => (
              <RecordRow key={`${item.kind}-${item.id}`} item={item} onDeleted={reload} />
            ))}
          </Card>
        </View>
      ))}
    </>
  );
}

function CalendarView({
  timeline,
  month,
  setMonth,
  selectedDay,
  setSelectedDay,
  reload,
}: {
  timeline: TimelineItem[];
  month: Date;
  setMonth: (d: Date) => void;
  selectedDay: Date | null;
  setSelectedDay: (d: Date | null) => void;
  reload: () => void;
}) {
  const maxIntensity = new Map<string, number>();
  const bpDays = new Set<string>();
  for (const i of timeline) {
    const k = dayKey(i.at);
    if (i.kind === 'headache') maxIntensity.set(k, Math.max(maxIntensity.get(k) ?? 0, i.intensity ?? 0));
    if (i.kind === 'bp') bpDays.add(k);
  }

  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const leadingBlanks = (month.getDay() + 6) % 7; // Monday-first week
  const cells: (number | null)[] = [
    ...Array<null>(leadingBlanks).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const todayKey = dayKey(new Date());
  const selectedKey = selectedDay ? dayKey(selectedDay) : null;
  const dayItems = selectedKey ? timeline.filter((i) => dayKey(i.at) === selectedKey) : [];
  const isFuture = selectedDay ? selectedDay > startOfDay(new Date()) : false;

  return (
    <>
      <Card>
        <View style={styles.monthHeader}>
          <Pressable accessibilityLabel="Previous month" onPress={() => setMonth(addMonths(month, -1))} hitSlop={12}>
            <Ionicons name="chevron-back" size={24} color={Colors.text} />
          </Pressable>
          <AppText variant="subtitle">{formatMonth(month)}</AppText>
          <Pressable accessibilityLabel="Next month" onPress={() => setMonth(addMonths(month, 1))} hitSlop={12}>
            <Ionicons name="chevron-forward" size={24} color={Colors.text} />
          </Pressable>
        </View>

        <View style={styles.grid}>
          {WEEKDAYS.map((d) => (
            <View key={d} style={styles.headerCell}>
              <AppText variant="caption">{d}</AppText>
            </View>
          ))}
          {cells.map((day, i) => {
            if (day === null) return <View key={`b${i}`} style={styles.cell} />;
            const date = new Date(month.getFullYear(), month.getMonth(), day);
            const k = dayKey(date);
            const n = maxIntensity.get(k);
            const selected = k === selectedKey;
            return (
              <Pressable
                key={k}
                accessibilityLabel={`${formatLongDay(date)}${n ? `, headache ${n} out of 10` : ''}${bpDays.has(k) ? ', blood pressure reading' : ''}`}
                onPress={() => setSelectedDay(date)}
                style={styles.cell}>
                <View
                  style={[
                    styles.day,
                    n !== undefined && { backgroundColor: intensityColor(Math.max(n, 1)) },
                    (selected || k === todayKey) && { borderWidth: 2, borderColor: selected ? Colors.text : Colors.borderStrong },
                  ]}>
                  <AppText style={{ color: n !== undefined ? onIntensityColor(n) : Colors.text }}>{day}</AppText>
                </View>
                <View style={[styles.bpDot, !bpDays.has(k) && { opacity: 0 }]} />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.legend}>
          <Legend color={IntensityColors.mild} label="Mild 1–3" />
          <Legend color={IntensityColors.moderate} label="Moderate 4–6" />
          <Legend color={IntensityColors.severe} label="Severe 7–10" />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={styles.bpDot} />
            <AppText variant="caption">BP reading</AppText>
          </View>
        </View>
      </Card>

      {selectedDay && (
        <Card>
          <View style={styles.monthHeader}>
            <AppText variant="subtitle">{formatLongDay(selectedDay)}</AppText>
            <Pressable accessibilityLabel="Close day details" onPress={() => setSelectedDay(null)} hitSlop={12}>
              <Ionicons name="close" size={22} color={Colors.text} />
            </Pressable>
          </View>
          {dayItems.length === 0 && <AppText variant="caption">Nothing logged on this day.</AppText>}
          {dayItems.map((item) => (
            <RecordRow key={`${item.kind}-${item.id}`} item={item} onDeleted={reload} />
          ))}
          {!isFuture && <AddForDay day={selectedKey!} />}
        </Card>
      )}
    </>
  );
}

/** "Add for this day": opens a form with the date filled in. */
function AddForDay({ day }: { day: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [day]);

  if (!open) return <Button title="Add for this day" variant="outline" onPress={() => setOpen(true)} />;
  return (
    <View style={{ gap: Spacing.sm }}>
      <Button title="Headache" onPress={() => router.push({ pathname: '/log/headache', params: { date: day } })} />
      <Button title="Blood pressure" onPress={() => router.push({ pathname: '/log/pressure', params: { date: day } })} />
      <Button title="Note" variant="outline" onPress={() => router.push({ pathname: '/log/note', params: { date: day } })} />
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: color }} />
      <AppText variant="caption">{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  monthHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  headerCell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 4 },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 3, gap: 3 },
  day: {
    width: 38,
    height: 38,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bpDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.primary },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
});
