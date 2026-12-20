import { SymbolView, type AndroidSymbol } from 'expo-symbols';
import type { ColorValue, StyleProp, ViewStyle } from 'react-native';
import type { SFSymbol } from 'sf-symbols-typescript';

/**
 * One icon family per platform: SF Symbols on iOS, Material Symbols on Android and web.
 * Screens refer to icons by meaning, never by platform name.
 */
const ICONS = {
  skin: { ios: 'face.smiling', md: 'face' },
  hair: { ios: 'scissors', md: 'content_cut' },
  body: { ios: 'figure.walk', md: 'directions_walk' },
  style: { ios: 'tshirt', md: 'checkroom' },
  sleep: { ios: 'moon.stars', md: 'bedtime' },
  confidence: { ios: 'figure.stand', md: 'accessibility_new' },
  morning: { ios: 'sunrise', md: 'wb_twilight' },
  day: { ios: 'sun.max', md: 'light_mode' },
  evening: { ios: 'moon', md: 'dark_mode' },
  check: { ios: 'checkmark', md: 'check' },
  flame: { ios: 'flame.fill', md: 'local_fire_department' },
  tips: { ios: 'lightbulb', md: 'lightbulb' },
  today: { ios: 'checkmark.circle', md: 'check_circle' },
  progress: { ios: 'chart.bar', md: 'bar_chart' },
  plus: { ios: 'plus', md: 'add' },
  minus: { ios: 'minus', md: 'remove' },
  close: { ios: 'xmark', md: 'close' },
  chevron: { ios: 'chevron.right', md: 'chevron_right' },
  edit: { ios: 'slider.horizontal.3', md: 'tune' },
  trophy: { ios: 'trophy', md: 'emoji_events' },
  calendar: { ios: 'calendar', md: 'calendar_month' },
  clock: { ios: 'clock', md: 'schedule' },
} as const satisfies Record<string, { ios: SFSymbol; md: AndroidSymbol }>;

export type IconName = keyof typeof ICONS;

export function iconSymbols(name: IconName) {
  return ICONS[name];
}

export function Icon({
  name,
  size = 20,
  color,
  style,
}: {
  name: IconName;
  size?: number;
  color: ColorValue;
  style?: StyleProp<ViewStyle>;
}) {
  const symbol = ICONS[name];
  return (
    <SymbolView
      name={{ ios: symbol.ios, android: symbol.md, web: symbol.md }}
      size={size}
      tintColor={color}
      style={style}
    />
  );
}
