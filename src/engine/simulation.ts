import { BUILDING_CATALOG, getWorldModeSpec } from '../data';
import type {
  BuildingBlueprint,
  DayCompletionSummary,
  PlacedBuilding,
  ResourcePool,
  SettlementEra,
  WorldState,
} from '../types';
import { applyResourceDelta } from './actions';
import { getEffectiveDailyYield, isBlueprintUnlocked } from './farming';
import { replenishGoldDepositsOnNewDay } from './gold';
import { awardBuildingXp, awardDayCompletionXp } from './progression';
import { buildDailyReport } from './reportGenerator';
import { resolveArchitectHomeAnchor } from './worldGenerator';

export function canAffordCost(resources: ResourcePool, cost: Partial<ResourcePool>): boolean {
  return (
    resources.timber >= (cost.timber ?? 0) &&
    resources.stone >= (cost.stone ?? 0) &&
    resources.grain >= (cost.grain ?? 0) &&
    resources.harmony >= (cost.harmony ?? 0) &&
    (resources.gold ?? 0) >= (cost.gold ?? 0)
  );
}

export function getEffectiveBuildingCost(
  world: WorldState,
  blueprint: BuildingBlueprint
): Partial<ResourcePool> {
  const mode = getWorldModeSpec(world.worldMode);
  if (mode.buildingCostDelta === 0) {
    return blueprint.cost;
  }
  const adjusted: Partial<ResourcePool> = { ...blueprint.cost };
  if (typeof adjusted.timber === 'number' && adjusted.timber > 0) {
    adjusted.timber = Math.max(1, adjusted.timber + mode.buildingCostDelta);
  }
  if (typeof adjusted.stone === 'number' && adjusted.stone > 0) {
    adjusted.stone = Math.max(1, adjusted.stone + mode.buildingCostDelta);
  }
  return adjusted;
}

export function deriveSettlementEra(buildingCount: number, day: number): SettlementEra {
  if (buildingCount >= 6 || day >= 12) return 'Harbor';
  if (buildingCount >= 4 || day >= 7) return 'Commons';
  if (buildingCount >= 2 || day >= 3) return 'Hamlet';
  return 'Sprout';
}

export function executeBuildingPlacement(
  world: WorldState,
  blueprint: BuildingBlueprint,
  tileId: string
): WorldState {
  if (!isBlueprintUnlocked(world, blueprint)) {
    return world;
  }
  const targetTile = world.tiles.find((tile) => tile.id === tileId);
  if (!targetTile || targetTile.buildingId !== null) {
    return world;
  }
  if (!blueprint.allowedTerrain.includes(targetTile.terrain)) {
    return world;
  }
  if (world.energy < blueprint.apCost) {
    return world;
  }

  const effectiveCost = getEffectiveBuildingCost(world, blueprint);
  if (!canAffordCost(world.resources, effectiveCost)) {
    return world;
  }

  const nextResources = applyResourceDelta(world.resources, {
    timber: -(effectiveCost.timber ?? 0),
    stone: -(effectiveCost.stone ?? 0),
    grain: -(effectiveCost.grain ?? 0),
    harmony: -(effectiveCost.harmony ?? 0),
    gold: -(effectiveCost.gold ?? 0),
  });

  const newBuilding: PlacedBuilding = {
    instanceId: `bld-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    blueprintId: blueprint.id,
    tileId,
    builtOnDay: world.day,
  };

  const nextBuildings = [...world.buildings, newBuilding];
  const nextTiles = world.tiles.map((tile) =>
    tile.id === tileId ? { ...tile, buildingId: blueprint.id } : tile
  );
  const nextEra = deriveSettlementEra(nextBuildings.length, world.day);
  const nextProgression = awardBuildingXp(world, blueprint, world.era, nextEra);
  const nextAnchor = resolveArchitectHomeAnchor({
    seedPhrase: world.seedPhrase,
    tiles: nextTiles,
    buildings: nextBuildings,
    preferredHomeBuildingId: world.architect?.homeBuildingId,
  });

  return {
    ...world,
    energy: Math.max(0, world.energy - blueprint.apCost),
    resources: nextResources,
    tiles: nextTiles,
    buildings: nextBuildings,
    population: world.population + 1,
    era: nextEra,
    architect: {
      ...world.architect,
      homeBuildingId: nextAnchor.homeBuildingId,
      homeAnchorXZ: nextAnchor.homeAnchorXZ,
    },
    progression: nextProgression,
    actionLog: [
      {
        id: `log-${world.day}-build-${blueprint.id}-${Date.now()}`,
        actionId: `build_${blueprint.id}`,
        label: `Built ${blueprint.name}`,
        day: world.day,
        summary: `Constructed ${blueprint.name} on ${targetTile.terrain} plot (${targetTile.col + 1}, ${targetTile.row + 1}).`,
        apSpent: blueprint.apCost,
      },
      ...world.actionLog,
    ].slice(0, 32),
    updatedAtIso: new Date().toISOString(),
  };
}

export function completeWorldDay(world: WorldState): {
  nextWorld: WorldState;
  summary: DayCompletionSummary;
} {
  const nextDay = world.day + 1;
  const modeSpec = getWorldModeSpec(world.worldMode);
  const reserveGrainBonus = world.leadership?.dailyReserveGrainBonus ?? 0;
  const baseDailyGrain = Math.max(1, 2 + modeSpec.dailyGrainDelta + reserveGrainBonus);
  const yieldDelta: ResourcePool = {
    timber: 0,
    stone: 0,
    grain: baseDailyGrain,
    harmony: 0,
    gold: 0,
  };

  for (const placed of world.buildings) {
    const blueprint = BUILDING_CATALOG.find((item) => item.id === placed.blueprintId);
    if (!blueprint) continue;
    const effective = getEffectiveDailyYield(world, blueprint);
    yieldDelta.timber += effective.timber ?? 0;
    yieldDelta.stone += effective.stone ?? 0;
    yieldDelta.grain += effective.grain ?? 0;
    yieldDelta.harmony += (effective.harmony ?? 0) + (placed.upgraded ? 1 : 0);
    yieldDelta.gold += effective.gold ?? 0;
  }

  const actionsTakenYesterday = world.actionLog.filter((entry) => entry.day === world.day).length;
  const nextResources = applyResourceDelta(world.resources, yieldDelta);
  const nextEra = deriveSettlementEra(world.buildings.length, nextDay);
  const report = buildDailyReport({
    day: nextDay,
    worldName: world.name,
    buildingCount: world.buildings.length,
    actionsTakenYesterday,
    netDelta: yieldDelta,
  });

  const { nextProgression, summary } = awardDayCompletionXp(world, nextDay, nextEra);
  const currentExpansion = world.landExpansion ?? {
    unlockedOnDay: null,
    expanded: false,
    expandedOnDay: null,
    areaIncreasePercent: 15,
    addedTileIds: [],
    discoveryNotified: false,
  };
  const unlockedNow = nextDay >= 4;

  const nextWorld: WorldState = {
    ...world,
    day: nextDay,
    energy: world.maxEnergy,
    completedActionsToday: [],
    resources: nextResources,
    era: nextEra,
    progression: nextProgression,
    landExpansion: {
      ...currentExpansion,
      unlockedOnDay:
        currentExpansion.unlockedOnDay ?? (unlockedNow ? nextDay : null),
    },
    goldState: replenishGoldDepositsOnNewDay(
      world.goldState,
      world.seedPhrase,
      world.biomeId,
      world.tiles,
      nextDay
    ),
    leadership: world.leadership
      ? {
          ...world.leadership,
          dailyReserveGrainBonus: 0,
          completedDecisionIdsToday: [],
        }
      : world.leadership,
    environmentEffects: {
      ...world.environmentEffects,
      newlyDiscoveredIslandId: null,
    },
    reports: [report, ...world.reports].slice(0, 14),
    updatedAtIso: new Date().toISOString(),
  };

  return { nextWorld, summary };
}

export function advanceWorldDay(world: WorldState): WorldState {
  return completeWorldDay(world).nextWorld;
}

