import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Screen } from '@/components/ui';
import { Colors, intensityColor, Radius, Spacing } from '@/constants/theme';
import { addMonths, dayKey, formatMonth, startOfMonth } from '@/lib/dates';
import { useRecords } from '@/lib/useRecords';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Month grid: cell color = the day's highest headache intensity; a dot marks a blood pressure reading. */
export default function Calendar() {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const { episodes, readings } = useRecords(month, addMonths(month, 1));

  const maxIntensity = new Map<string, number>();
  for (const e of episodes) {
    const k = dayKey(e.startedAt);
    maxIntensity.set(k, Math.max(maxIntensity.get(k) ?? 0, e.intensity));
  }
  const bpDays = new Set(readings.map((r) => dayKey(r.measuredAt)));

  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const leadingBlanks = (month.getDay() + 6) % 7; // Monday-first week
  const cells: (number | null)[] = [
    ...Array<null>(leadingBlanks).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable accessibilityLabel="Previous month" onPress={() => setMonth(addMonths(month, -1))}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </Pressable>
        <AppText variant="title">{formatMonth(month)}</AppText>
        <Pressable accessibilityLabel="Next month" onPress={() => setMonth(addMonths(month, 1))}>
          <Ionicons name="chevron-forward" size={24} color={Colors.text} />
        </Pressable>
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((d) => (
          <View key={d} style={styles.cell}>
            <AppText variant="caption">{d}</AppText>
          </View>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <View key={`b${i}`} style={styles.cell} />;
          const k = dayKey(new Date(month.getFullYear(), month.getMonth(), day));
          const intensity = maxIntensity.get(k);
          return (
            <View key={k} style={styles.cell}>
              <View
                style={[
                  styles.day,
                  intensity !== undefined && { backgroundColor: intensityColor(Math.max(intensity, 1)) },
                ]}>
                <AppText>{day}</AppText>
                {bpDays.has(k) && <View style={styles.bpDot} />}
              </View>
            </View>
          );
        })}
      </View>

      <View style={{ gap: Spacing.xs }}>
        <AppText variant="caption">Color = highest headache intensity that day (green mild → red severe).</AppText>
        <AppText variant="caption">Dot = blood pressure reading.</AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, padding: 2, alignItems: 'center', justifyContent: 'center' },
  day: {
    flex: 1,
    alignSelf: 'stretch',
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bpDot: { position: 'absolute', bottom: 4, width: 5, height: 5, borderRadius: 3, backgroundColor: Colors.text },
});
