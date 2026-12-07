import type { WorldEmblemId, WorldEmblemSpec, WorldMode, WorldModeSpec } from '../types';

export const WORLD_MODES: Record<WorldMode, WorldModeSpec> = {
  peaceful: {
    id: 'peaceful',
    name: 'Peaceful Mode',
    subtitle: 'Gentle abundance & calm island building',
    description:
      'Designed for relaxed exploration, creative island design, and steady settlement growth with generous reserves.',
    rules: [
      'Generous starting stores (+4 Timber, +4 Grain, +2 Stone, +2 Harmony)',
      'Lower timber & stone building costs (-1 per resource, minimum 1)',
      '+1 bonus Grain or Harmony on daily stewardship actions and +1 daily harvest',
    ],
    startingResourceOffset: { timber: 4, stone: 2, grain: 4, harmony: 2 },
    buildingCostDelta: -1,
    actionGrainHarmonyBonus: 1,
    dailyGrainDelta: 1,
  },
  standard: {
    id: 'standard',
    name: 'Standard Mode',
    subtitle: 'Balanced stewardship & steady discovery',
    description:
      'The classic WORLDSEED cadence balancing resource planning, seasonal farming, and strait voyages.',
    rules: [
      'Balanced starting timber, stone, grain, and harmony reserves',
      'Standard building costs and daily stewardship yields',
      'Steady 3 Action Points refreshed each morning',
    ],
    startingResourceOffset: {},
    buildingCostDelta: 0,
    actionGrainHarmonyBonus: 0,
    dailyGrainDelta: 0,
  },
  challenge: {
    id: 'challenge',
    name: 'Challenge Mode',
    subtitle: 'Leaner reserves & deliberate resource craft',
    description:
      'Built for careful planners who enjoy tighter early margins, steeper construction craft, and deliberate pacing.',
    rules: [
      'Leaner starting stores (-3 Timber, -2 Stone, -3 Grain)',
      'Higher structure craft costs (+1 Timber and +1 Stone where required)',
      'Tighter daily base harvest (-1 Grain daily base before farm bonuses)',
    ],
    plannedNote: 'Seasonal storm events & winter supply pressure are planned for a future phase.',
    startingResourceOffset: { timber: -3, stone: -2, grain: -3, harmony: 0 },
    buildingCostDelta: 1,
    actionGrainHarmonyBonus: 0,
    dailyGrainDelta: -1,
  },
};

export const WORLD_MODE_LIST: WorldModeSpec[] = [
  WORLD_MODES.peaceful,
  WORLD_MODES.standard,
  WORLD_MODES.challenge,
];

export function getWorldModeSpec(mode?: WorldMode): WorldModeSpec {
  if (mode && mode in WORLD_MODES) {
    return WORLD_MODES[mode];
  }
  return WORLD_MODES.standard;
}

export const WORLD_EMBLEMS: WorldEmblemSpec[] = [
  { id: 'sprout_leaf', label: 'Sprout Leaf', meaning: 'Rooted renewal and fertile groves' },
  { id: 'hearth_flame', label: 'Hearth Lantern', meaning: 'Warmth, shelter, and shared table' },
  { id: 'compass_star', label: 'Compass Rose', meaning: 'Sea routes and charting horizons' },
  { id: 'wave_crescent', label: 'Tide Crescent', meaning: 'Calm harbors and coastal craft' },
  { id: 'pine_crown', label: 'Ridge Pine', meaning: 'Resilience across stone and wind' },
  { id: 'sun_terrace', label: 'Terrace Sun', meaning: 'Harvest terraces and stewardship' },
];

export function getWorldEmblem(emblemId?: string): WorldEmblemSpec {
  return (
    WORLD_EMBLEMS.find((e) => e.id === emblemId) ??
    WORLD_EMBLEMS[0]
  );
}
