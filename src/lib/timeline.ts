import type { BloodPressureReading, HeadacheEpisode, MedicationDose, Note } from '@/db/repository';
import { BP_CATEGORY_INFO, bpCategory } from '@/lib/bloodPressure';

export type RecordKind = 'headache' | 'bp' | 'note';

/** One row in History (list or day details), newest first. */
export type TimelineItem = {
  kind: RecordKind;
  id: number;
  at: string;
  title: string;
  subtitle: string;
  intensity?: number;
};

export function buildTimeline(
  episodes: HeadacheEpisode[],
  readings: BloodPressureReading[],
  notes: Note[],
  medications: Map<number, MedicationDose[]>,
): TimelineItem[] {
  const items: TimelineItem[] = [
    ...episodes.map<TimelineItem>((e) => {
      const meds = medications.get(e.id) ?? [];
      return {
        kind: 'headache',
        id: e.id,
        at: e.startedAt,
        title: `Headache · ${e.intensity}/10`,
        subtitle: meds.length ? meds.map((m) => [m.name, m.dose].filter(Boolean).join(' ')).join(', ') : 'No medication',
        intensity: e.intensity,
      };
    }),
    ...readings.map<TimelineItem>((r) => ({
      kind: 'bp',
      id: r.id,
      at: r.measuredAt,
      title: `${r.systolic}/${r.diastolic}${r.pulse ? ` · pulse ${r.pulse}` : ''}`,
      subtitle: BP_CATEGORY_INFO[bpCategory(r.systolic, r.diastolic)].label,
    })),
    ...notes.map<TimelineItem>((n) => ({
      kind: 'note',
      id: n.id,
      at: n.notedAt,
      title: 'Note',
      subtitle: n.text,
    })),
  ];
  return items.sort((a, b) => b.at.localeCompare(a.at));
}
