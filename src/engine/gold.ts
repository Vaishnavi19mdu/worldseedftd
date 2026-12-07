import type {
  BiomeId,
  GoldDepositNode,
  GoldEconomyState,
  IslandTile,
  PlacedBuilding,
  WorldState,
} from '../types';
import { hashSeed } from '../utilities';
import { applyResourceDelta } from './actions';
import { awardCustomXp } from './progression';
import { getIslandCoastRadius, tileGridToWorldXZ } from './worldGenerator';

export const MAX_DAILY_GOLD_MINING = 2;

export const GOLD_BUILDING_UPGRADE_COST = {
  stone: 2,
  gold: 1,
} as const;

export interface CivilizationWealthSummary {
  score: number;
  tier: 'Modest' | 'Steady' | 'Prosperous' | 'Gilded';
  goldReserves: number;
  gildedStructures: number;
  upgradedStructures: number;
  tradeReadinessLabel: string;
}

function buildDepositNodeFromTile(
  tile: IslandTile,
  seedPhrase: string,
  index: number
): GoldDepositNode {
  const baseXZ = tileGridToWorldXZ(tile.col, tile.row);
  const seed = hashSeed(`${seedPhrase}:deposit:${tile.id}:${index}`);
  const angle = ((seed % 360) * Math.PI) / 180;
  const jitterR = 0.28 + ((seed >> 4) % 10) * 0.025;
  let x = Number((baseXZ.x + Math.cos(angle) * jitterR).toFixed(3));
  let z = Number((baseXZ.z + Math.sin(angle) * jitterR).toFixed(3));

  const coastLimit = getIslandCoastRadius(Math.atan2(z, x), seedPhrase, tile.isExpansion ? 1 : 0) * 0.78;
  const dist = Math.hypot(x, z);
  if (dist > coastLimit && dist > 0.001) {
    const scale = coastLimit / dist;
    x = Number((x * scale).toFixed(3));
    z = Number((z * scale).toFixed(3));
  }

  return {
    id: `gold-vein-${tile.id}`,
    tileId: tile.id,
    x,
    z,
    remainingYield: 2,
    maxYield: 2,
    discovered: false,
    lastHarvestedDay: null,
  };
}

export function createInitialGoldState(
  seedPhrase: string,
  _biomeId: BiomeId,
  tiles: IslandTile[]
): GoldEconomyState {
  // Prefer high ridge terrain first, then unbuilt forest/meadow away from the central hearth
  const candidates = tiles
    .filter((t) => !(t.col === 2 && t.row === 2) && t.terrain !== 'water')
    .sort((a, b) => {
      const score = (tile: IslandTile) => {
        let s = 0;
        if (tile.terrain === 'ridge') s += 40;
        else if (tile.terrain === 'forest') s += 22;
        else if (tile.terrain === 'meadow') s += 14;
        else s += 4;
        s += tile.elevation * 5;
        // Prefer deterministic spread per seed
        s += (hashSeed(`${seedPhrase}:pick:${tile.id}`) % 9);
        return s;
      };
      return score(b) - score(a);
    });

  const chosen: IslandTile[] = [];
  for (const tile of candidates) {
    if (chosen.length >= 2) break;
    const farEnough = chosen.every(
      (prev) => Math.hypot(prev.col - tile.col, prev.row - tile.row) >= 1.8
    );
    if (farEnough || chosen.length === 0) {
      chosen.push(tile);
    }
  }

  const deposits = chosen.map((tile, idx) => buildDepositNodeFromTile(tile, seedPhrase, idx));

  return {
    deposits,
    collectedToday: 0,
    totalCollected: 0,
    discoveredAreas: [],
    tradeRoutesPrepared: 0,
  };
}

export function appendExpansionGoldDeposit(
  currentGold: GoldEconomyState | undefined,
  seedPhrase: string,
  biomeId: BiomeId,
  allTiles: IslandTile[],
  addedTiles: IslandTile[]
): GoldEconomyState {
  const base = currentGold ?? createInitialGoldState(seedPhrase, biomeId, allTiles);
  const existingIds = new Set(base.deposits.map((d) => d.tileId));
  const candidate =
    addedTiles.find((t) => t.terrain === 'ridge' && !existingIds.has(t.id)) ??
    addedTiles.find((t) => t.terrain !== 'shore' && !existingIds.has(t.id)) ??
    addedTiles.find((t) => !existingIds.has(t.id));

  if (!candidate) return base;

  return {
    ...base,
    deposits: [
      ...base.deposits,
      buildDepositNodeFromTile(candidate, seedPhrase, base.deposits.length),
    ],
  };
}

export function evaluateExplorationGoldDiscovery(
  world: WorldState,
  targetAreaKey: string,
  firstTimeGuaranteed = false
): { found: boolean; amount: number; nextDiscoveredAreas: string[] } {
  const discovered = world.goldState?.discoveredAreas ?? [];
  if (discovered.includes(targetAreaKey)) {
    return { found: false, amount: 0, nextDiscoveredAreas: discovered };
  }

  const seedNum = hashSeed(`${world.seedPhrase}:explore-gold:${targetAreaKey}`);
  const found = firstTimeGuaranteed || seedNum % 100 < 52;
  if (!found) {
    return { found: false, amount: 0, nextDiscoveredAreas: discovered };
  }

  return {
    found: true,
    amount: 1,
    nextDiscoveredAreas: [...discovered, targetAreaKey],
  };
}

export function replenishGoldDepositsOnNewDay(
  goldState: GoldEconomyState | undefined,
  seedPhrase: string,
  biomeId: BiomeId,
  tiles: IslandTile[],
  nextDay: number
): GoldEconomyState {
  const base = goldState ?? createInitialGoldState(seedPhrase, biomeId, tiles);
  const nextDeposits = base.deposits.map((dep) => {
    const canRecover =
      dep.remainingYield < dep.maxYield &&
      (dep.lastHarvestedDay === null || nextDay - dep.lastHarvestedDay >= 1);
    return canRecover
      ? { ...dep, remainingYield: Math.min(dep.maxYield, dep.remainingYield + 1) }
      : dep;
  });

  return {
    ...base,
    deposits: nextDeposits,
    collectedToday: 0,
  };
}

export function executeCollectGoldDeposit(
  world: WorldState,
  depositId: string
): WorldState | null {
  const goldState =
    world.goldState ?? createInitialGoldState(world.seedPhrase, world.biomeId, world.tiles);

  if (goldState.collectedToday >= MAX_DAILY_GOLD_MINING) {
    return null;
  }

  const target = goldState.deposits.find((d) => d.id === depositId);
  if (!target || target.remainingYield <= 0) {
    return null;
  }

  const nextDeposits = goldState.deposits.map((d) =>
    d.id === depositId
      ? {
          ...d,
          remainingYield: Math.max(0, d.remainingYield - 1),
          discovered: true,
          lastHarvestedDay: world.day,
        }
      : d
  );

  const nextResources = applyResourceDelta(world.resources, { gold: 1 });
  const isFirstEver = goldState.totalCollected === 0;
  const nextProgression = isFirstEver
    ? awardCustomXp(world, {
        rewardId: 'milestone:first_gold_vein',
        kind: 'discovery',
        title: 'Natural Gold Discovered',
        description: 'Villagers located and gathered a rare golden mineral vein.',
        xp: 35,
      })
    : world.progression;

  const nowIso = new Date().toISOString();

  return {
    ...world,
    resources: nextResources,
    goldState: {
      ...goldState,
      deposits: nextDeposits,
      collectedToday: goldState.collectedToday + 1,
      totalCollected: goldState.totalCollected + 1,
    },
    progression: nextProgression,
    actionLog: [
      {
        id: `log-${world.day}-gold-mine-${Date.now()}`,
        actionId: 'gold_deposit_gather',
        label: 'Gold Vein Harvested',
        day: world.day,
        summary: 'Villagers extracted a natural gold nugget from island rock and carried it to the hearth.',
        resourceDelta: { gold: 1 },
      },
      ...world.actionLog,
    ].slice(0, 32),
    updatedAtIso: nowIso,
  };
}

export function canUpgradeBuildingWithGold(
  world: WorldState,
  placed: PlacedBuilding | undefined
): { allowed: boolean; reason?: string } {
  if (!placed) return { allowed: false, reason: 'No building selected' };
  if (placed.upgraded) return { allowed: false, reason: 'Already gilded & fortified' };
  if ((world.resources.gold ?? 0) < GOLD_BUILDING_UPGRADE_COST.gold) {
    return { allowed: false, reason: `Needs ${GOLD_BUILDING_UPGRADE_COST.gold} Gold` };
  }
  if (world.resources.stone < GOLD_BUILDING_UPGRADE_COST.stone) {
    return { allowed: false, reason: `Needs ${GOLD_BUILDING_UPGRADE_COST.stone} Stone` };
  }
  return { allowed: true };
}

export function executeBuildingGoldUpgrade(
  world: WorldState,
  instanceId: string
): WorldState | null {
  const placed = world.buildings.find((b) => b.instanceId === instanceId);
  const check = canUpgradeBuildingWithGold(world, placed);
  if (!check.allowed || !placed) return null;

  const nextResources = applyResourceDelta(world.resources, {
    stone: -GOLD_BUILDING_UPGRADE_COST.stone,
    gold: -GOLD_BUILDING_UPGRADE_COST.gold,
  });

  const nextBuildings = world.buildings.map((b) =>
    b.instanceId === instanceId
      ? { ...b, upgraded: true, upgradedOnDay: world.day }
      : b
  );

  const nextProgression = awardCustomXp(world, {
    rewardId: `upgrade:gold:${instanceId}`,
    kind: 'building',
    title: 'Gilded Structure Upgrade',
    description: 'Reinforced an island landmark with carved stone and gilded trim.',
    xp: 30,
  });

  return {
    ...world,
    resources: nextResources,
    buildings: nextBuildings,
    progression: nextProgression,
    actionLog: [
      {
        id: `log-${world.day}-upgrade-${instanceId}-${Date.now()}`,
        actionId: 'gold_building_upgrade',
        label: 'Gilded Structure Upgrade',
        day: world.day,
        summary: 'Fortified and gilded an existing settlement building (+1 daily Harmony yield).',
        resourceDelta: {
          stone: -GOLD_BUILDING_UPGRADE_COST.stone,
          gold: -GOLD_BUILDING_UPGRADE_COST.gold,
        },
      },
      ...world.actionLog,
    ].slice(0, 32),
    updatedAtIso: new Date().toISOString(),
  };
}

export function calculateCivilizationWealth(world: WorldState): CivilizationWealthSummary {
  const goldReserves = world.resources.gold ?? 0;
  const gildedStructures = world.buildings.filter(
    (b) => b.blueprintId === 'gilded_observatory' || b.blueprintId === 'artisan_assay'
  ).length;
  const upgradedStructures = world.buildings.filter((b) => Boolean(b.upgraded)).length;
  const exploredCount = world.environmentEffects.exploredNeighborIds.length;

  const score =
    goldReserves * 15 +
    gildedStructures * 25 +
    upgradedStructures * 18 +
    Math.floor(world.resources.harmony * 1.5) +
    exploredCount * 5;

  let tier: CivilizationWealthSummary['tier'] = 'Modest';
  if (score >= 120) tier = 'Gilded';
  else if (score >= 70) tier = 'Prosperous';
  else if (score >= 35) tier = 'Steady';

  const hasHarbor = world.buildings.some((b) => b.blueprintId === 'reed_boathouse');
  const tradeReadinessLabel =
    hasHarbor && goldReserves >= 1
      ? 'Harbor Trade Charter Ready (Preview)'
      : hasHarbor
        ? 'Harbor Built · Gather Gold for Trade'
        : 'Build Reed Boathouse to Prepare Trade';

  return {
    score,
    tier,
    goldReserves,
    gildedStructures,
    upgradedStructures,
    tradeReadinessLabel,
  };
}
