import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import type { AreaId } from '@/data/areas';
import { HABIT_BY_ID, HABIT_LIBRARY, type TimeOfDay } from '@/data/habits';

import { todayKey } from './dates';

export type Habit = {
  id: string;
  title: string;
  detail: string;
  area: AreaId;
  time: TimeOfDay;
  custom?: boolean;
};

export type GlowState = {
  onboarded: boolean;
  areas: AreaId[];
  habits: Habit[];
  /** Completed habit ids per day ("YYYY-MM-DD"). */
  log: Record<string, string[]>;
  /** First day the user used the app. Days before it don't count against streaks. */
  startDay: string;
};

const STORAGE_KEY = 'glow:v1';

function initialState(): GlowState {
  return { onboarded: false, areas: [], habits: [], log: {}, startDay: todayKey() };
}

type GlowContextValue = {
  state: GlowState;
  ready: boolean;
  completeOnboarding: (areas: AreaId[]) => void;
  toggleHabit: (habitId: string, day: string) => boolean;
  addLibraryHabit: (habitId: string) => void;
  addCustomHabit: (title: string, area: AreaId, time: TimeOfDay) => void;
  removeHabit: (habitId: string) => void;
  resetAll: () => void;
};

const GlowContext = createContext<GlowContextValue | null>(null);

export function GlowProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GlowState>(initialState);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setState({ ...initialState(), ...(JSON.parse(raw) as Partial<GlowState>) });
      })
      .catch(() => {
        // Corrupt or unavailable storage: start fresh rather than crash.
      })
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  const completeOnboarding = useCallback((areas: AreaId[]) => {
    const habits = HABIT_LIBRARY.filter((h) => h.starter && areas.includes(h.area)).map(
      ({ id, title, detail, area, time }) => ({ id, title, detail, area, time }),
    );
    setState((s) => ({ ...s, onboarded: true, areas, habits, startDay: todayKey() }));
  }, []);

  const toggleHabit = useCallback(
    (habitId: string, day: string) => {
      const wasDone = (state.log[day] ?? []).includes(habitId);
      setState((s) => {
        const done = s.log[day] ?? [];
        const next = done.includes(habitId) ? done.filter((id) => id !== habitId) : [...done, habitId];
        const startDay = day < s.startDay ? day : s.startDay;
        return { ...s, startDay, log: { ...s.log, [day]: next } };
      });
      return !wasDone;
    },
    [state.log],
  );

  const addLibraryHabit = useCallback((habitId: string) => {
    const template = HABIT_BY_ID[habitId];
    if (!template) return;
    setState((s) => {
      if (s.habits.some((h) => h.id === habitId)) return s;
      const { id, title, detail, area, time } = template;
      const areas = s.areas.includes(area) ? s.areas : [...s.areas, area];
      return { ...s, areas, habits: [...s.habits, { id, title, detail, area, time }] };
    });
  }, []);

  const addCustomHabit = useCallback((title: string, area: AreaId, time: TimeOfDay) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setState((s) => ({
      ...s,
      habits: [
        ...s.habits,
        { id: `custom-${Date.now()}`, title: trimmed, detail: 'Your own habit', area, time, custom: true },
      ],
    }));
  }, []);

  const removeHabit = useCallback((habitId: string) => {
    setState((s) => ({ ...s, habits: s.habits.filter((h) => h.id !== habitId) }));
  }, []);

  const resetAll = useCallback(() => setState(initialState()), []);

  const value = useMemo(
    () => ({
      state,
      ready,
      completeOnboarding,
      toggleHabit,
      addLibraryHabit,
      addCustomHabit,
      removeHabit,
      resetAll,
    }),
    [state, ready, completeOnboarding, toggleHabit, addLibraryHabit, addCustomHabit, removeHabit, resetAll],
  );

  return <GlowContext.Provider value={value}>{children}</GlowContext.Provider>;
}

export function useGlow(): GlowContextValue {
  const value = useContext(GlowContext);
  if (!value) throw new Error('useGlow must be used inside <GlowProvider>');
  return value;
}
