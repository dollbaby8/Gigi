import type { IconName } from '@/components/icon';

export type AreaId = 'skin' | 'hair' | 'body' | 'style' | 'sleep' | 'confidence';

export type Area = {
  id: AreaId;
  name: string;
  blurb: string;
  icon: IconName;
};

export const AREAS: Area[] = [
  { id: 'skin', name: 'Skin', blurb: 'Clear, hydrated, protected', icon: 'skin' },
  { id: 'hair', name: 'Hair', blurb: 'Healthy, shiny, less breakage', icon: 'hair' },
  { id: 'body', name: 'Body', blurb: 'Move, hydrate, feel strong', icon: 'body' },
  { id: 'style', name: 'Style', blurb: 'Look put-together, fast', icon: 'style' },
  { id: 'sleep', name: 'Sleep', blurb: 'Rested face, brighter eyes', icon: 'sleep' },
  { id: 'confidence', name: 'Confidence', blurb: 'Posture, presence, glow', icon: 'confidence' },
];

export const AREA_BY_ID = Object.fromEntries(AREAS.map((a) => [a.id, a])) as Record<AreaId, Area>;
