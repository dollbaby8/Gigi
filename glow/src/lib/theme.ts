import { useColorScheme } from 'react-native';

/**
 * Glow design tokens.
 *
 * Rules (keep them — they are what make the app feel designed, not assembled):
 * - One accent (warm clay rose). It is only spent on progress, checked state and primary actions.
 * - One grey family: warm stone greys. Never mix in cool greys.
 * - Shapes: cards 20, icon tiles and inputs 12, calendar cells 8, actions and chips are pills.
 * - Spacing is a 4-point scale.
 */

const light = {
  background: '#FAF7F4',
  card: '#FFFFFF',
  fill: '#F2EDE8',
  fillStrong: '#E7E0D8',
  separator: '#ECE6DF',
  text: '#1C1917',
  textSecondary: '#78716C',
  textTertiary: '#A8A29E',
  accent: '#B5524A',
  accentSoft: '#F6E4E1',
  onAccent: '#FFFFFF',
  shadow: '0 1px 2px rgba(68, 51, 40, 0.06), 0 4px 16px rgba(68, 51, 40, 0.05)',
};

const dark: typeof light = {
  background: '#121010',
  card: '#1E1B19',
  fill: '#2A2624',
  fillStrong: '#36302C',
  separator: '#2E2926',
  text: '#F5F0EB',
  textSecondary: '#A8A29E',
  textTertiary: '#78716C',
  accent: '#E07A6F',
  accentSoft: '#3A2522',
  onAccent: '#1C1917',
  shadow: '0 0 0 1px rgba(255, 255, 255, 0.04)',
};

export type Palette = typeof light;

export const Palettes = { light, dark };

export function useTheme(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}

export const Space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Radius = {
  card: 20,
  tile: 12,
  cell: 8,
  pill: 999,
} as const;

export const Type = {
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: '700' as const, letterSpacing: 0.37 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' as const, letterSpacing: 0.35 },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600' as const, letterSpacing: -0.41 },
  body: { fontSize: 17, lineHeight: 24, fontWeight: '400' as const, letterSpacing: -0.41 },
  callout: { fontSize: 16, lineHeight: 21, fontWeight: '400' as const, letterSpacing: -0.32 },
  subhead: { fontSize: 15, lineHeight: 20, fontWeight: '400' as const, letterSpacing: -0.24 },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const, letterSpacing: -0.08 },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const, letterSpacing: 0 },
  eyebrow: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600' as const,
    letterSpacing: 0.6,
    textTransform: 'uppercase' as const,
  },
} as const;

/** Max content width so the layout stays phone-shaped on tablets and the web. */
export const MaxWidth = 560;
