import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { MaxWidth, Space, Type, useTheme } from '@/lib/theme';

import { Icon, type IconName } from './icon';

/** On the web there is no native tab bar, so draw a phone-style one. */
export default function AppTabs() {
  const t = useTheme();
  return (
    <Tabs style={{ flex: 1 }}>
      <TabSlot style={{ flex: 1 }} />
      <TabList style={[styles.bar, { backgroundColor: t.background, borderTopColor: t.separator }]}>
        <TabTrigger name="index" href="/" asChild>
          <TabButton icon="today" label="Today" />
        </TabTrigger>
        <TabTrigger name="tips" href="/tips" asChild>
          <TabButton icon="tips" label="Tips" />
        </TabTrigger>
        <TabTrigger name="progress" href="/progress" asChild>
          <TabButton icon="progress" label="Progress" />
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

function TabButton({
  icon,
  label,
  isFocused,
  ...props
}: Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & { icon: IconName; label: string }) {
  const t = useTheme();
  const color = isFocused ? t.accent : t.textTertiary;
  return (
    <Pressable {...props} style={styles.button} accessibilityRole="tab" accessibilityState={{ selected: isFocused }}>
      <Icon name={icon} size={24} color={color} />
      <Text style={[Type.caption, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Space.sm,
    paddingBottom: Space.xl,
  },
  button: {
    flex: 1,
    maxWidth: MaxWidth / 3,
    alignItems: 'center',
    gap: 2,
  },
});
