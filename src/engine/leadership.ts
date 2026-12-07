import {
  ARCHIPELAGO_ISLANDS,
  CONSTRUCTION_PRIORITIES,
  EXPLORATION_DIRECTIONS,
  GATHERING_PRIORITIES,
  LEADERSHIP_DECISIONS,
} from '../data';
import type {
  ConstructionPriority,
  ExplorationDirection,
  GatheringPriority,
  LeadershipJournalEntry,
  LeadershipState,
  LeadershipTaskCategory,
  ResourcePool,
  WorkAssignmentCounts,
  WorkAssignmentRole,
  WorldState,
} from '../types';
import { formatResourceSummary } from '../utilities';
import { applyResourceDelta } from './actions';
import { awardLeadershipXp, getArchitectLevelInfo } from './progression';

export function createInitialLeadershipState(population = 7): LeadershipState {
  const safePop = Math.max(1, population);
  const farming = Math.min(2, safePop);
  const gathering = Math.min(2, Math.max(0, safePop - farming));
  const construction = Math.min(1, Math.max(0, safePop - farming - gathering));
  const exploration = Math.min(1, Math.max(0, safePop - farming - gathering - construction));
  const community = Math.max(0, safePop - farming - gathering - construction - exploration);

  return {
    workAllocations: {
      farming,
      gathering,
      construction,
      exploration,
      community,
    },
    gatheringPriority: 'timber',
    constructionPriority: 'farm',
    explorationDirection: 'discovery',
    targetIslandId: 'neighbor-bramble',
    foodPolicy: 'balanced',
    dailyReserveGrainBonus: 0,
    completedDecisionIdsToday: [],
    completedTaskKeys: [],
    journal: [],
  };
}

export function sumWorkAllocations(allocations: WorkAssignmentCounts): number {
  return (
    allocations.farming +
    allocations.gathering +
    allocations.construction +
    allocations.exploration +
    allocations.community
  );
}

export function clampWorkAllocations(
  allocations: WorkAssignmentCounts,
  population: number
): WorkAssignmentCounts {
  const safePop = Math.max(1, population);
  const order: WorkAssignmentRole[] = [
    'farming',
    'gathering',
    'construction',
    'exploration',
    'community',
  ];
  const next: WorkAssignmentCounts = {
    farming: Math.max(0, Math.floor(allocations.farming)),
    gathering: Math.max(0, Math.floor(allocations.gathering)),
    construction: Math.max(0, Math.floor(allocations.construction)),
    exploration: Math.max(0, Math.floor(allocations.exploration)),
    community: Math.max(0, Math.floor(allocations.community)),
  };

  let total = sumWorkAllocations(next);
  if (total <= safePop) {
    return next;
  }

  // Proportionally trim excess from lowest-index/highest counts down to exact population
  for (let i = order.length - 1; i >= 0 && total > safePop; i -= 1) {
    const key = order[i];
    const cut = Math.min(next[key], total - safePop);
    next[key] -= cut;
    total -= cut;
  }
  return next;
}

export interface LeadershipExecutionOutcome {
  nextWorld: WorldState;
  xpEarned: number;
  leveledUp: boolean;
  newLevel: number;
  taskTitle: string;
  outcomeSummary: string;
  category: LeadershipTaskCategory;
}

function appendJournal(
  journal: LeadershipJournalEntry[],
  entry: Omit<LeadershipJournalEntry, 'id' | 'timestampIso'>
): LeadershipJournalEntry[] {
  const created: LeadershipJournalEntry = {
    ...entry,
    id: `lj-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestampIso: new Date().toISOString(),
  };
  return [created, ...journal].slice(0, 48);
}

export function applyVillageWorkAssignments(
  world: WorldState,
  rawAllocations: WorkAssignmentCounts
): LeadershipExecutionOutcome {
  const prevLeadership = world.leadership ?? createInitialLeadershipState(world.population);
  const safeAllocations = clampWorkAllocations(rawAllocations, world.population);
  const totalAssigned = sumWorkAllocations(safeAllocations);

  const rewardKey = `leadership:work:day-${world.day}`;
  const outcomeSummary = `Assigned ${safeAllocations.farming} Farming, ${safeAllocations.gathering} Gathering, ${safeAllocations.construction} Construction, ${safeAllocations.exploration} Exploration, and ${safeAllocations.community} Commons (${totalAssigned}/${world.population} settlers).`;

  const prevLevel = getArchitectLevelInfo(world.progression.totalXp).level;
  const { nextProgression, xpEarned } = awardLeadershipXp(world, {
    rewardId: rewardKey,
    title: 'Organized Village Work',
    description: outcomeSummary,
    xp: 20,
  });
  const newLevel = getArchitectLevelInfo(nextProgression.totalXp).level;

  const nextCompletedKeys = prevLeadership.completedTaskKeys.includes(rewardKey)
    ? prevLeadership.completedTaskKeys
    : [...prevLeadership.completedTaskKeys, rewardKey];

  const nextWorld: WorldState = {
    ...world,
    progression: nextProgression,
    leadership: {
      ...prevLeadership,
      workAllocations: safeAllocations,
      completedTaskKeys: nextCompletedKeys,
      journal: appendJournal(prevLeadership.journal, {
        day: world.day,
        category: 'work',
        title: 'Organize Village Work',
        description: `Directed daily settler assignments across ${world.name}.`,
        outcome: outcomeSummary,
        xpAwarded: xpEarned,
      }),
    },
    updatedAtIso: new Date().toISOString(),
  };

  return {
    nextWorld,
    xpEarned,
    leveledUp: newLevel > prevLevel,
    newLevel,
    taskTitle: 'Organize Village Work',
    outcomeSummary,
    category: 'work',
  };
}

export function applyGatheringPriority(
  world: WorldState,
  priority: GatheringPriority
): LeadershipExecutionOutcome {
  const prevLeadership = world.leadership ?? createInitialLeadershipState(world.population);
  const spec = GATHERING_PRIORITIES.find((p) => p.id === priority) ?? GATHERING_PRIORITIES[0];
  const rewardKey = `leadership:gathering:day-${world.day}`;

  const prevLevel = getArchitectLevelInfo(world.progression.totalXp).level;
  const { nextProgression, xpEarned } = awardLeadershipXp(world, {
    rewardId: rewardKey,
    title: `Gathering Focus: ${spec.label}`,
    description: spec.effectSummary,
    xp: 15,
  });
  const newLevel = getArchitectLevelInfo(nextProgression.totalXp).level;

  const nextCompletedKeys = prevLeadership.completedTaskKeys.includes(rewardKey)
    ? prevLeadership.completedTaskKeys
    : [...prevLeadership.completedTaskKeys, rewardKey];

  const nextWorld: WorldState = {
    ...world,
    progression: nextProgression,
    leadership: {
      ...prevLeadership,
      gatheringPriority: priority,
      completedTaskKeys: nextCompletedKeys,
      journal: appendJournal(prevLeadership.journal, {
        day: world.day,
        category: 'gathering',
        title: `Resource Gathering Priority: ${spec.label}`,
        description: spec.detail,
        outcome: spec.effectSummary,
        xpAwarded: xpEarned,
      }),
    },
    updatedAtIso: new Date().toISOString(),
  };

  return {
    nextWorld,
    xpEarned,
    leveledUp: newLevel > prevLevel,
    newLevel,
    taskTitle: `Gathering Focus: ${spec.label}`,
    outcomeSummary: spec.effectSummary,
    category: 'gathering',
  };
}

export function applyConstructionPriority(
  world: WorldState,
  priority: ConstructionPriority
): LeadershipExecutionOutcome {
  const prevLeadership = world.leadership ?? createInitialLeadershipState(world.population);
  const spec =
    CONSTRUCTION_PRIORITIES.find((p) => p.id === priority) ?? CONSTRUCTION_PRIORITIES[0];
  const rewardKey = `leadership:construction:day-${world.day}`;

  const prevLevel = getArchitectLevelInfo(world.progression.totalXp).level;
  const { nextProgression, xpEarned } = awardLeadershipXp(world, {
    rewardId: rewardKey,
    title: `Construction Focus: ${spec.label}`,
    description: spec.effectSummary,
    xp: 15,
  });
  const newLevel = getArchitectLevelInfo(nextProgression.totalXp).level;

  const nextCompletedKeys = prevLeadership.completedTaskKeys.includes(rewardKey)
    ? prevLeadership.completedTaskKeys
    : [...prevLeadership.completedTaskKeys, rewardKey];

  const nextWorld: WorldState = {
    ...world,
    progression: nextProgression,
    leadership: {
      ...prevLeadership,
      constructionPriority: priority,
      completedTaskKeys: nextCompletedKeys,
      journal: appendJournal(prevLeadership.journal, {
        day: world.day,
        category: 'construction',
        title: `Construction Priority: ${spec.label}`,
        description: spec.detail,
        outcome: spec.effectSummary,
        xpAwarded: xpEarned,
      }),
    },
    updatedAtIso: new Date().toISOString(),
  };

  return {
    nextWorld,
    xpEarned,
    leveledUp: newLevel > prevLevel,
    newLevel,
    taskTitle: `Construction Plan: ${spec.label}`,
    outcomeSummary: spec.effectSummary,
    category: 'construction',
  };
}

export function applyExplorationDirective(
  world: WorldState,
  direction: ExplorationDirection,
  targetIslandId: string
): LeadershipExecutionOutcome {
  const prevLeadership = world.leadership ?? createInitialLeadershipState(world.population);
  const spec =
    EXPLORATION_DIRECTIONS.find((d) => d.id === direction) ?? EXPLORATION_DIRECTIONS[0];
  const targetIsland =
    ARCHIPELAGO_ISLANDS.find((isl) => isl.id === targetIslandId) ?? ARCHIPELAGO_ISLANDS[2];
  const rewardKey = `leadership:exploration:day-${world.day}`;

  const outcomeSummary = `${spec.effectSummary}. Scout focus directed toward ${targetIsland.name}.`;

  const prevLevel = getArchitectLevelInfo(world.progression.totalXp).level;
  const { nextProgression, xpEarned } = awardLeadershipXp(world, {
    rewardId: rewardKey,
    title: `Exploration Direction: ${spec.label}`,
    description: outcomeSummary,
    xp: 20,
  });
  const newLevel = getArchitectLevelInfo(nextProgression.totalXp).level;

  const nextCompletedKeys = prevLeadership.completedTaskKeys.includes(rewardKey)
    ? prevLeadership.completedTaskKeys
    : [...prevLeadership.completedTaskKeys, rewardKey];

  const nextWorld: WorldState = {
    ...world,
    progression: nextProgression,
    leadership: {
      ...prevLeadership,
      explorationDirection: direction,
      targetIslandId: targetIsland.id,
      completedTaskKeys: nextCompletedKeys,
      journal: appendJournal(prevLeadership.journal, {
        day: world.day,
        category: 'exploration',
        title: `Exploration Direction: ${spec.label}`,
        description: spec.detail,
        outcome: outcomeSummary,
        xpAwarded: xpEarned,
      }),
    },
    updatedAtIso: new Date().toISOString(),
  };

  return {
    nextWorld,
    xpEarned,
    leveledUp: newLevel > prevLevel,
    newLevel,
    taskTitle: `Exploration Set: ${targetIsland.name}`,
    outcomeSummary,
    category: 'exploration',
  };
}

export function canConfirmLeadershipDecision(
  world: WorldState,
  decisionId: string,
  optionId: string
): { allowed: boolean; reason?: string } {
  const leadership = world.leadership ?? createInitialLeadershipState(world.population);
  if (leadership.completedDecisionIdsToday.includes(decisionId)) {
    return { allowed: false, reason: 'Completed today · Refreshes tomorrow' };
  }
  const decision = LEADERSHIP_DECISIONS.find((d) => d.id === decisionId);
  const option = decision?.options.find((o) => o.id === optionId);
  if (!decision || !option) {
    return { allowed: false, reason: 'Option unavailable' };
  }
  if (world.energy < option.apCost) {
    return { allowed: false, reason: `Requires ${option.apCost} AP` };
  }
  if (option.resourceCost) {
    const cost = option.resourceCost;
    if (
      world.resources.timber < (cost.timber ?? 0) ||
      world.resources.stone < (cost.stone ?? 0) ||
      world.resources.grain < (cost.grain ?? 0) ||
      world.resources.harmony < (cost.harmony ?? 0)
    ) {
      return {
        allowed: false,
        reason: `Requires ${formatResourceSummary(cost)}`,
      };
    }
  }
  return { allowed: true };
}

export function executeLeadershipDecision(
  world: WorldState,
  decisionId: string,
  optionId: string
): LeadershipExecutionOutcome | null {
  const check = canConfirmLeadershipDecision(world, decisionId, optionId);
  if (!check.allowed) return null;

  const decision = LEADERSHIP_DECISIONS.find((d) => d.id === decisionId);
  const option = decision?.options.find((o) => o.id === optionId);
  if (!decision || !option) return null;

  const prevLeadership = world.leadership ?? createInitialLeadershipState(world.population);
  const netDelta: Partial<ResourcePool> = {
    timber: (option.resourceGain?.timber ?? 0) - (option.resourceCost?.timber ?? 0),
    stone: (option.resourceGain?.stone ?? 0) - (option.resourceCost?.stone ?? 0),
    grain: (option.resourceGain?.grain ?? 0) - (option.resourceCost?.grain ?? 0),
    harmony: (option.resourceGain?.harmony ?? 0) - (option.resourceCost?.harmony ?? 0),
  };

  const nextResources = applyResourceDelta(world.resources, netDelta);
  const rewardKey = `leadership:decision:${decision.id}:day-${world.day}`;

  const prevLevel = getArchitectLevelInfo(world.progression.totalXp).level;
  const { nextProgression, xpEarned } = awardLeadershipXp(world, {
    rewardId: rewardKey,
    title: `${decision.title}: ${option.label}`,
    description: option.consequenceSummary,
    xp: decision.xpReward,
  });
  const newLevel = getArchitectLevelInfo(nextProgression.totalXp).level;

  const nextFoodPolicy =
    decision.id === 'food_distribution'
      ? (option.id as LeadershipState['foodPolicy'])
      : prevLeadership.foodPolicy;

  const nextReserveBonus =
    decision.id === 'food_distribution'
      ? (option.dailyGrainBonus ?? 0)
      : prevLeadership.dailyReserveGrainBonus;

  const nextWorld: WorldState = {
    ...world,
    energy: Math.max(0, world.energy - option.apCost),
    resources: nextResources,
    progression: nextProgression,
    leadership: {
      ...prevLeadership,
      foodPolicy: nextFoodPolicy,
      dailyReserveGrainBonus: nextReserveBonus,
      completedDecisionIdsToday: [...prevLeadership.completedDecisionIdsToday, decision.id],
      completedTaskKeys: prevLeadership.completedTaskKeys.includes(rewardKey)
        ? prevLeadership.completedTaskKeys
        : [...prevLeadership.completedTaskKeys, rewardKey],
      journal: appendJournal(prevLeadership.journal, {
        day: world.day,
        category: 'decision',
        title: `${decision.title}: ${option.label}`,
        description: decision.description,
        outcome: option.consequenceSummary,
        xpAwarded: xpEarned,
      }),
    },
    actionLog: [
      {
        id: `log-lead-${world.day}-${decision.id}-${Date.now()}`,
        actionId: `leadership_${decision.id}`,
        label: `${decision.title}: ${option.label}`,
        day: world.day,
        summary: option.consequenceSummary,
        resourceDelta: option.resourceGain,
        apSpent: option.apCost,
      },
      ...world.actionLog,
    ].slice(0, 32),
    updatedAtIso: new Date().toISOString(),
  };

  return {
    nextWorld,
    xpEarned,
    leveledUp: newLevel > prevLevel,
    newLevel,
    taskTitle: `${decision.title}: ${option.label}`,
    outcomeSummary: option.consequenceSummary,
    category: 'decision',
  };
}
