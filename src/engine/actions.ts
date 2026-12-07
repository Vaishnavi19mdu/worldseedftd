import { getWorldModeSpec, SEED_NEIGHBORS } from '../data';
import type { IslandActionDefinition, ResourcePool, WorldState } from '../types';
import { evaluateExplorationGoldDiscovery } from './gold';
import { awardActionXp, awardDiscoveryXp } from './progression';

export function applyResourceDelta(
  resources: ResourcePool,
  delta: Partial<ResourcePool>
): ResourcePool {
  return {
    timber: Math.max(0, resources.timber + (delta.timber ?? 0)),
    stone: Math.max(0, resources.stone + (delta.stone ?? 0)),
    grain: Math.max(0, resources.grain + (delta.grain ?? 0)),
    harmony: Math.max(0, resources.harmony + (delta.harmony ?? 0)),
    gold: Math.max(0, (resources.gold ?? 0) + (delta.gold ?? 0)),
  };
}

export function getEffectiveActionDelta(
  world: WorldState,
  action: IslandActionDefinition
): Partial<ResourcePool> {
  const mode = getWorldModeSpec(world.worldMode);
  const nextDelta: Partial<ResourcePool> = { ...action.resourceDelta };

  if (mode.actionGrainHarmonyBonus > 0) {
    if (action.category === 'steward' || action.category === 'voyage') {
      nextDelta.harmony = (nextDelta.harmony ?? 0) + mode.actionGrainHarmonyBonus;
    } else {
      nextDelta.grain = (nextDelta.grain ?? 0) + mode.actionGrainHarmonyBonus;
    }
  }

  // Apply Architect Gathering & Exploration Priority Directives
  const gatheringPriority = world.leadership?.gatheringPriority;
  if (action.id === 'forage_grove') {
    if (gatheringPriority === 'timber') {
      nextDelta.timber = (nextDelta.timber ?? 0) + 1;
    } else if (gatheringPriority === 'grain') {
      nextDelta.grain = (nextDelta.grain ?? 0) + 1;
    }
  } else if (action.id === 'gather_shorestone' && gatheringPriority === 'stone') {
    nextDelta.stone = (nextDelta.stone ?? 0) + 1;
  } else if (action.id === 'chart_strait') {
    const dir = world.leadership?.explorationDirection;
    if (dir === 'discovery') {
      nextDelta.timber = (nextDelta.timber ?? 0) + 1;
    } else if (dir === 'route_prep') {
      nextDelta.harmony = (nextDelta.harmony ?? 0) + 1;
    } else if (dir === 'resource_scouting') {
      nextDelta.grain = (nextDelta.grain ?? 0) + 1;
    }
  }

  return nextDelta;
}

export function canExecuteAction(
  world: WorldState,
  action: IslandActionDefinition
): { allowed: boolean; reason?: string } {
  if (action.oncePerDay && world.completedActionsToday.includes(action.id)) {
    return { allowed: false, reason: 'Completed today · Refreshes tomorrow' };
  }
  if (world.energy < action.energyCost) {
    return { allowed: false, reason: `Requires ${action.energyCost} AP` };
  }
  return { allowed: true };
}

export function executeIslandAction(
  world: WorldState,
  action: IslandActionDefinition
): WorldState {
  const check = canExecuteAction(world, action);
  if (!check.allowed) {
    return world;
  }

  const nowIso = new Date().toISOString();
  const effectiveDelta = getEffectiveActionDelta(world, action);
  const env = world.environmentEffects;

  let nextEnv = { ...env };
  let nextGoldState = world.goldState;
  let extraLogSummary = action.summary;
  let nextProgression = awardActionXp(world, action);

  if (action.id === 'forage_grove') {
    nextEnv = { ...nextEnv, forageCount: env.forageCount + 1 };
  } else if (action.id === 'gather_shorestone') {
    nextEnv = { ...nextEnv, quarryCount: env.quarryCount + 1 };
  } else if (action.id === 'tending_circle') {
    nextEnv = { ...nextEnv, commonsCount: env.commonsCount + 1 };
  } else if (action.id === 'chart_strait') {
    const neighborPool = world.neighbors.length > 0 ? world.neighbors : SEED_NEIGHBORS;
    const preferredId = world.leadership?.targetIslandId;
    const preferredUncharted = preferredId
      ? neighborPool.find(
          (n) => n.id === preferredId && !env.exploredNeighborIds.includes(n.id)
        )
      : undefined;
    const uncharted =
      preferredUncharted ??
      neighborPool.find((n) => !env.exploredNeighborIds.includes(n.id));
    const nextExplored = uncharted
      ? [...env.exploredNeighborIds, uncharted.id]
      : env.exploredNeighborIds;
    nextEnv = {
      ...nextEnv,
      voyageCount: env.voyageCount + 1,
      exploredNeighborIds: nextExplored,
      newlyDiscoveredIslandId: uncharted ? uncharted.id : env.newlyDiscoveredIslandId ?? null,
    };
    if (uncharted) {
      const isFirstExtraDiscovery = env.exploredNeighborIds.length <= 2;
      const goldFind = evaluateExplorationGoldDiscovery(
        world,
        uncharted.id,
        isFirstExtraDiscovery
      );
      if (goldFind.found) {
        effectiveDelta.gold = (effectiveDelta.gold ?? 0) + goldFind.amount;
        if (nextGoldState) {
          nextGoldState = {
            ...nextGoldState,
            discoveredAreas: goldFind.nextDiscoveredAreas,
            totalCollected: nextGoldState.totalCollected + goldFind.amount,
          };
        }
        extraLogSummary = `${action.summary} Charted ${uncharted.name} and uncovered gold-bearing coastal rock (+${goldFind.amount} Gold).`;
      } else {
        extraLogSummary = `${action.summary} Charted coastal sightings near ${uncharted.name}.`;
      }
      nextProgression = awardDiscoveryXp(
        nextProgression,
        uncharted.id,
        uncharted.name,
        world.day
      );
    }
  }

  const nextResources = applyResourceDelta(world.resources, effectiveDelta);

  return {
    ...world,
    energy: world.energy - action.energyCost,
    resources: nextResources,
    completedActionsToday: action.oncePerDay
      ? [...world.completedActionsToday, action.id]
      : world.completedActionsToday,
    environmentEffects: nextEnv,
    goldState: nextGoldState,
    progression: nextProgression,
    actionLog: [
      {
        id: `log-${world.day}-${action.id}-${Date.now()}`,
        actionId: action.id,
        label: action.label,
        day: world.day,
        summary: extraLogSummary,
        resourceDelta: effectiveDelta,
        apSpent: action.energyCost,
      },
      ...world.actionLog,
    ].slice(0, 32),
    updatedAtIso: nowIso,
  };
}

