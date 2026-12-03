import { useSQLiteContext } from 'expo-sqlite';
import { Alert, Pressable, View } from 'react-native';

import { AppText, Card, Screen } from '@/components/ui';
import { intensityColor, Spacing } from '@/constants/theme';
import { deleteBloodPressureReading, deleteHeadacheEpisode } from '@/db/repository';
import { BP_CATEGORY_INFO, bpCategory } from '@/lib/bloodPressure';
import { formatDateTime } from '@/lib/dates';
import { HEAD_LOCATIONS, labelFor, TRIGGERS } from '@/lib/options';
import { useRecords } from '@/lib/useRecords';

type Item =
  | { kind: 'headache'; at: string; id: number; title: string; detail: string; color: string }
  | { kind: 'bp'; at: string; id: number; title: string; detail: string; color: string };

/** All records, newest first. Long-press a record to delete it. */
export default function Records() {
  const db = useSQLiteContext();
  const { episodes, readings, reload } = useRecords();

  const items: Item[] = [
    ...episodes.map<Item>((e) => ({
      kind: 'headache',
      at: e.startedAt,
      id: e.id,
      title: `Headache · ${e.intensity}/10${e.endedAt ? '' : ' · ongoing'}`,
      detail: [
        e.locations.map((l) => labelFor(HEAD_LOCATIONS, l)).join(', '),
        e.triggers.map((t) => labelFor(TRIGGERS, t)).join(', '),
      ]
        .filter(Boolean)
        .join(' · '),
      color: intensityColor(e.intensity),
    })),
    ...readings.map<Item>((r) => {
      const cat = BP_CATEGORY_INFO[bpCategory(r.systolic, r.diastolic)];
      return {
        kind: 'bp',
        at: r.measuredAt,
        id: r.id,
        title: `Blood pressure · ${r.systolic}/${r.diastolic}${r.pulse ? ` · pulse ${r.pulse}` : ''}`,
        detail: cat.label,
        color: cat.color,
      };
    }),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const confirmDelete = (item: Item) =>
    Alert.alert('Delete this record?', item.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (item.kind === 'headache') await deleteHeadacheEpisode(db, item.id);
          else await deleteBloodPressureReading(db, item.id);
          reload();
        },
      },
    ]);

  return (
    <Screen>
      <AppText variant="title">Records</AppText>
      {items.length === 0 && <AppText variant="caption">No records yet. Tap + to add one.</AppText>}
      {items.map((item) => (
        <Pressable key={`${item.kind}-${item.id}`} onLongPress={() => confirmDelete(item)}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: item.color }} />
              <AppText variant="label" style={{ flex: 1 }}>
                {item.title}
              </AppText>
            </View>
            <AppText variant="caption">
              {formatDateTime(item.at)}
              {item.detail ? ` · ${item.detail}` : ''}
            </AppText>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
