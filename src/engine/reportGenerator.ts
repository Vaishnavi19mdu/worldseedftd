import type { ChronicleEntry, DailyReport, ResourcePool } from '../types';

const SEASONS = ['Early Spring', 'High Bloom', 'Amber Harvest', 'Quiet Tide'] as const;
const WEATHERS = [
  'Gentle sea breeze',
  'Warm morning sun',
  'Soft coastal mist',
  'Clear starlit dusk',
] as const;

export function createInitialReport(worldName: string, biomeName: string): DailyReport {
  return {
    day: 1,
    seasonLabel: SEASONS[0],
    weatherLabel: WEATHERS[0],
    netDelta: {},
    entries: [
      {
        id: 'entry-day-1-landing',
        title: `First hearth lit on ${worldName}`,
        note: `Six settlers anchored on the ${biomeName.toLowerCase()} shoreline with fresh timber, tools, and heirloom grain.`,
        tone: 'flourish',
      },
    ],
    generatedAtIso: new Date().toISOString(),
  };
}

export function buildDailyReport(params: {
  day: number;
  worldName: string;
  buildingCount: number;
  actionsTakenYesterday: number;
  netDelta: Partial<ResourcePool>;
}): DailyReport {
  const seasonLabel = SEASONS[(params.day - 1) % SEASONS.length];
  const weatherLabel = WEATHERS[(params.day * 3) % WEATHERS.length];

  const entries: ChronicleEntry[] = [
    {
      id: `entry-day-${params.day}-dawn`,
      title: `Dawn breaks over ${params.worldName}`,
      note:
        params.buildingCount > 0
          ? `${params.buildingCount} island structure${params.buildingCount === 1 ? '' : 's'} contributed steady morning stores.`
          : 'Settlers gathered around the shoreline camp to survey open meadow plots.',
      tone: 'steady',
    },
  ];

  if (params.actionsTakenYesterday > 0) {
    entries.push({
      id: `entry-day-${params.day}-effort`,
      title: 'Yesterday’s stewardship bore fruit',
      note: `Completed ${params.actionsTakenYesterday} island effort${params.actionsTakenYesterday === 1 ? '' : 's'} before dusk.`,
      tone: 'flourish',
    });
  } else {
    entries.push({
      id: `entry-day-${params.day}-rest`,
      title: 'A restful tide',
      note: `${weatherLabel} drifted across the cove while villagers rested and mended nets.`,
      tone: 'weather',
    });
  }

  return {
    day: params.day,
    seasonLabel,
    weatherLabel,
    netDelta: params.netDelta,
    entries,
    generatedAtIso: new Date().toISOString(),
  };
}
