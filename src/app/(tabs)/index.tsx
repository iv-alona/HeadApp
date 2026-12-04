import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { LogButtons } from '@/components/LogButtons';
import { AppText, Card, Screen } from '@/components/ui';
import { Colors, IntensityColors, intensityColor, onIntensityColor, Radius, Spacing } from '@/constants/theme';
import { BP_CATEGORY_INFO, bpCategory } from '@/lib/bloodPressure';
import { addDays, dayKey, formatDateTime, formatLongDay, shortWeekday, startOfDay } from '@/lib/dates';
import { useRecords } from '@/lib/useRecords';

/** Home (Figma H1): Last 7 days → log buttons → Notes → latest blood pressure. */
export default function Home() {
  const today = useMemo(() => startOfDay(new Date()), []);
  const weekStart = useMemo(() => addDays(today, -6), [today]);
  // Notes and BP look further back than the strip so "last note" / "latest reading" are useful.
  const { episodes } = useRecords(weekStart, addDays(today, 1));
  const { notes, readings } = useRecords(addDays(today, -365), addDays(today, 1));

  const maxByDay = new Map<string, number>();
  for (const e of episodes) {
    const k = dayKey(e.startedAt);
    maxByDay.set(k, Math.max(maxByDay.get(k) ?? 0, e.intensity));
  }
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const lastNote = notes[0];
  const latest = readings[0];

  return (
    <Screen>
      <View>
        <AppText variant="caption">{formatLongDay(today)}</AppText>
        <AppText variant="largeTitle">Home</AppText>
      </View>

      <Card>
        <AppText variant="title">Last 7 days</AppText>
        <View style={styles.strip}>
          {days.map((d, i) => {
            const k = dayKey(d);
            const n = maxByDay.get(k);
            return (
              <Pressable
                key={k}
                accessibilityLabel={`${formatLongDay(d)}: ${n ? `headache ${n} out of 10` : 'no headache'}`}
                onPress={() => router.push({ pathname: '/history', params: { view: 'calendar', day: k } })}
                style={styles.dayCol}>
                <AppText variant="caption">{i === 6 ? 'Today' : shortWeekday(d)}</AppText>
                <View style={[styles.dayCell, { backgroundColor: n ? intensityColor(n) : IntensityColors.none }]}>
                  <AppText variant="label" style={{ color: n ? onIntensityColor(n) : Colors.textSecondary }}>
                    {n ?? '–'}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </View>
        {episodes.length === 0 ? (
          <AppText variant="caption">No headaches logged this week.</AppText>
        ) : (
          <View style={styles.legend}>
            <Legend color={IntensityColors.mild} label="Mild 1–3" />
            <Legend color={IntensityColors.moderate} label="Moderate 4–6" />
            <Legend color={IntensityColors.severe} label="Severe 7–10" />
          </View>
        )}
      </Card>

      <LogButtons />

      <Card>
        <AppText variant="title">Notes</AppText>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/log/note')}
          style={styles.noteInput}>
          <Ionicons name="pencil-outline" size={20} color={Colors.textSecondary} />
          <AppText style={{ color: Colors.textSecondary }}>Write a quick note…</AppText>
        </Pressable>
        {lastNote && (
          <View>
            <AppText variant="caption">{formatDateTime(lastNote.notedAt)}</AppText>
            <AppText numberOfLines={3}>{lastNote.text}</AppText>
          </View>
        )}
      </Card>

      {latest && (
        <Pressable onPress={() => router.push({ pathname: '/history', params: { filter: 'bp' } })}>
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <AppText variant="title">Latest blood pressure</AppText>
              <Ionicons name="chevron-forward" size={20} color={Colors.text} />
            </View>
            <AppText>
              <AppText variant="largeTitle">
                {latest.systolic}/{latest.diastolic}
              </AppText>
              <AppText variant="caption">
                {'  '}mmHg{latest.pulse ? ` · pulse ${latest.pulse}` : ''}
              </AppText>
            </AppText>
            <View style={styles.pill}>
              <AppText variant="caption" style={{ color: Colors.text }}>
                {BP_CATEGORY_INFO[bpCategory(latest.systolic, latest.diastolic)].label}
              </AppText>
            </View>
            <AppText variant="caption">{formatDateTime(latest.measuredAt)}</AppText>
          </Card>
        </Pressable>
      )}
    </Screen>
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
  strip: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCol: { alignItems: 'center', gap: 6, flex: 1 },
  dayCell: { width: 38, height: 38, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  noteInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.input,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    minHeight: 52,
  },
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: IntensityColors.mild,
    borderRadius: Radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
});
