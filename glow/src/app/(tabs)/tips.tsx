import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Card, Chip, Header, Screen } from '@/components/ui';
import { AREA_BY_ID, AREAS, type AreaId } from '@/data/areas';
import { TIPS } from '@/data/tips';
import { tapSelect } from '@/lib/haptics';
import { useGlow } from '@/lib/store';
import { Space, Type, useTheme } from '@/lib/theme';

export default function Tips() {
  const t = useTheme();
  const { state } = useGlow();
  const [filter, setFilter] = useState<AreaId | 'mine' | 'all'>(state.areas.length > 0 ? 'mine' : 'all');

  const tips = TIPS.filter((tip) =>
    filter === 'all' ? true : filter === 'mine' ? state.areas.includes(tip.area) : tip.area === filter,
  );

  const select = (f: typeof filter) => {
    tapSelect();
    setFilter(f);
  };

  return (
    <Screen>
      <Header eyebrow={`${TIPS.length} tips`} title="Tips" />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroller}
        contentContainerStyle={styles.chips}>
        {state.areas.length > 0 ? (
          <Chip label="For you" selected={filter === 'mine'} onPress={() => select('mine')} />
        ) : null}
        <Chip label="All" selected={filter === 'all'} onPress={() => select('all')} />
        {AREAS.map((a) => (
          <Chip key={a.id} label={a.name} selected={filter === a.id} onPress={() => select(a.id)} />
        ))}
      </ScrollView>

      <View style={{ gap: Space.md }}>
        {tips.map((tip) => {
          const area = AREA_BY_ID[tip.area];
          return (
            <Pressable
              key={tip.id}
              onPress={() => router.push({ pathname: '/tip/[id]', params: { id: tip.id } })}
              accessibilityRole="button"
              style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
              <Card style={styles.tipCard}>
                <View style={{ flex: 1, gap: Space.xs }}>
                  <View style={styles.areaRow}>
                    <Icon name={area.icon} size={15} color={t.accent} />
                    <Text style={[Type.eyebrow, { color: t.accent }]}>{area.name}</Text>
                  </View>
                  <Text style={[Type.headline, { color: t.text }]}>{tip.title}</Text>
                  <Text style={[Type.subhead, { color: t.textSecondary }]}>{tip.summary}</Text>
                </View>
                <Icon name="chevron" size={18} color={t.textTertiary} />
              </Card>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chipScroller: {
    marginHorizontal: -Space.lg,
    marginTop: -Space.sm,
    flexGrow: 0,
  },
  chips: {
    gap: Space.sm,
    paddingHorizontal: Space.lg,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    padding: Space.xl,
  },
  areaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs + 2,
  },
});
