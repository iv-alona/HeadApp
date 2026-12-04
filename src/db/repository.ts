import type { SQLiteDatabase } from 'expo-sqlite';

export type HeadLocation =
  | 'forehead'
  | 'left_temple'
  | 'right_temple'
  | 'top'
  | 'back_of_head'
  | 'neck'
  | 'behind_eyes';

export type HeadacheEpisode = {
  id: number;
  startedAt: string;
  endedAt: string | null;
  intensity: number;
  locations: HeadLocation[];
  painType: string | null;
  symptoms: string[];
  triggers: string[];
  note: string | null;
};

export type NewHeadacheEpisode = Omit<HeadacheEpisode, 'id'> & {
  medication?: { name: string; dose: string | null; helped: number | null } | null;
};

export type BloodPressureReading = {
  id: number;
  measuredAt: string;
  systolic: number;
  diastolic: number;
  pulse: number | null;
  arm: 'left' | 'right' | null;
  position: 'sitting' | 'standing' | 'lying' | null;
  note: string | null;
};

export type NewBloodPressureReading = Omit<BloodPressureReading, 'id'>;

type EpisodeRow = {
  id: number;
  started_at: string;
  ended_at: string | null;
  intensity: number;
  locations: string;
  pain_type: string | null;
  symptoms: string;
  triggers: string;
  note: string | null;
};

type BpRow = {
  id: number;
  measured_at: string;
  systolic: number;
  diastolic: number;
  pulse: number | null;
  arm: BloodPressureReading['arm'];
  position: BloodPressureReading['position'];
  note: string | null;
};

const toEpisode = (r: EpisodeRow): HeadacheEpisode => ({
  id: r.id,
  startedAt: r.started_at,
  endedAt: r.ended_at,
  intensity: r.intensity,
  locations: JSON.parse(r.locations),
  painType: r.pain_type,
  symptoms: JSON.parse(r.symptoms),
  triggers: JSON.parse(r.triggers),
  note: r.note,
});

const toReading = (r: BpRow): BloodPressureReading => ({
  id: r.id,
  measuredAt: r.measured_at,
  systolic: r.systolic,
  diastolic: r.diastolic,
  pulse: r.pulse,
  arm: r.arm,
  position: r.position,
  note: r.note,
});

// --- settings ---------------------------------------------------------------

export async function getSetting(db: SQLiteDatabase, key: string): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', key);
  return row?.value ?? null;
}

export async function setSetting(db: SQLiteDatabase, key: string, value: string): Promise<void> {
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    key,
    value,
  );
}

// --- headache episodes --------------------------------------------------------

export async function addHeadacheEpisode(db: SQLiteDatabase, e: NewHeadacheEpisode): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const res = await db.runAsync(
      `INSERT INTO headache_episodes
         (started_at, ended_at, intensity, locations, pain_type, symptoms, triggers, note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      e.startedAt,
      e.endedAt,
      e.intensity,
      JSON.stringify(e.locations),
      e.painType,
      JSON.stringify(e.symptoms),
      JSON.stringify(e.triggers),
      e.note,
    );
    id = res.lastInsertRowId;
    if (e.medication?.name) {
      await db.runAsync(
        'INSERT INTO medication_doses (episode_id, name, dose, taken_at, helped) VALUES (?, ?, ?, ?, ?)',
        id,
        e.medication.name,
        e.medication.dose,
        e.startedAt,
        e.medication.helped,
      );
    }
  });
  return id;
}

export async function listHeadacheEpisodes(db: SQLiteDatabase, fromIso?: string, toIso?: string) {
  const rows = await db.getAllAsync<EpisodeRow>(
    `SELECT * FROM headache_episodes
     WHERE started_at >= ? AND started_at < ?
     ORDER BY started_at DESC`,
    fromIso ?? '0000',
    toIso ?? '9999',
  );
  return rows.map(toEpisode);
}

export async function deleteHeadacheEpisode(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM headache_episodes WHERE id = ?', id);
}

// --- blood pressure -----------------------------------------------------------

export async function addBloodPressureReading(db: SQLiteDatabase, r: NewBloodPressureReading): Promise<number> {
  const res = await db.runAsync(
    `INSERT INTO blood_pressure_readings
       (measured_at, systolic, diastolic, pulse, arm, position, note)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    r.measuredAt,
    r.systolic,
    r.diastolic,
    r.pulse,
    r.arm,
    r.position,
    r.note,
  );
  return res.lastInsertRowId;
}

export async function listBloodPressureReadings(db: SQLiteDatabase, fromIso?: string, toIso?: string) {
  const rows = await db.getAllAsync<BpRow>(
    `SELECT * FROM blood_pressure_readings
     WHERE measured_at >= ? AND measured_at < ?
     ORDER BY measured_at DESC`,
    fromIso ?? '0000',
    toIso ?? '9999',
  );
  return rows.map(toReading);
}

export async function deleteBloodPressureReading(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM blood_pressure_readings WHERE id = ?', id);
}

// --- notes ---------------------------------------------------------------------

export type Note = { id: number; notedAt: string; text: string };

export async function addNote(db: SQLiteDatabase, n: Omit<Note, 'id'>): Promise<number> {
  const res = await db.runAsync('INSERT INTO notes (noted_at, text) VALUES (?, ?)', n.notedAt, n.text);
  return res.lastInsertRowId;
}

export async function listNotes(db: SQLiteDatabase, fromIso?: string, toIso?: string): Promise<Note[]> {
  const rows = await db.getAllAsync<{ id: number; noted_at: string; text: string }>(
    'SELECT id, noted_at, text FROM notes WHERE noted_at >= ? AND noted_at < ? ORDER BY noted_at DESC',
    fromIso ?? '0000',
    toIso ?? '9999',
  );
  return rows.map((r) => ({ id: r.id, notedAt: r.noted_at, text: r.text }));
}

export async function deleteNote(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM notes WHERE id = ?', id);
}

export type MedicationDose = { episodeId: number; name: string; dose: string | null; helped: number | null };

/** Medication doses for the given episodes, keyed by episode id. */
export async function listMedicationDoses(db: SQLiteDatabase, fromIso?: string, toIso?: string) {
  const rows = await db.getAllAsync<{ episode_id: number; name: string; dose: string | null; helped: number | null }>(
    `SELECT m.episode_id, m.name, m.dose, m.helped FROM medication_doses m
     JOIN headache_episodes e ON e.id = m.episode_id
     WHERE e.started_at >= ? AND e.started_at < ?`,
    fromIso ?? '0000',
    toIso ?? '9999',
  );
  const byEpisode = new Map<number, MedicationDose[]>();
  for (const r of rows) {
    const list = byEpisode.get(r.episode_id) ?? [];
    list.push({ episodeId: r.episode_id, name: r.name, dose: r.dose, helped: r.helped });
    byEpisode.set(r.episode_id, list);
  }
  return byEpisode;
}

// --- privacy ------------------------------------------------------------------

/** "You can delete your data at any time through the app settings" (Privacy Policy). */
export async function deleteAllHealthData(db: SQLiteDatabase) {
  await db.execAsync(`
    DELETE FROM medication_doses;
    DELETE FROM headache_episodes;
    DELETE FROM blood_pressure_readings;
    DELETE FROM notes;
  `);
}
