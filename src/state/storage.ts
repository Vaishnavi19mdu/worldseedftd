import {
  ARCHITECT_HEADGEAR_CATALOG,
  ARCHIPELAGO_ISLANDS,
  CLOTHING_PALETTES,
  DEFAULT_ARCHITECT_APPEARANCE,
  SEED_NEIGHBORS,
  WORLD_EMBLEMS,
} from '../data';
import {
  clampWorkAllocations,
  createInitialGoldState,
  createInitialLandExpansionState,
  createInitialLeadershipState,
  generateExpansionTiles,
  generateIslandTiles,
  getArchitectLevelInfo,
  resolveArchitectHomeAnchor,
  XP_AMOUNTS,
} from '../engine';
import type {
  AchievementRecord,
  ArchitectAppearance,
  ArchitectHeadgearId,
  ArchitectProgressionState,
  AudioPreferences,
  BiomeId,
  IslandEnvironmentState,
  IslandTile,
  LandExpansionState,
  LeadershipState,
  PlacedBuilding,
  WorldEmblemId,
  WorldMode,
  WorldState,
} from '../types';

const STORAGE_KEY = 'worldseed.active_world.v1';
const AUDIO_PREFS_KEY = 'worldseed.audio_prefs.v1';

const DEFAULT_AUDIO_PREFS: AudioPreferences = {
  enabled: true,
  volume: 0.72,
};

function normalizeBiomeId(rawBiome: string): BiomeId {
  if (rawBiome === 'verdant' || rawBiome === 'arid' || rawBiome === 'frost') {
    return rawBiome;
  }
  if (rawBiome === 'sunlit_cove') return 'arid';
  if (rawBiome === 'cedar_highland' || rawBiome === 'lichen_archipelago') return 'frost';
  return 'verdant';
}

function normalizeClothingColor(rawColorId?: string): string {
  if (rawColorId && CLOTHING_PALETTES.some((p) => p.id === rawColorId)) {
    return rawColorId;
  }
  return CLOTHING_PALETTES[0].id;
}

function normalizeWorldMode(rawMode?: string): WorldMode {
  if (rawMode === 'peaceful' || rawMode === 'standard' || rawMode === 'challenge') {
    return rawMode;
  }
  return 'standard';
}

function normalizeEmblemId(rawEmblem?: string): WorldEmblemId {
  const found = WORLD_EMBLEMS.find((e) => e.id === rawEmblem);
  return found ? found.id : 'sprout_leaf';
}


function migrateEnvironmentEffects(parsed: Partial<WorldState>): IslandEnvironmentState {
  const existing = parsed.environmentEffects;
  if (existing && typeof existing.forageCount === 'number') {
    return {
      forageCount: existing.forageCount ?? 0,
      quarryCount: existing.quarryCount ?? 0,
      commonsCount: existing.commonsCount ?? 0,
      voyageCount: existing.voyageCount ?? 0,
      exploredNeighborIds: Array.isArray(existing.exploredNeighborIds)
        ? existing.exploredNeighborIds
        : ['neighbor-oakhaven', 'neighbor-alder'],
      newlyDiscoveredIslandId: existing.newlyDiscoveredIslandId ?? null,
    };
  }

  // Reconstruct counts cleanly from existing actionLog if upgrading from v1 saved world
  const logs = Array.isArray(parsed.actionLog) ? parsed.actionLog : [];
  return {
    forageCount: logs.filter((l) => l.actionId === 'forage_grove').length,
    quarryCount: logs.filter((l) => l.actionId === 'gather_shorestone').length,
    commonsCount: logs.filter((l) => l.actionId === 'tending_circle').length,
    voyageCount: logs.filter((l) => l.actionId === 'chart_strait').length,
    exploredNeighborIds: ['neighbor-oakhaven', 'neighbor-alder'],
    newlyDiscoveredIslandId: null,
  };
}

function migrateProgression(
  parsed: Partial<WorldState>,
  currentDay: number,
  exploredNeighborIds: string[]
): ArchitectProgressionState {
  const existing = parsed.progression;
  if (existing && typeof existing.totalXp === 'number') {
    const safeXp = Math.max(0, existing.totalXp);
    return {
      totalXp: safeXp,
      level: getArchitectLevelInfo(safeXp).level,
      lastCompletedDayAwarded:
        typeof existing.lastCompletedDayAwarded === 'number'
          ? existing.lastCompletedDayAwarded
          : Math.max(0, currentDay - 1),
      awardedRewardIds: Array.isArray(existing.awardedRewardIds)
        ? existing.awardedRewardIds
        : [],
      achievements: Array.isArray(existing.achievements)
        ? existing.achievements
        : [],
    };
  }

  // Backfill legacy saved worlds deterministically so returning players start with earned credit
  const awardedRewardIds: string[] = [];
  const achievements: AchievementRecord[] = [];
  let totalXp = 0;
  const nowIso = new Date().toISOString();

  const buildings = Array.isArray(parsed.buildings) ? parsed.buildings : [];
  buildings.slice(1).forEach((b, idx) => {
    const rewardId = `build:day-${b.builtOnDay}:${b.blueprintId}:count-${idx + 2}`;
    const xp =
      b.blueprintId === 'terraced_farm'
        ? XP_AMOUNTS.majorMilestone
        : b.blueprintId === 'small_farm'
          ? XP_AMOUNTS.smallFarm
          : XP_AMOUNTS.building;
    awardedRewardIds.push(rewardId);
    totalXp += xp;
    achievements.push({
      id: rewardId,
      kind: b.blueprintId.includes('farm') ? 'farm' : 'building',
      title: 'Settlement Structure Built',
      description: 'Backfilled from your existing island settlement.',
      xp,
      day: b.builtOnDay || 1,
      unlockedAtIso: nowIso,
    });
  });

  const unlockedResearch = Array.isArray(parsed.unlockedResearchIds)
    ? parsed.unlockedResearchIds
    : [];
  unlockedResearch.forEach((researchId) => {
    const rewardId = `research:${researchId}`;
    awardedRewardIds.push(rewardId);
    totalXp += XP_AMOUNTS.research;
    achievements.push({
      id: rewardId,
      kind: 'research',
      title: 'Research Completed',
      description: 'Backfilled from completed island research.',
      xp: XP_AMOUNTS.research,
      day: 1,
      unlockedAtIso: nowIso,
    });
  });

  const initialExplored = new Set(['neighbor-oakhaven', 'neighbor-alder']);
  exploredNeighborIds.forEach((nid) => {
    if (!initialExplored.has(nid)) {
      const rewardId = `discovery:${nid}`;
      const island = ARCHIPELAGO_ISLANDS.find((i) => i.id === nid);
      awardedRewardIds.push(rewardId);
      totalXp += XP_AMOUNTS.islandDiscovery;
      achievements.push({
        id: rewardId,
        kind: 'discovery',
        title: `Charted ${island?.name ?? 'Neighbor Shore'}`,
        description: 'Backfilled from charted archipelago expeditions.',
        xp: XP_AMOUNTS.islandDiscovery,
        day: 1,
        unlockedAtIso: nowIso,
      });
    }
  });

  for (let d = 1; d < currentDay; d += 1) {
    const rewardId = `day_complete:${d}`;
    awardedRewardIds.push(rewardId);
    totalXp += XP_AMOUNTS.dailyCompletionBase;
    achievements.push({
      id: rewardId,
      kind: 'day',
      title: `Completed Day ${d}`,
      description: 'Previous daily stewardship cycle.',
      xp: XP_AMOUNTS.dailyCompletionBase,
      day: d,
      unlockedAtIso: nowIso,
    });
  }

  return {
    totalXp,
    level: getArchitectLevelInfo(totalXp).level,
    lastCompletedDayAwarded: Math.max(0, currentDay - 1),
    awardedRewardIds,
    achievements: achievements.reverse().slice(0, 60),
  };
}

function migrateLeadershipState(
  parsed: Partial<WorldState>,
  population: number
): LeadershipState {
  const defaults = createInitialLeadershipState(population);
  const existing = parsed.leadership;
  if (!existing || typeof existing !== 'object') {
    return defaults;
  }

  return {
    workAllocations: existing.workAllocations
      ? clampWorkAllocations(existing.workAllocations, population)
      : defaults.workAllocations,
    gatheringPriority: existing.gatheringPriority ?? defaults.gatheringPriority,
    constructionPriority: existing.constructionPriority ?? defaults.constructionPriority,
    explorationDirection: existing.explorationDirection ?? defaults.explorationDirection,
    targetIslandId: existing.targetIslandId ?? defaults.targetIslandId,
    foodPolicy: existing.foodPolicy ?? defaults.foodPolicy,
    dailyReserveGrainBonus:
      typeof existing.dailyReserveGrainBonus === 'number'
        ? existing.dailyReserveGrainBonus
        : 0,
    completedDecisionIdsToday: Array.isArray(existing.completedDecisionIdsToday)
      ? existing.completedDecisionIdsToday
      : [],
    completedTaskKeys: Array.isArray(existing.completedTaskKeys)
      ? existing.completedTaskKeys
      : [],
    journal: Array.isArray(existing.journal) ? existing.journal : [],
  };
}

function migrateArchitectAppearance(
  parsed: Partial<WorldState>,
  seedPhrase: string,
  tiles: IslandTile[],
  buildings: PlacedBuilding[]
): ArchitectAppearance {
  const existing = parsed.architect;
  const metallicDetail = existing?.metallicDetail === 'silver' ? 'silver' : 'gold';
  const validHeadgear = ARCHITECT_HEADGEAR_CATALOG.some(
    (item) => item.id === existing?.headgearId
  )
    ? (existing?.headgearId as ArchitectHeadgearId)
    : DEFAULT_ARCHITECT_APPEARANCE.headgearId;

  const anchor = resolveArchitectHomeAnchor({
    seedPhrase,
    tiles,
    buildings,
    preferredHomeBuildingId: existing?.homeBuildingId,
  });

  return {
    metallicDetail,
    headgearId: validHeadgear,
    homeBuildingId: anchor.homeBuildingId,
    homeAnchorXZ: anchor.homeAnchorXZ,
  };
}

function migrateLandExpansion(
  parsed: Partial<WorldState>,
  currentDay: number,
  tiles: IslandTile[],
  seedPhrase: string,
  biomeId: BiomeId
): { landExpansion: LandExpansionState; tiles: IslandTile[] } {
  const defaults = createInitialLandExpansionState();
  const existing = parsed.landExpansion;
  const hasExpansionTiles = tiles.some((t) => t.isExpansion || t.col >= 5);

  if (existing?.expanded || hasExpansionTiles) {
    let nextTiles = tiles;
    if (!hasExpansionTiles) {
      const existingIds = new Set(tiles.map((t) => t.id));
      const added = generateExpansionTiles(seedPhrase, biomeId).filter(
        (t) => !existingIds.has(t.id)
      );
      nextTiles = [...tiles, ...added];
    }
    return {
      tiles: nextTiles,
      landExpansion: {
        unlockedOnDay: existing?.unlockedOnDay ?? (currentDay >= 4 ? 4 : currentDay),
        expanded: true,
        expandedOnDay: existing?.expandedOnDay ?? currentDay,
        areaIncreasePercent: 15,
        addedTileIds: nextTiles
          .filter((t) => t.isExpansion || t.col >= 5)
          .map((t) => t.id),
        discoveryNotified: Boolean(existing?.discoveryNotified ?? true),
      },
    };
  }

  return {
    tiles,
    landExpansion: {
      ...defaults,
      unlockedOnDay:
        existing?.unlockedOnDay ?? (currentDay >= 4 ? 4 : null),
      discoveryNotified: Boolean(existing?.discoveryNotified),
    },
  };
}

export function loadStoredWorld(): WorldState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WorldState;
    if (!parsed || typeof parsed.id !== 'string' || !Array.isArray(parsed.tiles)) {
      return null;
    }

    const biomeId = normalizeBiomeId(String(parsed.biomeId));
    const seedPhrase = parsed.seedPhrase || 'clover-tide-01';
    let tiles = parsed.tiles;

    // Preserve 5x5 base tiles and any Land Expansion tiles; only reset legacy 7x5 grids (35 tiles without expansion)
    const isLegacy7x5 = tiles.length === 35 && !parsed.landExpansion?.expanded;
    if (tiles.length < 25 || isLegacy7x5) {
      tiles = generateIslandTiles(seedPhrase, biomeId);
    }

    const buildings = Array.isArray(parsed.buildings) ? parsed.buildings : [];
    const logs = Array.isArray(parsed.actionLog) ? parsed.actionLog : [];
    const currentDay = typeof parsed.day === 'number' ? parsed.day : 1;
    const population = typeof parsed.population === 'number' ? parsed.population : 7;

    const expansionMigration = migrateLandExpansion(
      parsed,
      currentDay,
      tiles,
      seedPhrase,
      biomeId
    );
    tiles = expansionMigration.tiles;

    const completedActionsToday = Array.isArray(parsed.completedActionsToday)
      ? parsed.completedActionsToday
      : logs
          .filter((entry) => entry.day === currentDay)
          .map((entry) => entry.actionId);

    const environmentEffects = migrateEnvironmentEffects(parsed);
    const baseResources = {
      timber: typeof parsed.resources?.timber === 'number' ? parsed.resources.timber : 12,
      stone: typeof parsed.resources?.stone === 'number' ? parsed.resources.stone : 8,
      grain: typeof parsed.resources?.grain === 'number' ? parsed.resources.grain : 10,
      harmony: typeof parsed.resources?.harmony === 'number' ? parsed.resources.harmony : 8,
      gold: typeof parsed.resources?.gold === 'number' ? parsed.resources.gold : 0,
    };
    const migratedGold =
      parsed.goldState && Array.isArray(parsed.goldState.deposits)
        ? {
            deposits: parsed.goldState.deposits,
            collectedToday:
              typeof parsed.goldState.collectedToday === 'number'
                ? parsed.goldState.collectedToday
                : 0,
            totalCollected:
              typeof parsed.goldState.totalCollected === 'number'
                ? parsed.goldState.totalCollected
                : 0,
            discoveredAreas: Array.isArray(parsed.goldState.discoveredAreas)
              ? parsed.goldState.discoveredAreas
              : [],
            tradeRoutesPrepared:
              typeof parsed.goldState.tradeRoutesPrepared === 'number'
                ? parsed.goldState.tradeRoutesPrepared
                : 0,
          }
        : createInitialGoldState(seedPhrase, biomeId, tiles);

    return {
      ...parsed,
      population,
      resources: baseResources,
      islandName:
        typeof parsed.islandName === 'string' && parsed.islandName.trim()
          ? parsed.islandName
          : parsed.name || 'Fernhollow',
      biomeId,
      worldMode: normalizeWorldMode(parsed.worldMode),
      emblemId: normalizeEmblemId(parsed.emblemId),
      tiles,
      buildings,
      neighbors:
        Array.isArray(parsed.neighbors) && parsed.neighbors.length > 0
          ? parsed.neighbors
          : SEED_NEIGHBORS,
      clothingColorId: normalizeClothingColor(parsed.clothingColorId),
      architect: migrateArchitectAppearance(parsed, seedPhrase, tiles, buildings),
      completedActionsToday,
      unlockedResearchIds: Array.isArray(parsed.unlockedResearchIds)
        ? parsed.unlockedResearchIds
        : [],
      environmentEffects,
      landExpansion: expansionMigration.landExpansion,
      goldState: migratedGold,
      progression: migrateProgression(
        parsed,
        currentDay,
        environmentEffects.exploredNeighborIds
      ),
      leadership: migrateLeadershipState(parsed, population),
    };
  } catch {
    return null;
  }
}

export function saveStoredWorld(world: WorldState | null): void {
  try {
    if (!world) {
      window.localStorage.removeItem(STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(world));
  } catch {
    // Ignore storage quota or private-mode failures
  }
}

export function clearStoredWorld(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

export function loadAudioPreferences(): AudioPreferences {
  try {
    const raw = window.localStorage.getItem(AUDIO_PREFS_KEY);
    if (!raw) return DEFAULT_AUDIO_PREFS;
    const parsed = JSON.parse(raw) as Partial<AudioPreferences>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      volume:
        typeof parsed.volume === 'number'
          ? Math.max(0, Math.min(1, parsed.volume))
          : DEFAULT_AUDIO_PREFS.volume,
    };
  } catch {
    return DEFAULT_AUDIO_PREFS;
  }
}

export function saveAudioPreferences(prefs: AudioPreferences): void {
  try {
    window.localStorage.setItem(AUDIO_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage failures
  }
}
