import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Local-only storage (MVP decision, 3 Dec 2026): all health data stays on the device.
 * Migrations run in order; `PRAGMA user_version` records the last one applied.
 */
const MIGRATIONS: string[] = [
  // 1: initial schema
  `
  CREATE TABLE settings (
    key   TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );

  CREATE TABLE headache_episodes (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    started_at  TEXT NOT NULL,              -- ISO 8601
    ended_at    TEXT,                       -- NULL while the episode is ongoing
    intensity   INTEGER NOT NULL CHECK (intensity BETWEEN 0 AND 10),
    locations   TEXT NOT NULL DEFAULT '[]', -- JSON array of HeadLocation
    pain_type   TEXT,
    symptoms    TEXT NOT NULL DEFAULT '[]', -- JSON array of strings
    triggers    TEXT NOT NULL DEFAULT '[]', -- JSON array of strings
    note        TEXT,
    created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  CREATE INDEX idx_headache_started ON headache_episodes (started_at);

  CREATE TABLE medication_doses (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    episode_id  INTEGER REFERENCES headache_episodes (id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    dose        TEXT,
    taken_at    TEXT NOT NULL,
    helped      INTEGER                     -- NULL = not rated yet, 0 = no, 1 = partly, 2 = yes
  );
  CREATE INDEX idx_medication_taken ON medication_doses (taken_at);

  CREATE TABLE blood_pressure_readings (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    measured_at TEXT NOT NULL,
    systolic    INTEGER NOT NULL CHECK (systolic BETWEEN 50 AND 300),
    diastolic   INTEGER NOT NULL CHECK (diastolic BETWEEN 30 AND 200),
    pulse       INTEGER CHECK (pulse BETWEEN 20 AND 250),
    arm         TEXT,                       -- 'left' | 'right'
    position    TEXT,                       -- 'sitting' | 'standing' | 'lying'
    note        TEXT,
    created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  CREATE INDEX idx_bp_measured ON blood_pressure_readings (measured_at);
  `,
  // 2: quick notes (free text, no headache or BP needed)
  `
  CREATE TABLE notes (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    noted_at    TEXT NOT NULL,
    text        TEXT NOT NULL,
    created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  CREATE INDEX idx_notes_noted ON notes (noted_at);
  `,
];

export async function migrateDb(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;

  while (version < MIGRATIONS.length) {
    const sql = MIGRATIONS[version];
    await db.withTransactionAsync(async () => {
      await db.execAsync(sql);
    });
    version += 1;
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }
}
