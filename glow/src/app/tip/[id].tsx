import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Card, PillButton } from '@/components/ui';
import { AREA_BY_ID } from '@/data/areas';
import { HABIT_BY_ID } from '@/data/habits';
import { TIP_BY_ID } from '@/data/tips';
import { tapSuccess } from '@/lib/haptics';
import { useGlow } from '@/lib/store';
import { MaxWidth, Space, Type, useTheme } from '@/lib/theme';

export default function TipDetail() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, addLibraryHabit } = useGlow();
  const tip = TIP_BY_ID[id];

  if (!tip) {
    return (
      <View style={[styles.missing, { backgroundColor: t.background }]}>
        <Stack.Screen options={{ title: 'Tip' }} />
        <Text style={[Type.headline, { color: t.text }]}>This tip isn’t available.</Text>
      </View>
    );
  }

  const area = AREA_BY_ID[tip.area];
  const habit = tip.habitId ? HABIT_BY_ID[tip.habitId] : undefined;
  const added = habit ? state.habits.some((h) => h.id === habit.id) : false;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.background }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}>
      <View style={styles.column}>
        <View style={{ gap: Space.sm }}>
          <View style={styles.areaRow}>
            <Icon name={area.icon} size={16} color={t.accent} />
            <Text style={[Type.eyebrow, { color: t.accent }]}>{area.name}</Text>
          </View>
          <Text style={[Type.largeTitle, { color: t.text, fontSize: 30, lineHeight: 36 }]} accessibilityRole="header">
            {tip.title}
          </Text>
          <Text style={[Type.callout, { color: t.textSecondary, fontSize: 18, lineHeight: 25 }]}>{tip.summary}</Text>
        </View>

        <View style={{ gap: Space.lg }}>
          {tip.body.map((p) => (
            <Text key={p} style={[Type.body, { color: t.text }]}>
              {p}
            </Text>
          ))}
        </View>

        {habit ? (
          <Card style={styles.habitCard}>
            <Text style={[Type.eyebrow, { color: t.textSecondary }]}>Make it a habit</Text>
            <Text style={[Type.headline, { color: t.text }]}>{habit.title}</Text>
            <Text style={[Type.subhead, { color: t.textSecondary }]}>{habit.detail}</Text>
            <PillButton
              label={added ? 'In your habits' : 'Add to my habits'}
              icon={added ? 'check' : 'plus'}
              kind={added ? 'secondary' : 'primary'}
              disabled={added}
              onPress={() => {
                addLibraryHabit(habit.id);
                tapSuccess();
              }}
              style={{ marginTop: Space.sm }}
            />
          </Card>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Space.xl,
    paddingTop: Space.sm,
    paddingBottom: Space.xxxl * 2,
    alignItems: 'center',
  },
  column: {
    width: '100%',
    maxWidth: MaxWidth,
    gap: Space.xxl,
  },
  areaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs + 2,
  },
  habitCard: {
    padding: Space.xl,
    gap: Space.xs,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
