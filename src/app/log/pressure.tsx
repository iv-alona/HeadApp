import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { AppText, Button, Card, Chip, Field, Screen, Section } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { addBloodPressureReading, type BloodPressureReading } from '@/db/repository';
import { formatLongDay, parseDayKey, timestampForDay } from '@/lib/dates';
import { BP_CATEGORY_INFO, BP_DISCLAIMER, bpCategory } from '@/lib/bloodPressure';

const ARMS = [
  { value: 'left', label: 'Left arm' },
  { value: 'right', label: 'Right arm' },
] as const;

const POSITIONS = [
  { value: 'sitting', label: 'Sitting' },
  { value: 'standing', label: 'Standing' },
  { value: 'lying', label: 'Lying' },
] as const;

const toInt = (s: string) => (/^\d+$/.test(s.trim()) ? Number(s.trim()) : null);

export default function LogPressure() {
  const db = useSQLiteContext();
  // Set when opened from History → "Add for this day".
  const forDay = parseDayKey(useLocalSearchParams<{ date?: string }>().date);
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [pulse, setPulse] = useState('');
  const [arm, setArm] = useState<BloodPressureReading['arm']>(null);
  const [position, setPosition] = useState<BloodPressureReading['position']>('sitting');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const sys = toInt(systolic);
  const dia = toInt(diastolic);
  const pul = pulse.trim() ? toInt(pulse) : null;
  const valid =
    sys !== null && dia !== null && sys >= 50 && sys <= 300 && dia >= 30 && dia <= 200 && sys > dia &&
    (pulse.trim() === '' || (pul !== null && pul >= 20 && pul <= 250));
  const category = valid ? BP_CATEGORY_INFO[bpCategory(sys!, dia!)] : null;

  const save = async () => {
    if (!valid) return;
    setSaving(true);
    try {
      await addBloodPressureReading(db, {
        measuredAt: timestampForDay(forDay).toISOString(),
        systolic: sys!,
        diastolic: dia!,
        pulse: pul,
        arm,
        position,
        note: note.trim() || null,
      });
      router.back();
    } catch (e) {
      Alert.alert('Could not save', String(e));
      setSaving(false);
    }
  };

  return (
    <Screen edges={['left', 'right']}>
      {forDay && <AppText variant="caption">{formatLongDay(forDay)}</AppText>}
      <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
        <View style={{ flex: 1 }}>
          <Field label="Systolic" placeholder="120" keyboardType="number-pad" value={systolic} onChangeText={setSystolic} />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Diastolic" placeholder="80" keyboardType="number-pad" value={diastolic} onChangeText={setDiastolic} />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Pulse" placeholder="70" keyboardType="number-pad" value={pulse} onChangeText={setPulse} />
        </View>
      </View>

      {category && (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
            <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: category.color }} />
            <AppText variant="label">{category.label}</AppText>
          </View>
          {category.advice && <AppText>{category.advice}</AppText>}
          <AppText variant="caption">{BP_DISCLAIMER}</AppText>
        </Card>
      )}

      <Section title="Arm">
        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
          {ARMS.map((o) => (
            <Chip key={o.value} label={o.label} selected={arm === o.value} onPress={() => setArm(arm === o.value ? null : o.value)} />
          ))}
        </View>
      </Section>

      <Section title="Position">
        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
          {POSITIONS.map((o) => (
            <Chip key={o.value} label={o.label} selected={position === o.value} onPress={() => setPosition(o.value)} />
          ))}
        </View>
      </Section>

      <Field label="Note" placeholder="E.g. after coffee" value={note} onChangeText={setNote} />

      <Button title="Save" disabled={!valid || saving} onPress={save} />
    </Screen>
  );
}
