import type { ResearchTopic, WorldState } from '../types';
import { applyResourceDelta } from './actions';
import { awardResearchXp } from './progression';

export function canStartResearch(
  world: WorldState,
  topic: ResearchTopic
): { allowed: boolean; reason?: string } {
  if (!topic.implemented) {
    return { allowed: false, reason: 'Coming in a future phase' };
  }
  if (world.unlockedResearchIds.includes(topic.id)) {
    return { allowed: false, reason: 'Completed' };
  }
  if (world.energy < topic.apCost) {
    return { allowed: false, reason: `Needs ${topic.apCost} AP` };
  }
  if (world.resources.stone < topic.stoneCost) {
    return { allowed: false, reason: `Needs ${topic.stoneCost} Stone` };
  }
  return { allowed: true };
}

export function executeResearchTopic(
  world: WorldState,
  topic: ResearchTopic
): WorldState {
  const check = canStartResearch(world, topic);
  if (!check.allowed) {
    return world;
  }

  return {
    ...world,
    energy: world.energy - topic.apCost,
    resources: applyResourceDelta(world.resources, { stone: -topic.stoneCost }),
    unlockedResearchIds: [...world.unlockedResearchIds, topic.id],
    progression: awardResearchXp(world, topic),
    actionLog: [
      {
        id: `log-${world.day}-research-${topic.id}-${Date.now()}`,
        actionId: `research_${topic.id}`,
        label: `Researched ${topic.title}`,
        day: world.day,
        summary: topic.benefit,
        resourceDelta: { stone: -topic.stoneCost },
        apSpent: topic.apCost,
      },
      ...world.actionLog,
    ].slice(0, 32),
    updatedAtIso: new Date().toISOString(),
  };
}
