import type {
  BiomeId,
  IslandTile,
  LandExpansionState,
  TerrainKind,
  WorldState,
} from '../types';
import { createSeededRng } from '../utilities';
import { appendExpansionGoldDeposit } from './gold';
import { awardCustomXp } from './progression';
import { getIslandSurfaceHeight, tileGridToWorldXZ } from './worldGenerator';

export const EXPANSION_UNLOCK_COMPLETED_DAY = 3;
export const EXPANSION_AREA_PERCENT = 15;
export const EXPANSION_MILESTONE_XP = 75;
export const EXPANSION_REWARD_ID = 'milestone:land_expansion_day3';

interface ExpansionTileBlueprint {
  col: number;
  row: number;
  terrain: TerrainKind;
  elevation: number;
}

export function createInitialLandExpansionState(): LandExpansionState {
  return {
    unlockedOnDay: null,
    expanded: false,
    expandedOnDay: null,
    areaIncreasePercent: EXPANSION_AREA_PERCENT,
    addedTileIds: [],
    discoveryNotified: false,
  };
}

export function isDay3Completed(world: WorldState): boolean {
  return (
    world.day > EXPANSION_UNLOCK_COMPLETED_DAY ||
    (world.progression?.lastCompletedDayAwarded ?? 0) >= EXPANSION_UNLOCK_COMPLETED_DAY
  );
}

export function isLandExpansionUnlocked(world: WorldState): boolean {
  return isDay3Completed(world);
}

export function canActivateLandExpansion(world: WorldState): boolean {
  return isLandExpansionUnlocked(world) && !world.landExpansion?.expanded;
}

export interface IslandLandMetrics {
  totalTiles: number;
  baseTiles: number;
  addedTiles: number;
  occupiedTiles: number;
  openBuildableTiles: number;
  expanded: boolean;
  unlocked: boolean;
  surfaceAreaPercent: number;
}

export function getLandMetrics(world: WorldState): IslandLandMetrics {
  const expanded = Boolean(world.landExpansion?.expanded);
  const unlocked = isLandExpansionUnlocked(world);
  const occupiedTiles = world.tiles.filter((t) => t.buildingId !== null).length;
  const openBuildableTiles = world.tiles.filter(
    (t) => t.buildingId === null && t.terrain !== 'water'
  ).length;
  const addedTiles = world.tiles.filter((t) => t.isExpansion).length;

  return {
    totalTiles: world.tiles.length,
    baseTiles: 25,
    addedTiles,
    occupiedTiles,
    openBuildableTiles,
    expanded,
    unlocked,
    surfaceAreaPercent: expanded ? 100 + EXPANSION_AREA_PERCENT : 100,
  };
}

/**
 * Generates 4 connected eastern coastal shelf tiles that genuinely extend
 * buildable territory (+16% plot count, matching the +15% continuous coastline
 * surface area increase) without shifting existing coordinates or placing
 * tiles on water.
 */
export function generateExpansionTiles(
  seedPhrase: string,
  biomeId: BiomeId
): IslandTile[] {
  const rng = createSeededRng(`${seedPhrase}-${biomeId}-expansion-v1`);
  const northFlankTerrain: TerrainKind =
    biomeId === 'arid' ? 'ridge' : rng() > 0.35 ? 'forest' : 'ridge';

  const specs: ExpansionTileBlueprint[] = [
    { col: 5, row: 1, terrain: northFlankTerrain, elevation: northFlankTerrain === 'ridge' ? 3 : 2 },
    { col: 5, row: 2, terrain: 'meadow', elevation: 2 },
    { col: 5, row: 3, terrain: 'meadow', elevation: 2 },
    { col: 6, row: 2, terrain: 'shore', elevation: 1 },
  ];

  return specs.map((spec) => {
    const { x, z } = tileGridToWorldXZ(spec.col, spec.row);
    const height = getIslandSurfaceHeight(x, z, seedPhrase, biomeId, 1);
    const safeElevation = Math.max(1, Math.min(4, Math.round(height * 2.1)));
    return {
      id: `tile-${spec.col}-${spec.row}`,
      col: spec.col,
      row: spec.row,
      terrain: spec.terrain,
      elevation: spec.terrain === 'shore' ? 1 : Math.max(spec.elevation, safeElevation),
      buildingId: null,
      isExpansion: true,
    };
  });
}

export interface LandExpansionExecutionOutcome {
  nextWorld: WorldState;
  xpEarned: number;
  leveledUp: boolean;
  newLevel: number;
  addedTiles: IslandTile[];
}

export function executeLandExpansion(
  world: WorldState
): LandExpansionExecutionOutcome | null {
  if (!canActivateLandExpansion(world)) {
    return null;
  }

  const prevXp = world.progression.totalXp;
  const prevLevel = world.progression.level;

  const existingIds = new Set(world.tiles.map((t) => t.id));
  const candidateTiles = generateExpansionTiles(world.seedPhrase, world.biomeId);
  const newTiles = candidateTiles.filter((t) => !existingIds.has(t.id));
  const nextTiles = [...world.tiles, ...newTiles];
  const addedTileIds = newTiles.map((t) => t.id);

  const nextProgression = awardCustomXp(
    {
      ...world,
      progression: world.progression,
    },
    {
      rewardId: EXPANSION_REWARD_ID,
      kind: 'milestone',
      title: 'Land Expanded (+15%)',
      description: `Raised a connected eastern shelf on ${world.islandName}, adding ${addedTileIds.length} new buildable plots.`,
      xp: EXPANSION_MILESTONE_XP,
    }
  );

  const xpEarned = Math.max(0, nextProgression.totalXp - prevXp);
  const leveledUp = nextProgression.level > prevLevel;

  const nowIso = new Date().toISOString();
  const nextReports = world.reports.map((report, idx) =>
    idx === 0
      ? {
          ...report,
          entries: [
            {
              id: `entry-day-${world.day}-land-expansion`,
              title: 'Eastern Horizon Expanded (+15% Land)',
              note: `Surveyors mapped ${addedTileIds.length} newly risen plots along the sunlit eastern coast of ${world.islandName}.`,
              tone: 'flourish' as const,
            },
            ...report.entries,
          ],
        }
      : report
  );

  const nextJournal = world.leadership
    ? [
        {
          id: `journal-expansion-${Date.now()}`,
          day: world.day,
          category: 'exploration' as const,
          title: 'Land Expansion Surveyed',
          description: `Unlocked +15% new island landmass (${addedTileIds.length} new buildable coastal plots).`,
          outcome: '+15% Eastern Horizon Added',
          xpAwarded: xpEarned,
          timestampIso: nowIso,
        },
        ...world.leadership.journal,
      ].slice(0, 40)
    : [];

  const nextWorld: WorldState = {
    ...world,
    tiles: nextTiles,
    landExpansion: {
      unlockedOnDay: world.landExpansion?.unlockedOnDay ?? world.day,
      expanded: true,
      expandedOnDay: world.day,
      areaIncreasePercent: EXPANSION_AREA_PERCENT,
      addedTileIds,
      discoveryNotified: true,
    },
    goldState: appendExpansionGoldDeposit(
      world.goldState,
      world.seedPhrase,
      world.biomeId,
      nextTiles,
      newTiles
    ),
    progression: nextProgression,
    leadership: world.leadership
      ? {
          ...world.leadership,
          journal: nextJournal,
        }
      : world.leadership,
    reports: nextReports,
    actionLog: [
      {
        id: `log-${world.day}-land-expansion-${Date.now()}`,
        actionId: 'land_expansion',
        label: 'Expanded Island Land (+15%)',
        day: world.day,
        summary: `New connected coastline emerged along the east shore, opening ${addedTileIds.length} usable plots.`,
        apSpent: 0,
      },
      ...world.actionLog,
    ].slice(0, 32),
    updatedAtIso: nowIso,
  };

  return {
    nextWorld,
    xpEarned,
    leveledUp,
    newLevel: nextProgression.level,
    addedTiles: newTiles,
  };
}
