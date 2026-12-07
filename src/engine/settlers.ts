import type { SettlerActivityPlan, SettlerRole, WorldState } from '../types';
import { ENVIRONMENT_ANCHORS } from './environment';
import { MAX_DAILY_GOLD_MINING } from './gold';
import { tileGridToWorldXZ } from './worldGenerator';

export function buildSettlerPlans(world: WorldState): SettlerActivityPlan[] {
  const farmTiles = world.tiles.filter(
    (t) => t.buildingId === 'small_farm' || t.buildingId === 'terraced_farm'
  );
  const quarryTiles = world.tiles.filter((t) => t.buildingId === 'quarry_cairn');
  const hearthTile =
    world.tiles.find((t) => t.buildingId === 'timber_hearth') ??
    world.tiles.find((t) => t.col === 2 && t.row === 2);

  const hearthXZ = hearthTile
    ? tileGridToWorldXZ(hearthTile.col, hearthTile.row)
    : { x: 0, z: 0 };

  const visibleCount = Math.min(8, Math.max(4, Math.floor(world.population / 2) + 2));

  // Build role queue derived from The Architect's work assignments so 3D villagers visibly adapt
  const alloc = world.leadership?.workAllocations ?? {
    farming: 2,
    gathering: 2,
    construction: 1,
    exploration: 1,
    community: 1,
  };

  const roleTargets: Array<{ role: SettlerRole; count: number }> = [
    { role: 'farmer', count: alloc.farming },
    { role: 'forager', count: alloc.gathering },
    { role: 'builder', count: alloc.construction },
    { role: 'explorer', count: alloc.exploration },
    { role: 'steward', count: alloc.community },
  ];

  // Round-robin distribution across active work categories up to visibleCount
  const assignedRoles: SettlerRole[] = [];
  const remaining = roleTargets.map((item) => ({ ...item }));
  while (assignedRoles.length < visibleCount) {
    let pushedAny = false;
    for (const bucket of remaining) {
      if (bucket.count > 0 && assignedRoles.length < visibleCount) {
        assignedRoles.push(bucket.role);
        bucket.count -= 1;
        pushedAny = true;
      }
    }
    if (!pushedAny) break;
  }

  while (assignedRoles.length < visibleCount) {
    assignedRoles.push('steward');
  }

  const quarryXZ =
    quarryTiles.length > 0
      ? tileGridToWorldXZ(quarryTiles[0].col, quarryTiles[0].row)
      : ENVIRONMENT_ANCHORS.headland;

  const canMineToday =
    (world.goldState?.collectedToday ?? 0) < MAX_DAILY_GOLD_MINING;
  const activeGoldDeposit = canMineToday
    ? world.goldState?.deposits.find((d) => d.remainingYield > 0)
    : undefined;
  let goldMinerAssigned = false;

  return assignedRoles.map((role, index) => {
    const angle = (index / Math.max(1, assignedRoles.length)) * Math.PI * 2;
    const homeX = hearthXZ.x + Math.cos(angle) * 0.58;
    const homeZ = hearthXZ.z + Math.sin(angle) * 0.58;
    const phase = Number((index * 0.85 + 0.4).toFixed(2));

    if (role === 'farmer') {
      const targetFarm = farmTiles[index % Math.max(1, farmTiles.length)];
      const farmXZ = targetFarm
        ? tileGridToWorldXZ(targetFarm.col, targetFarm.row)
        : { x: -1.45, z: 1.25 };
      return {
        id: `settler-${index + 1}`,
        role: 'farmer',
        homeX,
        homeZ,
        workX: farmXZ.x + (index % 2 === 0 ? 0.15 : -0.15),
        workZ: farmXZ.z,
        radius: 0.72,
        speed: 0.27,
        phase,
      };
    }

    if (role === 'forager') {
      const assignGold = !goldMinerAssigned && Boolean(activeGoldDeposit);
      if (assignGold) goldMinerAssigned = true;
      const useHeadland =
        world.leadership?.gatheringPriority === 'stone' || index % 2 === 1;
      const target = useHeadland ? ENVIRONMENT_ANCHORS.headland : ENVIRONMENT_ANCHORS.forest;
      return {
        id: `settler-${index + 1}`,
        role: 'forager',
        homeX,
        homeZ,
        workX: target.x + (index % 2 === 0 ? -0.2 : 0.25),
        workZ: target.z,
        radius: 0.84,
        speed: 0.31,
        phase,
        ...(assignGold && activeGoldDeposit
          ? {
              goldDepositId: activeGoldDeposit.id,
              goldTargetX: activeGoldDeposit.x,
              goldTargetZ: activeGoldDeposit.z,
            }
          : {}),
      };
    }

    if (role === 'builder') {
      return {
        id: `settler-${index + 1}`,
        role: 'builder',
        homeX,
        homeZ,
        workX: quarryXZ.x + (index % 2 === 0 ? 0.2 : -0.25),
        workZ: quarryXZ.z - 0.15,
        radius: 0.76,
        speed: 0.29,
        phase,
      };
    }

    if (role === 'explorer') {
      const assignGold = !goldMinerAssigned && Boolean(activeGoldDeposit);
      if (assignGold) goldMinerAssigned = true;
      return {
        id: `settler-${index + 1}`,
        role: 'explorer',
        homeX,
        homeZ,
        workX: ENVIRONMENT_ANCHORS.cove.x,
        workZ: ENVIRONMENT_ANCHORS.cove.z,
        radius: 0.72,
        speed: 0.28,
        phase,
        ...(assignGold && activeGoldDeposit
          ? {
              goldDepositId: activeGoldDeposit.id,
              goldTargetX: activeGoldDeposit.x,
              goldTargetZ: activeGoldDeposit.z,
            }
          : {}),
      };
    }

    return {
      id: `settler-${index + 1}`,
      role: 'steward',
      homeX,
      homeZ,
      workX: ENVIRONMENT_ANCHORS.commons.x + Math.cos(angle) * 0.45,
      workZ: ENVIRONMENT_ANCHORS.commons.z + Math.sin(angle) * 0.45,
      radius: 0.88,
      speed: 0.25,
      phase,
    };
  });
}
