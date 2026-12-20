import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { IconTile, PillButton } from '@/components/ui';
import { AREAS, type AreaId } from '@/data/areas';
import { tapSelect, tapSuccess } from '@/lib/haptics';
import { useGlow } from '@/lib/store';
import { MaxWidth, Radius, Space, Type, useTheme } from '@/lib/theme';

export default function Onboarding() {
  const [step, setStep] = useState<'welcome' | 'areas'>('welcome');
  return step === 'welcome' ? (
    <Welcome onNext={() => setStep('areas')} />
  ) : (
    <PickAreas onBack={() => setStep('welcome')} />
  );
}

function Shell({ children, footer }: { children: React.ReactNode; footer: React.ReactNode }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + Space.xxxl }]}
        contentInsetAdjustmentBehavior="never">
        <View style={styles.column}>{children}</View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + Space.lg, backgroundColor: t.background }]}>
        <View style={styles.column}>{footer}</View>
      </View>
    </View>
  );
}

function Welcome({ onNext }: { onNext: () => void }) {
  const t = useTheme();
  const points = [
    { icon: 'confidence' as const, title: 'Pick what to work on', body: 'Skin, hair, body, style, sleep or confidence.' },
    { icon: 'today' as const, title: 'Check off a few habits a day', body: 'Small, specific steps that actually show.' },
    { icon: 'flame' as const, title: 'Keep your streak going', body: 'See your progress add up week by week.' },
  ];
  return (
    <Shell footer={<PillButton label="Get started" onPress={onNext} />}>
      <View style={{ gap: Space.md, marginTop: Space.xxxl }}>
        <Text style={[styles.brand, { color: t.accent }]}>Glow</Text>
        <Text style={[Type.title, { color: t.text, fontSize: 28, lineHeight: 34 }]}>
          Small daily habits.{'\n'}A real glow-up.
        </Text>
      </View>
      <View style={{ gap: Space.xl, marginTop: Space.lg }}>
        {points.map((p) => (
          <View key={p.title} style={styles.point}>
            <IconTile name={p.icon} tone="accent" />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[Type.headline, { color: t.text }]}>{p.title}</Text>
              <Text style={[Type.subhead, { color: t.textSecondary }]}>{p.body}</Text>
            </View>
          </View>
        ))}
      </View>
    </Shell>
  );
}

function PickAreas({ onBack }: { onBack: () => void }) {
  const t = useTheme();
  const { completeOnboarding } = useGlow();
  const [selected, setSelected] = useState<AreaId[]>([]);

  const toggle = (id: AreaId) => {
    tapSelect();
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const finish = () => {
    tapSuccess();
    // Flipping `onboarded` swaps the protected routes; the router lands on Today by itself.
    completeOnboarding(selected);
  };

  return (
    <Shell
      footer={
        <View style={{ gap: Space.md }}>
          <PillButton label="Start my plan" onPress={finish} disabled={selected.length === 0} />
          <Text style={[Type.footnote, { color: t.textSecondary, textAlign: 'center' }]}>
            {selected.length === 0
              ? 'Choose at least one'
              : `${selected.length * 2} starter habits · change them anytime`}
          </Text>
        </View>
      }>
      <Pressable onPress={onBack} accessibilityRole="button" hitSlop={12} style={{ alignSelf: 'flex-start' }}>
        <Text style={[Type.body, { color: t.accent }]}>Back</Text>
      </Pressable>
      <View style={{ gap: Space.sm }}>
        <Text style={[Type.largeTitle, { color: t.text }]}>What do you want to work on?</Text>
        <Text style={[Type.callout, { color: t.textSecondary }]}>Pick as many as you like.</Text>
      </View>
      <View style={styles.grid}>
        {AREAS.map((area) => {
          const on = selected.includes(area.id);
          return (
            <Pressable
              key={area.id}
              onPress={() => toggle(area.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              style={({ pressed }) => [
                styles.areaCard,
                {
                  backgroundColor: on ? t.accentSoft : t.card,
                  borderColor: on ? t.accent : t.separator,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}>
              <View style={styles.areaTop}>
                <Icon name={area.icon} size={26} color={on ? t.accent : t.textSecondary} />
                <View
                  style={[
                    styles.check,
                    { backgroundColor: on ? t.accent : 'transparent', borderColor: on ? t.accent : t.fillStrong },
                  ]}>
                  {on ? <Icon name="check" size={14} color={t.onAccent} /> : null}
                </View>
              </View>
              <Text style={[Type.headline, { color: t.text }]}>{area.name}</Text>
              <Text style={[Type.footnote, { color: t.textSecondary }]}>{area.blurb}</Text>
            </Pressable>
          );
        })}
      </View>
    </Shell>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: Space.xl,
    paddingBottom: 160,
    alignItems: 'center',
  },
  column: {
    width: '100%',
    maxWidth: MaxWidth,
    gap: Space.xxl,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: Space.xl,
    paddingTop: Space.md,
    alignItems: 'center',
  },
  brand: {
    fontSize: 56,
    lineHeight: 60,
    fontWeight: '800',
    letterSpacing: -1.5,
  },
  point: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space.md,
  },
  areaCard: {
    flexBasis: '47%',
    flexGrow: 1,
    padding: Space.lg,
    gap: Space.xs,
    borderRadius: Radius.card,
    borderCurve: 'continuous',
    borderWidth: 1.5,
  },
  areaTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Space.sm,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
