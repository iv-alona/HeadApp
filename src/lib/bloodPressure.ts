/**
 * Office blood pressure categories from the 2024 ESC Guidelines for the management of
 * elevated blood pressure and hypertension, plus a safety "very high" band.
 * Informational only: the app is not a medical device (see Terms of Use).
 *
 *   Not elevated        systolic < 120   and diastolic < 70
 *   Elevated            systolic 120–139 or  diastolic 70–89
 *   Hypertension range  systolic >= 140  or  diastolic >= 90
 *   Very high           systolic >= 180  or  diastolic >= 110   (safety prompt)
 */
export type BpCategory = 'not_elevated' | 'elevated' | 'hypertension' | 'very_high';

export const BP_CATEGORY_INFO: Record<BpCategory, { label: string; color: string; advice?: string }> = {
  not_elevated: { label: 'Not elevated', color: '#7FB069' },
  elevated: { label: 'Elevated', color: '#E6C768' },
  hypertension: { label: 'Hypertension range', color: '#E07A5F' },
  very_high: {
    label: 'Very high',
    color: '#C8414B',
    advice: 'If you feel unwell, seek medical help now.',
  },
};

export const BP_DISCLAIMER = 'For information only, not a diagnosis.';

export function bpCategory(systolic: number, diastolic: number): BpCategory {
  if (systolic >= 180 || diastolic >= 110) return 'very_high';
  if (systolic >= 140 || diastolic >= 90) return 'hypertension';
  if (systolic >= 120 || diastolic >= 70) return 'elevated';
  return 'not_elevated';
}
