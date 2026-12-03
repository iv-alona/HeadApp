/**
 * Design tokens taken from the HeadApp Figma file (Design page, Components section).
 * The Figma design is dark-only, so the app uses a single dark palette.
 */

export const Colors = {
  /** Screen background ("синій" in Figma) */
  background: '#38486B',
  /** Header, tab bar and input background */
  surface: '#221D35',
  /** Cards and list rows */
  surfaceRaised: '#2F3D5C',
  /** Primary text ("білий" in Figma) */
  text: '#ECEFF4',
  textSecondary: '#B4BCCD',
  /** Buttons, links, selected states ("Accents/Indigo" in Figma) */
  accent: '#6155F5',
  /** Logo "Head & Heart" green ("Зелений" in Figma) */
  brandGreen: '#41922A',
  /** Disabled button background */
  disabled: '#D9D9D9',
  disabledText: '#5B6478',
  border: '#4A5A80',
  danger: '#E5484D',
} as const;

/** Headache intensity 0–10 mapped to a calm-to-alarming scale for calendar cells and chips. */
export function intensityColor(intensity: number): string {
  if (intensity <= 0) return Colors.surfaceRaised;
  if (intensity <= 3) return '#7FB069';
  if (intensity <= 6) return '#E6AA68';
  if (intensity <= 8) return '#E07A5F';
  return '#C8414B';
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
  sm: 6,
  md: 8,
  lg: 16,
  pill: 999,
} as const;
