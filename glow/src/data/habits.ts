import type { AreaId } from './areas';

export type TimeOfDay = 'morning' | 'day' | 'evening';

export type HabitTemplate = {
  id: string;
  title: string;
  detail: string;
  area: AreaId;
  time: TimeOfDay;
  /** Seeded automatically when the user picks this area during setup. */
  starter?: boolean;
};

export const TIME_LABEL: Record<TimeOfDay, string> = {
  morning: 'Morning',
  day: 'During the day',
  evening: 'Evening',
};

export const TIME_ORDER: TimeOfDay[] = ['morning', 'day', 'evening'];

export const HABIT_LIBRARY: HabitTemplate[] = [
  // Skin
  { id: 'spf', title: 'Sunscreen, SPF 30+', detail: 'Face, neck and ears, even when it’s cloudy', area: 'skin', time: 'morning', starter: true },
  { id: 'cleanse-pm', title: 'Cleanse before bed', detail: 'Take off makeup and sunscreen, then wash', area: 'skin', time: 'evening', starter: true },
  { id: 'moisturize', title: 'Moisturize on damp skin', detail: 'Locks in water right after washing', area: 'skin', time: 'evening' },
  { id: 'lip-care', title: 'Lip balm with SPF', detail: 'Soft lips, no sun damage', area: 'skin', time: 'day' },
  { id: 'hands-off', title: 'Hands off your face', detail: 'Less transfer, fewer breakouts', area: 'skin', time: 'day' },

  // Hair
  { id: 'heat-protect', title: 'Heat protectant first', detail: 'Before any blow-dryer or iron', area: 'hair', time: 'morning', starter: true },
  { id: 'satin', title: 'Satin pillowcase or bonnet', detail: 'Less friction, less frizz and breakage', area: 'hair', time: 'evening', starter: true },
  { id: 'scalp-massage', title: '2-minute scalp massage', detail: 'Fingertips, not nails', area: 'hair', time: 'evening' },
  { id: 'detangle', title: 'Detangle ends first', detail: 'Wide-tooth comb, work from the bottom up', area: 'hair', time: 'morning' },

  // Body
  { id: 'water', title: 'Drink 8 glasses of water', detail: 'Keep a bottle where you can see it', area: 'body', time: 'day', starter: true },
  { id: 'steps', title: 'Walk 7,000 steps', detail: 'A walk at lunch gets you halfway', area: 'body', time: 'day', starter: true },
  { id: 'strength', title: '20 minutes of strength', detail: 'Squats, lunges, push-ups — tone shows', area: 'body', time: 'day' },
  { id: 'protein', title: 'Protein with breakfast', detail: 'Steadier energy, fewer cravings', area: 'body', time: 'morning' },
  { id: 'stretch', title: 'Stretch for 5 minutes', detail: 'Hips, chest and neck', area: 'body', time: 'evening' },

  // Style
  { id: 'plan-outfit', title: 'Lay out tomorrow’s outfit', detail: 'Decide tonight, look sharp tomorrow', area: 'style', time: 'evening', starter: true },
  { id: 'steam', title: 'Steam or press what you wear', detail: 'Wrinkles read as tired', area: 'style', time: 'morning', starter: true },
  { id: 'accessory', title: 'Add one finishing piece', detail: 'Earrings, a watch, a belt or a scarf', area: 'style', time: 'morning' },
  { id: 'nails', title: 'Check nails and polish', detail: 'Chips are the first thing people notice', area: 'style', time: 'evening' },

  // Sleep
  { id: 'screens-off', title: 'Screens off 30 min before bed', detail: 'Read, stretch or plan tomorrow', area: 'sleep', time: 'evening', starter: true },
  { id: 'same-wake', title: 'Wake up at the same time', detail: 'Even on weekends, within an hour', area: 'sleep', time: 'morning', starter: true },
  { id: 'caffeine-cutoff', title: 'No caffeine after 2 pm', detail: 'It’s still in your system at bedtime', area: 'sleep', time: 'day' },
  { id: 'cool-room', title: 'Cool, dark bedroom', detail: 'Around 65–68°F, lights off', area: 'sleep', time: 'evening' },

  // Confidence
  { id: 'posture', title: 'Posture check', detail: 'Ears over shoulders, shoulders back and down', area: 'confidence', time: 'day', starter: true },
  { id: 'floss', title: 'Floss', detail: 'A healthy smile is a confident smile', area: 'confidence', time: 'evening', starter: true },
  { id: 'brows', title: 'Groom your brows', detail: 'Brush up and tidy — it frames the face', area: 'confidence', time: 'morning' },
  { id: 'compliment', title: 'Say one kind thing to yourself', detail: 'Out loud, in the mirror', area: 'confidence', time: 'morning' },
];

export const HABIT_BY_ID = Object.fromEntries(HABIT_LIBRARY.map((h) => [h.id, h])) as Record<
  string,
  HabitTemplate
>;
