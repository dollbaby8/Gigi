import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { MaxWidth, Radius, Space, Type, useTheme } from '@/lib/theme';

import { Icon, type IconName } from './icon';

/** Root scroll container for a tab screen (tabs have no navigation bar, so we pad for the status bar). */
export function Screen({ children, topInset = true }: { children: ReactNode; topInset?: boolean }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.background }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[
        styles.screenContent,
        { paddingTop: (topInset ? insets.top : 0) + Space.lg, paddingBottom: insets.bottom + 96 },
      ]}>
      <View style={styles.column}>{children}</View>
    </ScrollView>
  );
}

export function Header({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}) {
  const t = useTheme();
  return (
    <View style={styles.header}>
      <View style={{ flex: 1, gap: Space.xs }}>
        {eyebrow ? <Text style={[Type.eyebrow, { color: t.textSecondary }]}>{eyebrow}</Text> : null}
        <Text style={[Type.largeTitle, { color: t.text }]} accessibilityRole="header">
          {title}
        </Text>
      </View>
      {action}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: t.card, boxShadow: t.shadow }, style]}>
      {children}
    </View>
  );
}

export function SectionLabel({ children, icon }: { children: string; icon?: IconName }) {
  const t = useTheme();
  return (
    <View style={styles.sectionLabel}>
      {icon ? <Icon name={icon} size={16} color={t.textSecondary} /> : null}
      <Text style={[Type.eyebrow, { color: t.textSecondary }]}>{children}</Text>
    </View>
  );
}

export function IconTile({ name, tone = 'neutral' }: { name: IconName; tone?: 'neutral' | 'accent' }) {
  const t = useTheme();
  return (
    <View
      style={[
        styles.iconTile,
        { backgroundColor: tone === 'accent' ? t.accentSoft : t.fill },
      ]}>
      <Icon name={name} size={20} color={tone === 'accent' ? t.accent : t.textSecondary} />
    </View>
  );
}

export function PillButton({
  label,
  onPress,
  kind = 'primary',
  icon,
  disabled,
  style,
}: {
  label: string;
  onPress: PressableProps['onPress'];
  kind?: 'primary' | 'secondary';
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const primary = kind === 'primary';
  const fg = primary ? t.onAccent : t.text;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: primary ? t.accent : t.fill, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
        style,
      ]}>
      {icon ? <Icon name={icon} size={18} color={fg} /> : null}
      <Text style={[Type.headline, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: selected ? t.text : t.fill, opacity: pressed ? 0.75 : 1 },
      ]}>
      <Text style={[Type.subhead, { fontWeight: '600', color: selected ? t.background : t.text }]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Circular progress, 0–1. */
export function ProgressRing({
  value,
  size = 88,
  stroke = 9,
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
}) {
  const t = useTheme();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, value));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.fill} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={t.accent}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - clamped)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}

export function Separator({ inset = 0 }: { inset?: number }) {
  const t = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: t.separator, marginLeft: inset }} />;
}

export function Muted({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  return <Text style={[Type.footnote, { color: t.textSecondary }, style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  screenContent: {
    paddingHorizontal: Space.lg,
    alignItems: 'center',
  },
  column: {
    width: '100%',
    maxWidth: MaxWidth,
    gap: Space.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Space.md,
  },
  card: {
    borderRadius: Radius.card,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  sectionLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs + 2,
    paddingHorizontal: Space.xs,
    marginBottom: -Space.md,
  },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: Radius.tile,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    minHeight: 50,
    paddingHorizontal: Space.xxl,
    borderRadius: Radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.sm,
  },
  chip: {
    height: 36,
    paddingHorizontal: Space.lg,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
