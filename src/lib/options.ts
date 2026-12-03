import type { HeadLocation } from '@/db/repository';

export const HEAD_LOCATIONS: readonly { value: HeadLocation; label: string }[] = [
  { value: 'forehead', label: 'Forehead' },
  { value: 'left_temple', label: 'Left temple' },
  { value: 'right_temple', label: 'Right temple' },
  { value: 'top', label: 'Top of head' },
  { value: 'back_of_head', label: 'Back of head' },
  { value: 'neck', label: 'Neck' },
  { value: 'behind_eyes', label: 'Behind the eyes' },
];

export const PAIN_TYPES = [
  { value: 'throbbing', label: 'Throbbing' },
  { value: 'pressing', label: 'Pressing' },
  { value: 'stabbing', label: 'Stabbing' },
  { value: 'dull', label: 'Dull' },
] as const;

export const SYMPTOMS = [
  { value: 'nausea', label: 'Nausea' },
  { value: 'vomiting', label: 'Vomiting' },
  { value: 'light_sensitivity', label: 'Light sensitivity' },
  { value: 'sound_sensitivity', label: 'Sound sensitivity' },
  { value: 'aura', label: 'Aura' },
  { value: 'dizziness', label: 'Dizziness' },
] as const;

export const TRIGGERS = [
  { value: 'poor_sleep', label: 'Poor sleep' },
  { value: 'stress', label: 'Stress' },
  { value: 'weather', label: 'Weather' },
  { value: 'alcohol', label: 'Alcohol' },
  { value: 'skipped_meal', label: 'Skipped meal' },
  { value: 'dehydration', label: 'Dehydration' },
  { value: 'menstrual_cycle', label: 'Menstrual cycle' },
  { value: 'screen_time', label: 'Screen time' },
  { value: 'caffeine', label: 'Caffeine' },
] as const;

export const MEDICATION_HELPED = [
  { value: 0, label: 'No' },
  { value: 1, label: 'Partly' },
  { value: 2, label: 'Yes' },
] as const;

export function labelFor(options: readonly { value: string; label: string }[], value: string): string {
  return options.find((o) => o.value === value)?.label ?? value;
}
