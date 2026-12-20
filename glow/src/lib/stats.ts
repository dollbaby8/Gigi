import { addDays, lastDays, todayKey } from './dates';
import type { GlowState } from './store';

/** A day "counts" toward the Glow streak once at least half of the habits are done. */
export const STREAK_THRESHOLD = 0.5;

export function doneOn(state: GlowState, day: string): string[] {
  const ids = new Set(state.habits.map((h) => h.id));
  return (state.log[day] ?? []).filter((id) => ids.has(id));
}

export function dayRatio(state: GlowState, day: string): number {
  if (state.habits.length === 0) return 0;
  return doneOn(state, day).length / state.habits.length;
}

function countBack(from: string, floor: string, hit: (day: string) => boolean): number {
  let count = 0;
  let day = from;
  while (day >= floor && hit(day)) {
    count += 1;
    day = addDays(day, -1);
  }
  return count;
}

/** Current streak. Today only adds to it once it's met; an unfinished today doesn't break it. */
export function glowStreak(state: GlowState, today = todayKey()): number {
  const hit = (d: string) => dayRatio(state, d) >= STREAK_THRESHOLD;
  const start = hit(today) ? today : addDays(today, -1);
  return countBack(start, state.startDay, hit);
}

export function bestStreak(state: GlowState, today = todayKey()): number {
  let best = 0;
  let run = 0;
  for (let day = state.startDay; day <= today; day = addDays(day, 1)) {
    run = dayRatio(state, day) >= STREAK_THRESHOLD ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

export function habitStreak(state: GlowState, habitId: string, today = todayKey()): number {
  const hit = (d: string) => (state.log[d] ?? []).includes(habitId);
  const start = hit(today) ? today : addDays(today, -1);
  return countBack(start, state.startDay, hit);
}

/** Average completion over the last 7 days the app has been in use. */
export function weekCompletion(state: GlowState, today = todayKey()): number {
  const days = lastDays(today, 7).filter((d) => d >= state.startDay);
  if (days.length === 0 || state.habits.length === 0) return 0;
  return days.reduce((sum, d) => sum + dayRatio(state, d), 0) / days.length;
}

export function totalCheckIns(state: GlowState): number {
  return Object.values(state.log).reduce((sum, ids) => sum + ids.length, 0);
}
