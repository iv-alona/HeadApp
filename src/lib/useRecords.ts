import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import {
  listBloodPressureReadings,
  listHeadacheEpisodes,
  listMedicationDoses,
  listNotes,
  type BloodPressureReading,
  type HeadacheEpisode,
  type MedicationDose,
  type Note,
} from '@/db/repository';

/** Loads all record types in [from, to) and reloads whenever the screen regains focus. */
export function useRecords(from?: Date, to?: Date) {
  const db = useSQLiteContext();
  const [episodes, setEpisodes] = useState<HeadacheEpisode[]>([]);
  const [readings, setReadings] = useState<BloodPressureReading[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [medications, setMedications] = useState<Map<number, MedicationDose[]>>(new Map());
  const fromIso = from?.toISOString();
  const toIso = to?.toISOString();

  const reload = useCallback(async () => {
    const [e, r, n, m] = await Promise.all([
      listHeadacheEpisodes(db, fromIso, toIso),
      listBloodPressureReadings(db, fromIso, toIso),
      listNotes(db, fromIso, toIso),
      listMedicationDoses(db, fromIso, toIso),
    ]);
    setEpisodes(e);
    setReadings(r);
    setNotes(n);
    setMedications(m);
  }, [db, fromIso, toIso]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { episodes, readings, notes, medications, reload };
}
