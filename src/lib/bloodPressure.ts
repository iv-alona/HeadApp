/**
 * Blood pressure categories (ACC/AHA 2017 guideline, adults).
 * Informational only: the app is not a medical device (see Terms of Use).
 */
export type BpCategory = 'normal' | 'elevated' | 'stage1' | 'stage2' | 'crisis';

export const BP_CATEGORY_INFO: Record<BpCategory, { label: string; color: string }> = {
  normal: { label: 'Normal', color: '#7FB069' },
  elevated: { label: 'Elevated', color: '#E6C768' },
  stage1: { label: 'High (stage 1)', color: '#E6AA68' },
  stage2: { label: 'High (stage 2)', color: '#E07A5F' },
  crisis: { label: 'Very high: seek medical help', color: '#C8414B' },
};

export function bpCategory(systolic: number, diastolic: number): BpCategory {
  if (systolic > 180 || diastolic > 120) return 'crisis';
  if (systolic >= 140 || diastolic >= 90) return 'stage2';
  if (systolic >= 130 || diastolic >= 80) return 'stage1';
  if (systolic >= 120) return 'elevated';
  return 'normal';
}
