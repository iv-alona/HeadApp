/**
 * Design tokens taken from the HeadApp Figma file ("Design - Eng" page, Main tabs · MVP screens).
 * Light, warm palette: cream background, dark green primary, plum for headaches.
 */

export const Colors = {
  /** Screen background */
  background: '#F7F1DF',
  /** Cards, tab bar, sheets */
  surface: '#FBFBF5',
  /** Neutral fills: empty day cells, icon tiles, inactive segments */
  surfaceMuted: '#E8DFCF',
  /** Input fill (e.g. "Write a quick note…") */
  input: '#F7F1DF',
  text: '#19202E',
  textSecondary: '#565C66',
  textMuted: '#7A7468',
  /** Primary actions, Blood pressure button, selected tab */
  primary: '#2D503D',
  onPrimary: '#FBFBF5',
  /** Headache button and severe intensity */
  plum: '#97516F',
  border: '#E8DFCF',
  borderStrong: '#658877',
  disabled: '#E8DFCF',
  disabledText: '#7A7468',
  danger: '#97516F',
} as const;

/** Intensity bands used in the 7-day strip, calendar and list badges (Figma legend). */
export const IntensityColors = {
  none: Colors.surfaceMuted,
  mild: '#F0DDB8', // 1–3
  moderate: '#DEA861', // 4–6
  severe: '#97516F', // 7–10
} as const;

export function intensityColor(intensity: number): string {
  if (intensity <= 0) return IntensityColors.none;
  if (intensity <= 3) return IntensityColors.mild;
  if (intensity <= 6) return IntensityColors.moderate;
  return IntensityColors.severe;
}

/** Text color that stays readable on an intensity fill. */
export function onIntensityColor(intensity: number): string {
  return intensity >= 7 ? Colors.onPrimary : Colors.text;
}

export const Fonts = {
  regular: 'Lexend_400Regular',
  medium: 'Lexend_500Medium',
  semibold: 'Lexend_600SemiBold',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;
