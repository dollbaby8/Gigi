import type { AreaId } from './areas';

export type Tip = {
  id: string;
  area: AreaId;
  title: string;
  summary: string;
  body: string[];
  /** A habit from the library this tip turns into. */
  habitId?: string;
};

export const TIPS: Tip[] = [
  // Skin
  {
    id: 'sunscreen-anti-aging',
    area: 'skin',
    title: 'Sunscreen is the real anti-aging product',
    summary: 'Most visible skin aging comes from the sun. Daily SPF is the cheapest fix there is.',
    body: [
      'Fine lines, dark spots and uneven texture are mostly caused by years of everyday sun, not by age alone. That includes the sun through car and office windows.',
      'Use a broad-spectrum SPF 30 or higher every morning as the last step of your routine. About a nickel-sized amount covers the face; don’t forget your neck and ears.',
      'If you’re outside for long stretches, reapply every two hours. A powder or spray SPF makes that easy over makeup.',
    ],
    habitId: 'spf',
  },
  {
    id: 'moisturize-damp',
    area: 'skin',
    title: 'Moisturize while your skin is still damp',
    summary: 'The minute after you wash is when moisturizer works best.',
    body: [
      'Moisturizer mostly works by sealing water into the skin. Put it on within a minute of washing, while your face is still slightly damp, and you trap more of that water.',
      'Pat, don’t rub. A thin layer is enough; more product doesn’t mean more hydration.',
    ],
    habitId: 'moisturize',
  },
  {
    id: 'never-sleep-makeup',
    area: 'skin',
    title: 'Never sleep in makeup',
    summary: 'Clogged pores and dull skin start here. Keep wipes by the bed for tired nights.',
    body: [
      'Makeup, sunscreen and the day’s oil sit in your pores overnight if you skip cleansing. That shows up as breakouts and a dull look the next morning.',
      'On wiped-out nights, a cleansing balm or micellar water on a cotton pad is far better than nothing. Keep a pack of wipes on your nightstand as a backup plan.',
    ],
    habitId: 'cleanse-pm',
  },

  // Hair
  {
    id: 'heat-protectant',
    area: 'hair',
    title: 'Heat protectant every single time',
    summary: 'Hot tools are the fastest way to dull, breaking hair. A protectant spray is your insurance.',
    body: [
      'Blow-dryers, flat irons and curling irons can damage the outer layer of the hair, which is what makes it look shiny.',
      'Mist a heat protectant through damp hair before blow-drying, and again on dry hair before an iron. Keep tools at the lowest heat setting that still works for your hair.',
    ],
    habitId: 'heat-protect',
  },
  {
    id: 'satin-pillowcase',
    area: 'hair',
    title: 'Upgrade your pillowcase',
    summary: 'Satin or silk means less friction overnight: less frizz, fewer creases, longer-lasting styles.',
    body: [
      'Cotton grips hair as you move in your sleep, which roughs it up and causes breakage. A satin or silk pillowcase lets hair glide instead.',
      'Bonus: your blowout lasts an extra day, and you wake up with fewer sleep creases on your face.',
    ],
    habitId: 'satin',
  },
  {
    id: 'trim-schedule',
    area: 'hair',
    title: 'Book trims before you need them',
    summary: 'A small trim every 8–12 weeks keeps ends looking full and healthy.',
    body: [
      'Split ends travel up the hair shaft over time. Regular small trims stop that and keep the bottom of your hair looking thick.',
      'Book your next appointment before you leave the salon so it’s already on your calendar.',
    ],
  },

  // Body
  {
    id: 'hydration-glow',
    area: 'body',
    title: 'Hydration shows on your face',
    summary: 'Being even a little dehydrated can make you look and feel tired.',
    body: [
      'When you’re low on water, skin can look duller and under-eyes more shadowed, and energy dips in the afternoon.',
      'Keep a bottle on your desk and refill it at set times, like at 10, 1 and 4. Tea and sparkling water count.',
    ],
    habitId: 'water',
  },
  {
    id: 'walk-more',
    area: 'body',
    title: 'Walking is underrated',
    summary: 'A daily walk helps your body, your mood and your sleep, and needs no gym.',
    body: [
      'Walking every day supports heart health, steadier energy and better sleep, which all show up in how you look.',
      'Take calls while walking, park farther away, or do a 15-minute walk after lunch. It adds up fast.',
    ],
    habitId: 'steps',
  },
  {
    id: 'strength-tone',
    area: 'body',
    title: 'Strength training builds the “toned” look',
    summary: 'Muscle is what gives shape. Two or three short sessions a week is enough to see it.',
    body: [
      'Cardio alone doesn’t build the defined, lifted look most people are after. Resistance training does.',
      'Start with body weight: squats, lunges, glute bridges and wall push-ups. Twenty minutes, two or three times a week. Add weights once it feels easy.',
    ],
    habitId: 'strength',
  },

  // Style
  {
    id: 'tailoring',
    area: 'style',
    title: 'Fit beats price',
    summary: 'A $40 piece that’s tailored looks better than a $400 piece that isn’t.',
    body: [
      'The fastest way to look expensive is clothes that fit your body exactly. Hemming pants and taking in a waist usually costs $15–$30.',
      'Find a tailor near you and take your three most-worn pieces in first.',
    ],
  },
  {
    id: 'outfit-night-before',
    area: 'style',
    title: 'Pick your outfit the night before',
    summary: 'Morning-you is rushed. Evening-you has time to put together a look.',
    body: [
      'Deciding the night before means you notice a missing button or wrinkled shirt while there’s still time to fix it, and your mornings get calmer.',
      'Lay out everything, down to jewelry and shoes. Check tomorrow’s weather and calendar first.',
    ],
    habitId: 'plan-outfit',
  },
  {
    id: 'signature-piece',
    area: 'style',
    title: 'Find your finishing piece',
    summary: 'One intentional accessory turns “dressed” into “put-together”.',
    body: [
      'Gold hoops, a great watch, a structured bag or a signature lipstick: a repeated finishing piece becomes part of how people remember you.',
      'Pick one and wear it for two weeks. If you feel more like yourself in it, it’s yours.',
    ],
    habitId: 'accessory',
  },

  // Sleep
  {
    id: 'beauty-sleep',
    area: 'sleep',
    title: 'Beauty sleep is real',
    summary: 'Short sleep shows up as puffier eyes, duller skin and a tired look.',
    body: [
      'Adults generally need at least 7 hours of sleep. After short nights, people tend to look more tired, with puffier eyes and paler skin.',
      'Count back 8 hours from your alarm. That’s your target lights-out time.',
    ],
    habitId: 'screens-off',
  },
  {
    id: 'consistent-wake',
    area: 'sleep',
    title: 'Anchor your wake-up time',
    summary: 'A consistent wake time does more for sleep quality than a consistent bedtime.',
    body: [
      'Your body clock sets itself by when you wake up and see light. Keep it within about an hour every day, weekends included.',
      'Get daylight in the first 30 minutes: open the blinds, or have coffee by a window.',
    ],
    habitId: 'same-wake',
  },
  {
    id: 'caffeine',
    area: 'sleep',
    title: 'Your afternoon coffee is still awake at midnight',
    summary: 'Caffeine lingers for hours. Move your last cup earlier.',
    body: [
      'Caffeine can stay in your system for many hours, so a 4 pm latte can still be affecting your sleep at bedtime.',
      'Try a 2 pm cutoff for two weeks and notice how you sleep. Switch to decaf or tea in the afternoon.',
    ],
    habitId: 'caffeine-cutoff',
  },

  // Confidence
  {
    id: 'posture-presence',
    area: 'confidence',
    title: 'Posture is the instant glow-up',
    summary: 'Standing tall looks confident, makes clothes hang better and reads as energy.',
    body: [
      'Quick check: ears over shoulders, shoulders back and down, chest open. Imagine a string pulling the top of your head up.',
      'Set a reminder for mid-morning and mid-afternoon, the two times most people slump at a desk.',
    ],
    habitId: 'posture',
  },
  {
    id: 'brows-frame',
    area: 'confidence',
    title: 'Brows frame your whole face',
    summary: 'Groomed brows make you look more awake and polished, even with no makeup.',
    body: [
      'Brush brows up with a spoolie, then tidy only the obvious strays. A clear brow gel keeps them in place all day.',
      'For shaping, a professional brow appointment once is worth it. Then just maintain the shape they give you.',
    ],
    habitId: 'brows',
  },
  {
    id: 'smile-care',
    area: 'confidence',
    title: 'Look after your smile',
    summary: 'A healthy smile is one of the first things people notice about you.',
    body: [
      'Floss daily and brush twice for two minutes. Keep up with dental cleanings, which also remove surface stains.',
      'Coffee, tea and red wine stain. Rinse with water right after and your whitening lasts longer.',
    ],
    habitId: 'floss',
  },
];

export const TIP_BY_ID = Object.fromEntries(TIPS.map((t) => [t.id, t])) as Record<string, Tip>;

/** Same tip all day, a different one tomorrow. Prefers tips for the user's areas. */
export function tipOfTheDay(dateKey: string, areas: AreaId[]): Tip {
  const pool = TIPS.filter((t) => areas.length === 0 || areas.includes(t.area));
  const list = pool.length > 0 ? pool : TIPS;
  let hash = 0;
  for (const ch of dateKey) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return list[hash % list.length];
}
