import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Card, Chip, IconTile, PillButton, SectionLabel, Separator } from '@/components/ui';
import { AREA_BY_ID, AREAS, type AreaId } from '@/data/areas';
import { HABIT_LIBRARY, TIME_LABEL, TIME_ORDER, type TimeOfDay } from '@/data/habits';
import { tapCheck, tapSelect, tapSuccess } from '@/lib/haptics';
import { useGlow } from '@/lib/store';
import { MaxWidth, Radius, Space, Type, useTheme } from '@/lib/theme';

const SHORT_TIME: Record<TimeOfDay, string> = { morning: 'Morning', day: 'Daytime', evening: 'Evening' };

export default function EditHabits() {
  const t = useTheme();
  const { state, addLibraryHabit, addCustomHabit, removeHabit } = useGlow();
  const mine = new Set(state.habits.map((h) => h.id));

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              hitSlop={8}
              style={{ paddingHorizontal: process.env.EXPO_OS === 'web' ? Space.lg : 0 }}>
              <Text style={[Type.headline, { color: t.accent }]}>Done</Text>
            </Pressable>
          ),
        }}
      />
      <ScrollView
        style={{ flex: 1, backgroundColor: t.background }}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}>
        <View style={styles.column}>
          <SectionLabel>{`Your habits · ${state.habits.length}`}</SectionLabel>
          <Card>
            {state.habits.length === 0 ? (
              <Text style={[Type.subhead, styles.emptyText, { color: t.textSecondary }]}>
                Nothing here yet. Add some from the library below.
              </Text>
            ) : (
              TIME_ORDER.flatMap((time) => state.habits.filter((h) => h.time === time)).map((h, i) => (
                <View key={h.id}>
                  {i > 0 ? <Separator inset={72} /> : null}
                  <View style={styles.row}>
                    <IconTile name={AREA_BY_ID[h.area].icon} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[Type.headline, { color: t.text }]}>{h.title}</Text>
                      <Text style={[Type.footnote, { color: t.textSecondary }]}>
                        {SHORT_TIME[h.time]} · {AREA_BY_ID[h.area].name}
                      </Text>
                    </View>
                    <RoundAction
                      icon="minus"
                      label={`Remove ${h.title}`}
                      onPress={() => {
                        tapCheck();
                        removeHabit(h.id);
                      }}
                    />
                  </View>
                </View>
              ))
            )}
          </Card>

          <SectionLabel>Create your own</SectionLabel>
          <CustomHabitForm onAdd={addCustomHabit} defaultArea={state.areas[0] ?? 'skin'} />

          {AREAS.map((area) => {
            const available = HABIT_LIBRARY.filter((h) => h.area === area.id && !mine.has(h.id));
            if (available.length === 0) return null;
            return (
              <View key={area.id} style={{ gap: Space.lg }}>
                <SectionLabel icon={area.icon}>{area.name}</SectionLabel>
                <Card>
                  {available.map((h, i) => (
                    <View key={h.id}>
                      {i > 0 ? <Separator inset={Space.lg} /> : null}
                      <View style={styles.row}>
                        <View style={{ flex: 1, gap: 2 }}>
                          <Text style={[Type.headline, { color: t.text }]}>{h.title}</Text>
                          <Text style={[Type.footnote, { color: t.textSecondary }]}>
                            {SHORT_TIME[h.time]} · {h.detail}
                          </Text>
                        </View>
                        <RoundAction
                          icon="plus"
                          label={`Add ${h.title}`}
                          tone="accent"
                          onPress={() => {
                            tapCheck();
                            addLibraryHabit(h.id);
                          }}
                        />
                      </View>
                    </View>
                  ))}
                </Card>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </>
  );
}

function RoundAction({
  icon,
  label,
  onPress,
  tone = 'neutral',
}: {
  icon: 'plus' | 'minus';
  label: string;
  onPress: () => void;
  tone?: 'neutral' | 'accent';
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [
        styles.round,
        { backgroundColor: tone === 'accent' ? t.accentSoft : t.fill, opacity: pressed ? 0.7 : 1 },
      ]}>
      <Icon name={icon} size={18} color={tone === 'accent' ? t.accent : t.textSecondary} />
    </Pressable>
  );
}

function CustomHabitForm({
  onAdd,
  defaultArea,
}: {
  onAdd: (title: string, area: AreaId, time: TimeOfDay) => void;
  defaultArea: AreaId;
}) {
  const t = useTheme();
  const [title, setTitle] = useState('');
  const [time, setTime] = useState<TimeOfDay>('morning');
  const [area, setArea] = useState<AreaId>(defaultArea);

  const submit = () => {
    if (!title.trim()) return;
    onAdd(title, area, time);
    tapSuccess();
    setTitle('');
  };

  return (
    <Card style={styles.form}>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="e.g. Gua sha for 3 minutes"
        placeholderTextColor={t.textTertiary}
        returnKeyType="done"
        onSubmitEditing={submit}
        maxLength={60}
        style={[Type.body, styles.input, { color: t.text, backgroundColor: t.fill }]}
      />
      <Text style={[Type.footnote, { color: t.textSecondary }]}>When</Text>
      <View style={styles.chipRow}>
        {TIME_ORDER.map((tod) => (
          <Chip
            key={tod}
            label={SHORT_TIME[tod]}
            selected={time === tod}
            onPress={() => {
              tapSelect();
              setTime(tod);
            }}
          />
        ))}
      </View>
      <Text style={[Type.footnote, { color: t.textSecondary }]}>Area</Text>
      <View style={styles.chipRow}>
        {AREAS.map((a) => (
          <Chip
            key={a.id}
            label={a.name}
            selected={area === a.id}
            onPress={() => {
              tapSelect();
              setArea(a.id);
            }}
          />
        ))}
      </View>
      <PillButton
        label="Add habit"
        icon="plus"
        onPress={submit}
        disabled={!title.trim()}
        style={{ marginTop: Space.sm }}
      />
      <Text style={[Type.footnote, { color: t.textTertiary }]}>{TIME_LABEL[time]} · shows on your Today list</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Space.lg,
    paddingTop: Space.lg,
    paddingBottom: Space.xxxl * 2,
    alignItems: 'center',
  },
  column: {
    width: '100%',
    maxWidth: MaxWidth,
    gap: Space.xxl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.lg,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
    minHeight: 64,
  },
  round: {
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    padding: Space.xl,
    textAlign: 'center',
  },
  form: {
    padding: Space.lg,
    gap: Space.sm,
  },
  input: {
    minHeight: 48,
    paddingHorizontal: Space.lg,
    borderRadius: Radius.tile,
    borderCurve: 'continuous',
    marginBottom: Space.xs,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space.sm,
  },
});
