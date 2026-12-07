import type { BuildingBlueprint, ResourcePool, WorldState } from '../types';

export function isBlueprintUnlocked(
  world: WorldState,
  blueprint: BuildingBlueprint
): boolean {
  if (!blueprint.requiresResearchId) return true;
  return world.unlockedResearchIds.includes(blueprint.requiresResearchId);
}

export function getEffectiveDailyYield(
  world: WorldState,
  blueprint: BuildingBlueprint
): Partial<ResourcePool> {
  const base: Partial<ResourcePool> = { ...blueprint.dailyYield };
  if (
    blueprint.id === 'terraced_garden' &&
    world.unlockedResearchIds.includes('terrace_irrigation')
  ) {
    base.grain = (base.grain ?? 0) + 1;
  }
  return base;
}
