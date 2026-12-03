import { router } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { BP_CATEGORY_INFO, bpCategory } from '@/lib/bloodPressure';
import { addMonths, dayKey, formatDateTime, startOfMonth } from '@/lib/dates';
import { useRecords } from '@/lib/useRecords';

/** Dashboard: this month's headache summary and the latest blood pressure reading. */
export default function Home() {
  const monthStart = useMemo(() => startOfMonth(new Date()), []);
  const { episodes, readings } = useRecords(monthStart, addMonths(monthStart, 1));

  const headacheDays = new Set(episodes.map((e) => dayKey(e.startedAt))).size;
  const avgIntensity = episodes.length
    ? (episodes.reduce((s, e) => s + e.intensity, 0) / episodes.length).toFixed(1)
    : '–';
  const latest = readings[0];
  const isEmpty = episodes.length === 0 && readings.length === 0;

  return (
    <Screen>
      <AppText variant="title">{isEmpty ? 'Welcome to H&H App!' : 'Dashboard'}</AppText>
      {isEmpty && (
        <AppText>Easily track your blood pressure and manage headache patterns. Tap + to add your first record.</AppText>
      )}

      <Card>
        <AppText variant="subtitle">Headaches this month</AppText>
        <View style={{ flexDirection: 'row', gap: Spacing.lg }}>
          <Stat value={String(headacheDays)} label="headache days" />
          <Stat value={avgIntensity} label="avg intensity" />
          <Stat value={String(episodes.length)} label="episodes" />
        </View>
        <Button title="Log a headache" variant="secondary" onPress={() => router.push('/log/headache')} />
      </Card>

      <Card>
        <AppText variant="subtitle">Blood pressure</AppText>
        {latest ? (
          <>
            <AppText variant="title">
              {latest.systolic}/{latest.diastolic}
              {latest.pulse ? `  ·  pulse ${latest.pulse}` : ''}
            </AppText>
            <AppText variant="caption">
              {formatDateTime(latest.measuredAt)} · {BP_CATEGORY_INFO[bpCategory(latest.systolic, latest.diastolic)].label}
            </AppText>
          </>
        ) : (
          <AppText variant="caption">No readings this month yet.</AppText>
        )}
        <Button title="Log blood pressure" variant="secondary" onPress={() => router.push('/log/pressure')} />
      </Card>
    </Screen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View>
      <AppText variant="title">{value}</AppText>
      <AppText variant="caption">{label}</AppText>
    </View>
  );
}
