import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { AppText } from '@/components/ui';
import { Colors, intensityColor, onIntensityColor, Radius, Spacing } from '@/constants/theme';
import { deleteBloodPressureReading, deleteHeadacheEpisode, deleteNote } from '@/db/repository';
import { formatTime } from '@/lib/dates';
import type { TimelineItem } from '@/lib/timeline';

/** Leading tile: intensity number for headaches, heart for BP, pencil for notes (Figma History list). */
function Badge({ item }: { item: TimelineItem }) {
  if (item.kind === 'headache') {
    const n = item.intensity ?? 0;
    return (
      <View style={[styles.badge, { backgroundColor: intensityColor(n) }]}>
        <AppText variant="label" style={{ color: onIntensityColor(n) }}>
          {n}
        </AppText>
      </View>
    );
  }
  return (
    <View style={[styles.badge, { backgroundColor: Colors.surfaceMuted }]}>
      <Ionicons name={item.kind === 'bp' ? 'pulse' : 'pencil'} size={20} color={Colors.primary} />
    </View>
  );
}

/** A record row. Long-press to delete (record details and editing come in a later PR). */
export function RecordRow({ item, onDeleted }: { item: TimelineItem; onDeleted: () => void }) {
  const db = useSQLiteContext();

  const confirmDelete = () =>
    Alert.alert('Delete this record?', item.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (item.kind === 'headache') await deleteHeadacheEpisode(db, item.id);
          else if (item.kind === 'bp') await deleteBloodPressureReading(db, item.id);
          else await deleteNote(db, item.id);
          onDeleted();
        },
      },
    ]);

  return (
    <Pressable onLongPress={confirmDelete} style={styles.row} accessibilityHint="Long-press to delete">
      <Badge item={item} />
      <View style={{ flex: 1 }}>
        <AppText variant="label">{item.title}</AppText>
        <AppText variant="caption" numberOfLines={2}>
          {item.subtitle}
        </AppText>
      </View>
      <AppText variant="caption">{formatTime(item.at)}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.sm },
  badge: { width: 44, height: 44, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
});
