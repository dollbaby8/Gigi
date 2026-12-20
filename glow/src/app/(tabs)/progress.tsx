import { StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Card, Header, Muted, Screen, SectionLabel, Separator } from '@/components/ui';
import { addDays, dayOfMonth, fromKey, lastDays, todayKey } from '@/lib/dates';
import {
  bestStreak,
  dayRatio,
  glowStreak,
  habitStreak,
  STREAK_THRESHOLD,
  totalCheckIns,
  weekCompletion,
} from '@/lib/stats';
import { useGlow } from '@/lib/store';
import { Radius, Space, Type, useTheme } from '@/lib/theme';

const WEEKS = 5;

export default function Progress() {
  const t = useTheme();
  const { state } = useGlow();
  const today = todayKey();

  const streak = glowStreak(state, today);
  const best = bestStreak(state, today);
  const week = Math.round(weekCompletion(state, today) * 100);
  const checkIns = totalCheckIns(state);

  return (
    <Screen>
      <Header eyebrow="Your glow-up" title="Progress" />

      <View style={styles.statGrid}>
        <Stat icon="flame" value={`${streak}`} label="day streak" accent />
        <Stat icon="trophy" value={`${best}`} label="best streak" />
        <Stat icon="calendar" value={`${week}%`} label="this week" />
        <Stat icon="today" value={formatCount(checkIns)} label="check-ins" />
      </View>
      <Muted style={{ marginTop: -Space.md, paddingHorizontal: Space.xs }}>
        A day counts toward your streak once at least half of your habits are done.
      </Muted>

      <SectionLabel icon="calendar">{`Last ${WEEKS} weeks`}</SectionLabel>
      <Card style={{ padding: Space.lg }}>
        <Heatmap today={today} />
      </Card>

      {state.habits.length > 0 ? (
        <>
          <SectionLabel icon="today">By habit · last 7 days</SectionLabel>
          <Card>
            {state.habits.map((h, i) => {
              const days = lastDays(today, 7);
              const s = habitStreak(state, h.id, today);
              return (
                <View key={h.id}>
                  {i > 0 ? <Separator inset={Space.lg} /> : null}
                  <View style={styles.habitRow}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[Type.subhead, { color: t.text, fontWeight: '600' }]} numberOfLines={1}>
                        {h.title}
                      </Text>
                      <Text style={[Type.footnote, styles.tabular, { color: t.textSecondary }]}>
                        {s > 0 ? `${s}-day streak` : 'Not started'}
                      </Text>
                    </View>
                    <View style={styles.dots}>
                      {days.map((d) => (
                        <View
                          key={d}
                          style={[
                            styles.habitDot,
                            { backgroundColor: (state.log[d] ?? []).includes(h.id) ? t.accent : t.fill },
                          ]}
                        />
                      ))}
                    </View>
                  </View>
                </View>
              );
            })}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

function Stat({ icon, value, label, accent }: { icon: IconName; value: string; label: string; accent?: boolean }) {
  const t = useTheme();
  return (
    <Card style={styles.stat}>
      <Icon name={icon} size={18} color={accent ? t.accent : t.textSecondary} />
      <Text style={[styles.statValue, styles.tabular, { color: t.text }]}>{value}</Text>
      <Text style={[Type.footnote, { color: t.textSecondary }]}>{label}</Text>
    </Card>
  );
}

/** Calendar of the last few weeks, Monday-first, shaded by how much of the day was done. */
function Heatmap({ today }: { today: string }) {
  const t = useTheme();
  const { state } = useGlow();

  // End on the Sunday of this week so rows are whole weeks.
  const mondayIndex = (fromKey(today).getDay() + 6) % 7;
  const end = addDays(today, 6 - mondayIndex);
  const days = lastDays(end, WEEKS * 7);
  const rows = Array.from({ length: WEEKS }, (_, w) => days.slice(w * 7, w * 7 + 7));
  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <View style={{ gap: Space.sm }}>
      <View style={styles.heatRow}>
        {labels.map((l, i) => (
          <Text key={i} style={[Type.caption, styles.heatLabel, { color: t.textTertiary }]}>
            {l}
          </Text>
        ))}
      </View>
      {rows.map((row) => (
        <View key={row[0]} style={styles.heatRow}>
          {row.map((d) => {
            const future = d > today;
            const before = d < state.startDay;
            const ratio = future || before ? 0 : dayRatio(state, d);
            const hit = ratio >= STREAK_THRESHOLD;
            return (
              <View
                key={d}
                accessibilityLabel={`${d}: ${Math.round(ratio * 100)} percent`}
                style={[
                  styles.heatCell,
                  {
                    backgroundColor: t.fill,
                    opacity: future || before ? 0.45 : 1,
                    borderWidth: d === today ? 2 : 0,
                    borderColor: t.text,
                  },
                ]}>
                {ratio > 0 ? (
                  <View style={[StyleSheet.absoluteFill, { backgroundColor: t.accent, opacity: 0.3 + ratio * 0.7 }]} />
                ) : null}
                <Text
                  style={[
                    Type.caption,
                    styles.tabular,
                    { color: hit ? t.onAccent : t.textSecondary, fontWeight: d === today ? '700' : '500' },
                  ]}>
                  {dayOfMonth(d)}
                </Text>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '')}k`;
  return String(n);
}

const styles = StyleSheet.create({
  tabular: { fontVariant: ['tabular-nums'] },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space.md,
  },
  stat: {
    flexBasis: '46%',
    flexGrow: 1,
    padding: Space.lg,
    gap: Space.xs,
  },
  statValue: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    marginTop: Space.xs,
  },
  heatRow: {
    flexDirection: 'row',
    gap: Space.sm,
  },
  heatLabel: {
    flex: 1,
    textAlign: 'center',
  },
  heatCell: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: Radius.cell,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
  },
  dots: {
    flexDirection: 'row',
    gap: 5,
  },
  habitDot: {
    width: 12,
    height: 12,
    borderRadius: Radius.pill,
  },
});
