import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Card, Header, IconTile, PillButton, ProgressRing, Screen, SectionLabel, Separator } from '@/components/ui';
import { AREA_BY_ID } from '@/data/areas';
import { TIME_LABEL, TIME_ORDER, type TimeOfDay } from '@/data/habits';
import { tipOfTheDay } from '@/data/tips';
import { dayOfMonth, greeting, lastDays, longDate, todayKey, weekdayShort } from '@/lib/dates';
import { tapCheck, tapSuccess } from '@/lib/haptics';
import { dayRatio, doneOn, glowStreak, habitStreak, STREAK_THRESHOLD } from '@/lib/stats';
import { useGlow, type Habit } from '@/lib/store';
import { Radius, Space, Type, useTheme } from '@/lib/theme';

const TIME_ICON = { morning: 'morning', day: 'day', evening: 'evening' } as const;

export default function Today() {
  const t = useTheme();
  const { state, toggleHabit } = useGlow();
  const today = todayKey();
  const [day, setDay] = useState(today);
  const isToday = day === today;

  const done = new Set(doneOn(state, day));
  const total = state.habits.length;
  const ratio = dayRatio(state, day);
  const streak = glowStreak(state, today);
  const tip = tipOfTheDay(today, state.areas);

  const onToggle = (habit: Habit) => {
    const nowDone = toggleHabit(habit.id, day);
    if (nowDone && done.size + 1 === total) tapSuccess();
    else tapCheck();
  };

  const remaining = total - done.size;
  const message =
    total === 0
      ? 'Add a few habits to start'
      : remaining === 0
        ? 'All done. You’re glowing.'
        : ratio >= STREAK_THRESHOLD
          ? `${remaining} to go — streak secured`
          : `${remaining} to go`;

  return (
    <Screen>
      <Header
        eyebrow={longDate(day)}
        title={isToday ? greeting() : 'Catching up'}
        action={
          <Pressable
            onPress={() => router.push('/habits')}
            accessibilityRole="button"
            accessibilityLabel="Edit habits"
            hitSlop={8}
            style={({ pressed }) => [styles.roundButton, { backgroundColor: t.fill, opacity: pressed ? 0.7 : 1 }]}>
            <Icon name="edit" size={20} color={t.text} />
          </Pressable>
        }
      />

      <WeekStrip selected={day} today={today} onSelect={setDay} />

      <Card style={styles.summary}>
        <ProgressRing value={ratio}>
          <Text style={[Type.headline, styles.tabular, { color: t.text }]}>
            {done.size}/{total}
          </Text>
        </ProgressRing>
        <View style={{ flex: 1, gap: Space.sm }}>
          <Text style={[Type.headline, { color: t.text }]}>{message}</Text>
          <View style={styles.streakRow}>
            <Icon name="flame" size={16} color={streak > 0 ? t.accent : t.textTertiary} />
            <Text style={[Type.subhead, styles.tabular, { color: t.textSecondary }]}>
              {streak === 1 ? '1-day streak' : `${streak}-day streak`}
            </Text>
          </View>
        </View>
      </Card>

      {total === 0 ? (
        <Card style={styles.empty}>
          <Text style={[Type.headline, { color: t.text, textAlign: 'center' }]}>No habits yet</Text>
          <Text style={[Type.subhead, { color: t.textSecondary, textAlign: 'center' }]}>
            Pick a few from the library, or write your own.
          </Text>
          <PillButton label="Add habits" icon="plus" onPress={() => router.push('/habits')} />
        </Card>
      ) : (
        TIME_ORDER.map((time) => {
          const habits = state.habits.filter((h) => h.time === time);
          if (habits.length === 0) return null;
          return <HabitGroup key={time} time={time} habits={habits} done={done} onToggle={onToggle} />;
        })
      )}

      <Pressable
        onPress={() => router.push({ pathname: '/tip/[id]', params: { id: tip.id } })}
        accessibilityRole="button"
        style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
        <Card style={styles.tip}>
          <View style={{ flex: 1, gap: Space.xs }}>
            <View style={styles.streakRow}>
              <Icon name="tips" size={16} color={t.accent} />
              <Text style={[Type.eyebrow, { color: t.accent }]}>Tip of the day</Text>
            </View>
            <Text style={[Type.headline, { color: t.text }]}>{tip.title}</Text>
            <Text style={[Type.subhead, { color: t.textSecondary }]} numberOfLines={2}>
              {tip.summary}
            </Text>
          </View>
          <Icon name="chevron" size={18} color={t.textTertiary} />
        </Card>
      </Pressable>
    </Screen>
  );
}

function HabitGroup({
  time,
  habits,
  done,
  onToggle,
}: {
  time: TimeOfDay;
  habits: Habit[];
  done: Set<string>;
  onToggle: (h: Habit) => void;
}) {
  const { state } = useGlow();
  return (
    <View style={{ gap: Space.lg }}>
      <SectionLabel icon={TIME_ICON[time]}>{TIME_LABEL[time]}</SectionLabel>
      <Card>
        {habits.map((h, i) => (
          <View key={h.id}>
            {i > 0 ? <Separator inset={72} /> : null}
            <HabitRow habit={h} done={done.has(h.id)} streak={habitStreak(state, h.id)} onPress={() => onToggle(h)} />
          </View>
        ))}
      </Card>
    </View>
  );
}

function HabitRow({
  habit,
  done,
  streak,
  onPress,
}: {
  habit: Habit;
  done: boolean;
  streak: number;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={habit.title}
      style={({ pressed }) => [styles.row, { backgroundColor: pressed ? t.fill : 'transparent' }]}>
      <IconTile name={AREA_BY_ID[habit.area].icon} tone={done ? 'accent' : 'neutral'} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[Type.headline, { color: done ? t.textSecondary : t.text }]}>{habit.title}</Text>
        <Text style={[Type.footnote, { color: t.textSecondary }]} numberOfLines={1}>
          {streak >= 2 ? `${streak} days in a row · ${habit.detail}` : habit.detail}
        </Text>
      </View>
      <View
        style={[
          styles.check,
          { backgroundColor: done ? t.accent : 'transparent', borderColor: done ? t.accent : t.fillStrong },
        ]}>
        {done ? <Icon name="check" size={16} color={t.onAccent} /> : null}
      </View>
    </Pressable>
  );
}

function WeekStrip({
  selected,
  today,
  onSelect,
}: {
  selected: string;
  today: string;
  onSelect: (day: string) => void;
}) {
  const t = useTheme();
  const { state } = useGlow();
  return (
    <View style={styles.week}>
      {lastDays(today, 7).map((d) => {
        const on = d === selected;
        const hit = dayRatio(state, d) >= STREAK_THRESHOLD;
        return (
          <Pressable
            key={d}
            onPress={() => onSelect(d)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={longDate(d)}
            style={[styles.weekDay, { backgroundColor: on ? t.text : 'transparent' }]}>
            <Text style={[Type.caption, { color: on ? t.background : t.textSecondary }]}>{weekdayShort(d)}</Text>
            <Text style={[Type.headline, styles.tabular, { color: on ? t.background : t.text }]}>
              {dayOfMonth(d)}
            </Text>
            <View style={[styles.dot, { backgroundColor: hit ? t.accent : 'transparent' }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabular: { fontVariant: ['tabular-nums'] },
  roundButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xl,
    padding: Space.xl,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs + 2,
  },
  empty: {
    padding: Space.xxl,
    gap: Space.md,
    alignItems: 'stretch',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.lg,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
    minHeight: 64,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: Radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    padding: Space.xl,
  },
  week: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -Space.sm,
  },
  weekDay: {
    width: 42,
    paddingVertical: Space.sm,
    borderRadius: Radius.tile,
    borderCurve: 'continuous',
    alignItems: 'center',
    gap: 2,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: Radius.pill,
    marginTop: 2,
  },
});
