import type {
  ConstructionPriority,
  ExplorationDirection,
  GatheringPriority,
  LeadershipDecisionDefinition,
  WorkAssignmentRole,
} from '../types';

export interface WorkRoleSpec {
  id: WorkAssignmentRole;
  label: string;
  description: string;
  zoneHint: string;
}

export const WORK_ROLE_SPECS: WorkRoleSpec[] = [
  {
    id: 'farming',
    label: 'Farming & Terraces',
    description: 'Tend vegetable rows, irrigation channels, and seedbeds.',
    zoneHint: 'Meadow & Farm Plots',
  },
  {
    id: 'gathering',
    label: 'Resource Gathering',
    description: 'Forage fallen timber, shorestone, and wild herbs along the ridge.',
    zoneHint: 'Grove & Headland',
  },
  {
    id: 'construction',
    label: 'Construction Crew',
    description: 'Prepare foundation stone, timber joinery, and hearth framing.',
    zoneHint: 'Building Sites & Hearth',
  },
  {
    id: 'exploration',
    label: 'Exploration & Cove',
    description: 'Sound coastal currents, mend skiff sails, and chart neighbor straits.',
    zoneHint: 'South Cove & Boathouse',
  },
  {
    id: 'community',
    label: 'Community Commons',
    description: 'Keep lanterns lit, prepare meals, and tend the village square.',
    zoneHint: 'Village Commons & Hearth',
  },
];

export interface PriorityOptionSpec<T extends string> {
  id: T;
  label: string;
  effectSummary: string;
  detail: string;
  isPreview?: boolean;
}

export const GATHERING_PRIORITIES: PriorityOptionSpec<GatheringPriority>[] = [
  {
    id: 'timber',
    label: 'Timber',
    effectSummary: '+1 extra Timber when running Forage the Grove',
    detail: 'Focus crews on windfall cedar and grove pruning.',
  },
  {
    id: 'stone',
    label: 'Stone',
    effectSummary: '+1 extra Stone when running Gather Shorestone',
    detail: 'Direct masonry sleds toward tide-washed headland boulders.',
  },
  {
    id: 'grain',
    label: 'Grain',
    effectSummary: '+1 extra Grain when running Forage the Grove',
    detail: 'Prioritize wild rye, berries, and meadow seed gathering.',
  },
];

export const CONSTRUCTION_PRIORITIES: PriorityOptionSpec<ConstructionPriority>[] = [
  {
    id: 'farm',
    label: 'Farm Expansion',
    effectSummary: 'Highlights Small Farm & Terraced Farm blueprints in Actions & Build',
    detail: 'Channel settlement craft toward dependable food production.',
  },
  {
    id: 'settlement',
    label: 'Settlement Improvement',
    effectSummary: 'Highlights Timber Hearth & Community Hall blueprints',
    detail: 'Strengthen shared warmth, gathering space, and village cohesion.',
  },
  {
    id: 'storage',
    label: 'Storage & Craft',
    effectSummary: 'Highlights Stone Quarry & Watch Lantern (Granaries in Preview)',
    detail: 'Prepare stone foundations and protective stores for growing harvests.',
    isPreview: true,
  },
  {
    id: 'coastal',
    label: 'Coastal Structures',
    effectSummary: 'Highlights Watch Lantern & shoreline outposts (Harbor Piers in Preview)',
    detail: 'Prepare coastal beacons and landings along the strait.',
    isPreview: true,
  },
];

export const EXPLORATION_DIRECTIONS: PriorityOptionSpec<ExplorationDirection>[] = [
  {
    id: 'discovery',
    label: 'Nearby Island Discovery',
    effectSummary: '+1 Timber bonus on Chart Neighbor Strait & atlas beacon focus',
    detail: 'Send skiffs outward toward fog-veiled silhouettes on the Archipelago Atlas.',
  },
  {
    id: 'route_prep',
    label: 'Sailing Route Preparation',
    effectSummary: '+1 Harmony bonus on Chart Neighbor Strait',
    detail: 'Chart safer tides and lantern waypoints between allied harbors.',
  },
  {
    id: 'resource_scouting',
    label: 'Resource Exploration',
    effectSummary: '+1 Grain bonus on Chart Neighbor Strait',
    detail: 'Survey nearby reefs, driftwood shoals, and coastal foraging coves.',
  },
];

export const LEADERSHIP_DECISIONS: LeadershipDecisionDefinition[] = [
  {
    id: 'food_distribution',
    title: 'Food Distribution',
    subtitle: 'Daily Provision Directive',
    description:
      'Decide how your settlement balances today’s communal tables against long-term seed and grain stores.',
    xpReward: 25,
    options: [
      {
        id: 'balanced',
        label: 'Share Surplus at the Hearth',
        consequenceSummary: 'Spend 1 Grain -> +1 Harmony across village households today.',
        apCost: 0,
        resourceCost: { grain: 1 },
        resourceGain: { harmony: 1 },
        harmonyNote: 'Explicitly adds +1 Harmony through shared stewardship.',
      },
      {
        id: 'grain_reserve',
        label: 'Hold Reserve for Tomorrow’s Dawn',
        consequenceSummary: 'Sets Reserve Ration policy -> +1 extra Grain yield on next Dawn.',
        apCost: 0,
        dailyGrainBonus: 1,
      },
      {
        id: 'seed_expansion',
        label: 'Timber-Frame Coldframes',
        consequenceSummary: 'Spend 2 Timber -> +2 Grain immediately from protected sprout beds.',
        apCost: 0,
        resourceCost: { timber: 2 },
        resourceGain: { grain: 2 },
      },
    ],
  },
  {
    id: 'village_gathering',
    title: 'Village Gathering',
    subtitle: 'Commons Hearth Assembly',
    description:
      'Bring settlers together around the Timber Hearth to align voices, share craft knowledge, and lift spirits.',
    xpReward: 30,
    options: [
      {
        id: 'hearth_circle',
        label: 'Evening Hearth Circle',
        consequenceSummary: '1 AP -> +2 Harmony & +1 Grain from shared hearth baking.',
        apCost: 1,
        resourceGain: { harmony: 2, grain: 1 },
        harmonyNote: 'Explicitly grants +2 Harmony from hosting the hearth gathering.',
      },
      {
        id: 'craft_exchange',
        label: 'Tool & Timber Exchange',
        consequenceSummary: '1 AP -> +1 Harmony & +2 Timber from organized workshop mending.',
        apCost: 1,
        resourceGain: { harmony: 1, timber: 2 },
        harmonyNote: 'Explicitly grants +1 Harmony from cooperative craft sharing.',
      },
    ],
  },
  {
    id: 'community_organization',
    title: 'Community Organization',
    subtitle: 'Civic Stewardship Charter',
    description:
      'Coordinate how your villagers maintain tools, paths, and coastal lanterns throughout the day.',
    xpReward: 20,
    options: [
      {
        id: 'apprentice_pairing',
        label: 'Masonry Apprentice Pairing',
        consequenceSummary: '0 AP -> +1 Stone salvaged from tidied quarry sleds.',
        apCost: 0,
        resourceGain: { stone: 1 },
      },
      {
        id: 'driftwood_watch',
        label: 'Shoreline Driftwood Sweep',
        consequenceSummary: '0 AP -> +1 Timber collected along the morning tide line.',
        apCost: 0,
        resourceGain: { timber: 1 },
      },
    ],
  },
];
