import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import {
  listBloodPressureReadings,
  listHeadacheEpisodes,
  type BloodPressureReading,
  type HeadacheEpisode,
} from '@/db/repository';

/** Loads episodes and readings in [from, to) and reloads whenever the screen regains focus. */
export function useRecords(from?: Date, to?: Date) {
  const db = useSQLiteContext();
  const [episodes, setEpisodes] = useState<HeadacheEpisode[]>([]);
  const [readings, setReadings] = useState<BloodPressureReading[]>([]);
  const fromIso = from?.toISOString();
  const toIso = to?.toISOString();

  const reload = useCallback(async () => {
    const [e, r] = await Promise.all([
      listHeadacheEpisodes(db, fromIso, toIso),
      listBloodPressureReadings(db, fromIso, toIso),
    ]);
    setEpisodes(e);
    setReadings(r);
  }, [db, fromIso, toIso]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { episodes, readings, reload };
}
