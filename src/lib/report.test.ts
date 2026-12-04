/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { BloodPressureReading, HeadacheEpisode, MedicationDose } from '../db/repository.ts';
import { buildReportHtml, summarize } from './report.ts';

const ep = (id: number, startedAt: string, intensity: number, triggers: string[] = []): HeadacheEpisode => ({
  id,
  startedAt,
  endedAt: null,
  intensity,
  locations: ['forehead'],
  painType: null,
  symptoms: [],
  triggers,
  note: null,
});

const bp = (id: number, measuredAt: string, systolic: number, diastolic: number): BloodPressureReading => ({
  id,
  measuredAt,
  systolic,
  diastolic,
  pulse: 70,
  arm: null,
  position: null,
  note: null,
});

const episodes = [
  ep(1, '2026-12-01T08:00:00', 3, ['stress']),
  ep(2, '2026-12-01T18:00:00', 7, ['stress', 'poor_sleep']),
  ep(3, '2026-12-03T09:00:00', 5, ['weather']),
];
const readings = [bp(1, '2026-12-01T07:00:00', 120, 80), bp(2, '2026-12-02T07:00:00', 140, 90)];
const medications = new Map<number, MedicationDose[]>([[2, [{ episodeId: 2, name: 'Ibuprofen', dose: '400 mg', helped: 2 }]]]);

test('summary counts headache days, not episodes', () => {
  const s = summarize({ episodes, readings, medications });
  assert.equal(s.headacheDays, 2);
  assert.equal(s.episodes, 3);
  assert.equal(s.avgIntensity, 5);
  assert.equal(s.severeEpisodes, 1);
  assert.equal(s.medicationDays, 1);
  assert.deepEqual(s.topTriggers[0], ['stress', 2]);
  assert.deepEqual(s.avgBp, { systolic: 130, diastolic: 85 });
});

test('report HTML respects the Include toggles and escapes user text', () => {
  const html = buildReportHtml({
    from: new Date(2026, 10, 5),
    to: new Date(2026, 11, 5),
    episodes,
    readings: [{ ...readings[0], note: '<b>after coffee</b>' }],
    medications,
    include: { headaches: true, bloodPressure: true, medications: false },
  });
  assert.match(html, /Headaches/);
  assert.match(html, /Blood pressure/);
  assert.doesNotMatch(html, /Ibuprofen/);
  assert.match(html, /&lt;b&gt;after coffee&lt;\/b&gt;/);
  assert.match(html, /not a medical device/);

  const bpOnly = buildReportHtml({
    from: new Date(2026, 10, 5),
    to: new Date(2026, 11, 5),
    episodes,
    readings,
    medications,
    include: { headaches: false, bloodPressure: true, medications: true },
  });
  assert.doesNotMatch(bpOnly, /<h2>Headaches<\/h2>/);
  assert.match(bpOnly, /Hypertension range/);
});
