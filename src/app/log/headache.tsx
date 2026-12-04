import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { AppText, Button, Chip, ChipGroup, Field, Screen, Section } from '@/components/ui';
import { intensityColor, Spacing } from '@/constants/theme';
import { addHeadacheEpisode, type HeadLocation } from '@/db/repository';
import { formatLongDay, parseDayKey, timestampForDay } from '@/lib/dates';
import { HEAD_LOCATIONS, MEDICATION_HELPED, PAIN_TYPES, SYMPTOMS, TRIGGERS } from '@/lib/options';

const STARTED_OPTIONS = [
  { label: 'Now', hoursAgo: 0 },
  { label: '1 h ago', hoursAgo: 1 },
  { label: '3 h ago', hoursAgo: 3 },
  { label: 'This morning', hoursAgo: -1 },
] as const;

function startedAtFor(hoursAgo: number): Date {
  const now = new Date();
  if (hoursAgo === -1) return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0);
  return new Date(now.getTime() - hoursAgo * 3600_000);
}

/** Quick headache log: the required fields are just "when" and "how bad"; everything else is optional. */
export default function LogHeadache() {
  const db = useSQLiteContext();
  // Set when opened from History → "Add for this day".
  const forDay = parseDayKey(useLocalSearchParams<{ date?: string }>().date);
  const [startedIdx, setStartedIdx] = useState(0);
  const [ongoing, setOngoing] = useState(true);
  const [intensity, setIntensity] = useState<number | null>(null);
  const [locations, setLocations] = useState<HeadLocation[]>([]);
  const [painType, setPainType] = useState<string[]>([]);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [triggers, setTriggers] = useState<string[]>([]);
  const [medName, setMedName] = useState('');
  const [medDose, setMedDose] = useState('');
  const [medHelped, setMedHelped] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (intensity === null) return;
    setSaving(true);
    try {
      const startedAt = (forDay ? timestampForDay(forDay) : startedAtFor(STARTED_OPTIONS[startedIdx].hoursAgo)).toISOString();
      await addHeadacheEpisode(db, {
        startedAt,
        endedAt: ongoing ? null : new Date().toISOString(),
        intensity,
        locations,
        painType: painType[0] ?? null,
        symptoms,
        triggers,
        note: note.trim() || null,
        medication: medName.trim() ? { name: medName.trim(), dose: medDose.trim() || null, helped: medHelped } : null,
      });
      router.back();
    } catch (e) {
      Alert.alert('Could not save', String(e));
      setSaving(false);
    }
  };

  return (
    <Screen edges={['left', 'right']}>
      <Section title="When did it start?">
        {forDay ? (
          <AppText>{formatLongDay(forDay)}</AppText>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
            {STARTED_OPTIONS.map((o, i) => (
              <Chip key={o.label} label={o.label} selected={startedIdx === i} onPress={() => setStartedIdx(i)} />
            ))}
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
          <Chip label="Still ongoing" selected={ongoing} onPress={() => setOngoing(true)} />
          <Chip label="Already over" selected={!ongoing} onPress={() => setOngoing(false)} />
        </View>
      </Section>

      <Section title="Intensity (0–10)">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
          {Array.from({ length: 11 }, (_, n) => (
            <Chip
              key={n}
              label={String(n)}
              selected={intensity === n}
              color={intensityColor(n)}
              onPress={() => setIntensity(n)}
            />
          ))}
        </View>
      </Section>

      <Section title="Where does it hurt?">
        <ChipGroup options={HEAD_LOCATIONS} value={locations} onChange={setLocations} />
      </Section>

      <Section title="Type of pain">
        <ChipGroup options={PAIN_TYPES} value={painType} onChange={(v) => setPainType(v.slice(-1))} />
      </Section>

      <Section title="Symptoms">
        <ChipGroup options={SYMPTOMS} value={symptoms} onChange={setSymptoms} />
      </Section>

      <Section title="Possible triggers">
        <ChipGroup options={TRIGGERS} value={triggers} onChange={setTriggers} />
      </Section>

      <Section title="Medication">
        <Field label="Name" placeholder="E.g. ibuprofen" value={medName} onChangeText={setMedName} />
        <Field label="Dose" placeholder="E.g. 400 mg" value={medDose} onChangeText={setMedDose} />
        {medName.trim() !== '' && (
          <>
            <AppText variant="caption">Did it help? You can also rate this later.</AppText>
            <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
              {MEDICATION_HELPED.map((o) => (
                <Chip
                  key={o.value}
                  label={o.label}
                  selected={medHelped === o.value}
                  onPress={() => setMedHelped(medHelped === o.value ? null : o.value)}
                />
              ))}
            </View>
          </>
        )}
      </Section>

      <Field label="Note" placeholder="Anything else worth remembering" value={note} onChangeText={setNote} />

      <Button title="Save" disabled={intensity === null || saving} onPress={save} />
    </Screen>
  );
}
