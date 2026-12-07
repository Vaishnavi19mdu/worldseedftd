import type {
  AchievementKind,
  AchievementRecord,
  ArchitectProgressionState,
  BuildingBlueprint,
  DayCompletionSummary,
  IslandActionDefinition,
  ResearchTopic,
  SettlementEra,
  WorldState,
  XpBreakdown,
} from '../types';

export interface LevelThresholdConfig {
  level: number;
  minXp: number;
  title: string;
  benefitNote: string;
}

export const ARCHITECT_LEVEL_THRESHOLDS: LevelThresholdConfig[] = [
  {
    level: 1,
    minXp: 0,
    title: 'Sprout Steward',
    benefitNote: 'Begin tending groves, gathering shorestone, and raising your first shelters.',
  },
  {
    level: 2,
    minXp: 200,
    title: 'Grove Pathfinder',
    benefitNote: 'Seasoned island coordination unlocked across daily stewardship routines.',
  },
  {
    level: 3,
    minXp: 450,
    title: 'Commons Architect',
    benefitNote: 'Your settlements inspire thriving harvests, crafts, and neighbor trade currents.',
  },
  {
    level: 4,
    minXp: 750,
    title: 'Harbor Master',
    benefitNote: 'Long-range strait expeditions chart deeper waters across the archipelago.',
  },
  {
    level: 5,
    minXp: 1100,
    title: 'Archipelago Cartographer',
    benefitNote: 'Renowned across distant shores for resilient ecosystems and enduring landmarks.',
  },
  {
    level: 6,
    minXp: 1500,
    title: 'Grand Horizon Keeper',
    benefitNote: 'Master steward of a flourishing multi-era island civilization.',
  },
];

export const XP_AMOUNTS = {
  action: 15,
  building: 25,
  smallFarm: 30,
  islandDiscovery: 50,
  research: 60,
  majorMilestone: 100,
  dailyCompletionBase: 20,
  dailyPerAction: 10,
  dailyPerStructure: 4,
} as const;

export interface ComputedArchitectLevel {
  level: number;
  title: string;
  totalXp: number;
  currentFloorXp: number;
  nextLevelXp: number | null;
  xpIntoLevel: number;
  xpSpan: number;
  progressPercent: number;
  benefitNote: string;
}

export function getArchitectLevelInfo(totalXp: number): ComputedArchitectLevel {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let current = ARCHITECT_LEVEL_THRESHOLDS[0];
  let next: LevelThresholdConfig | null = ARCHITECT_LEVEL_THRESHOLDS[1] ?? null;

  for (let i = 0; i < ARCHITECT_LEVEL_THRESHOLDS.length; i += 1) {
    const threshold = ARCHITECT_LEVEL_THRESHOLDS[i];
    if (safeXp >= threshold.minXp) {
      current = threshold;
      next = ARCHITECT_LEVEL_THRESHOLDS[i + 1] ?? null;
    } else {
      break;
    }
  }

  if (!next) {
    return {
      level: current.level,
      title: current.title,
      totalXp: safeXp,
      currentFloorXp: current.minXp,
      nextLevelXp: null,
      xpIntoLevel: safeXp - current.minXp,
      xpSpan: 1,
      progressPercent: 100,
      benefitNote: current.benefitNote,
    };
  }

  const xpSpan = Math.max(1, next.minXp - current.minXp);
  const xpIntoLevel = Math.max(0, safeXp - current.minXp);
  const progressPercent = Math.min(100, Math.round((xpIntoLevel / xpSpan) * 100));

  return {
    level: current.level,
    title: current.title,
    totalXp: safeXp,
    currentFloorXp: current.minXp,
    nextLevelXp: next.minXp,
    xpIntoLevel,
    xpSpan,
    progressPercent,
    benefitNote: current.benefitNote,
  };
}

export function createInitialProgressionState(): ArchitectProgressionState {
  return {
    totalXp: 0,
    level: 1,
    lastCompletedDayAwarded: 0,
    awardedRewardIds: [],
    achievements: [],
  };
}

interface PendingRewardCandidate {
  rewardId: string;
  kind: AchievementKind;
  title: string;
  description: string;
  xp: number;
  day: number;
}

function applyRewardCandidates(
  progression: ArchitectProgressionState,
  candidates: PendingRewardCandidate[]
): { nextProgression: ArchitectProgressionState; addedAchievements: AchievementRecord[] } {
  const existingIds = new Set(progression.awardedRewardIds);
  const addedAchievements: AchievementRecord[] = [];
  let xpToAdd = 0;
  const newIds: string[] = [];
  const nowIso = new Date().toISOString();

  for (const candidate of candidates) {
    if (existingIds.has(candidate.rewardId) || candidate.xp <= 0) {
      continue;
    }
    existingIds.add(candidate.rewardId);
    newIds.push(candidate.rewardId);
    xpToAdd += candidate.xp;
    addedAchievements.push({
      id: candidate.rewardId,
      kind: candidate.kind,
      title: candidate.title,
      description: candidate.description,
      xp: candidate.xp,
      day: candidate.day,
      unlockedAtIso: nowIso,
    });
  }

  if (addedAchievements.length === 0) {
    return { nextProgression: progression, addedAchievements: [] };
  }

  const nextTotalXp = progression.totalXp + xpToAdd;
  const nextLevel = getArchitectLevelInfo(nextTotalXp).level;

  return {
    nextProgression: {
      ...progression,
      totalXp: nextTotalXp,
      level: nextLevel,
      awardedRewardIds: [...progression.awardedRewardIds, ...newIds],
      achievements: [...addedAchievements.reverse(), ...progression.achievements].slice(0, 60),
    },
    addedAchievements,
  };
}

export function awardActionXp(
  world: WorldState,
  action: IslandActionDefinition
): ArchitectProgressionState {
  const rewardId = `action:day-${world.day}:${action.id}`;
  const { nextProgression } = applyRewardCandidates(world.progression, [
    {
      rewardId,
      kind: 'action',
      title: action.label,
      description: `Day ${world.day} stewardship action completed.`,
      xp: XP_AMOUNTS.action,
      day: world.day,
    },
  ]);
  return nextProgression;
}

export function awardDiscoveryXp(
  progression: ArchitectProgressionState,
  islandId: string,
  islandName: string,
  day: number
): ArchitectProgressionState {
  const rewardId = `discovery:${islandId}`;
  const { nextProgression } = applyRewardCandidates(progression, [
    {
      rewardId,
      kind: 'discovery',
      title: `Charted ${islandName}`,
      description: `Revealed ${islandName} across the archipelago horizon.`,
      xp: XP_AMOUNTS.islandDiscovery,
      day,
    },
  ]);
  return nextProgression;
}

export function awardBuildingXp(
  world: WorldState,
  blueprint: BuildingBlueprint,
  previousEra: SettlementEra,
  nextEra: SettlementEra
): ArchitectProgressionState {
  const isFarm = blueprint.id === 'small_farm';
  const isTerracedFarm = blueprint.id === 'terraced_farm';

  const candidates: PendingRewardCandidate[] = [
    {
      rewardId: `build:day-${world.day}:${blueprint.id}:count-${world.buildings.length + 1}`,
      kind: isFarm || isTerracedFarm ? 'farm' : 'building',
      title: `Built ${blueprint.name}`,
      description: `Raised a permanent ${blueprint.name} on your island.`,
      xp: isTerracedFarm
        ? XP_AMOUNTS.majorMilestone
        : isFarm
          ? XP_AMOUNTS.smallFarm
          : XP_AMOUNTS.building,
      day: world.day,
    },
  ];

  // First Small Farm special milestone
  if (isFarm) {
    candidates.push({
      rewardId: 'milestone:first_small_farm',
      kind: 'farm',
      title: 'First Harvest Plot',
      description: 'Planted your settlement’s first Small Farm.',
      xp: XP_AMOUNTS.smallFarm,
      day: world.day,
    });
  }

  // Settlement Era promotion milestone
  if (nextEra !== previousEra && nextEra !== 'Sprout') {
    candidates.push({
      rewardId: `milestone:era:${nextEra}`,
      kind: 'milestone',
      title: `Entered ${nextEra} Era`,
      description: `Your civilization evolved into the ${nextEra} Era.`,
      xp: XP_AMOUNTS.majorMilestone,
      day: world.day,
    });
  }

  const { nextProgression } = applyRewardCandidates(world.progression, candidates);
  return nextProgression;
}

export function awardResearchXp(
  world: WorldState,
  topic: ResearchTopic
): ArchitectProgressionState {
  const { nextProgression } = applyRewardCandidates(world.progression, [
    {
      rewardId: `research:${topic.id}`,
      kind: 'research',
      title: `Unlocked ${topic.title}`,
      description: topic.benefit,
      xp: XP_AMOUNTS.research,
      day: world.day,
    },
  ]);
  return nextProgression;
}

export function awardDayCompletionXp(
  worldBeforeAdvance: WorldState,
  nextDay: number,
  nextEra: SettlementEra
): { nextProgression: ArchitectProgressionState; summary: DayCompletionSummary } {
  const prevProgression = worldBeforeAdvance.progression ?? createInitialProgressionState();
  const prevLevelInfo = getArchitectLevelInfo(prevProgression.totalXp);
  const completedDay = worldBeforeAdvance.day;

  const alreadyAwarded = prevProgression.lastCompletedDayAwarded >= completedDay;
  if (alreadyAwarded) {
    return {
      nextProgression: prevProgression,
      summary: {
        completedDay,
        newDay: nextDay,
        xpEarned: 0,
        breakdown: {
          stewardship: 0,
          civilization: 0,
          natureAndCommunity: 0,
          total: 0,
        },
        previousTotalXp: prevProgression.totalXp,
        newTotalXp: prevProgression.totalXp,
        previousLevel: prevLevelInfo.level,
        newLevel: prevLevelInfo.level,
        leveledUp: false,
        levelBenefitNote: null,
        newAchievements: [],
      },
    };
  }

  const actionsCompletedCount = worldBeforeAdvance.actionLog.filter(
    (entry) => entry.day === completedDay
  ).length;
  const buildingsBuiltToday = worldBeforeAdvance.buildings.filter(
    (b) => b.builtOnDay === completedDay
  ).length;
  const researchedToday = worldBeforeAdvance.actionLog.filter(
    (entry) => entry.day === completedDay && entry.actionId.startsWith('research_')
  ).length;

  const stewardshipXp = Math.min(45, actionsCompletedCount * XP_AMOUNTS.dailyPerAction);
  const civilizationXp = Math.min(
    36,
    worldBeforeAdvance.buildings.length * XP_AMOUNTS.dailyPerStructure +
      buildingsBuiltToday * 8 +
      researchedToday * 10
  );
  const natureBonus =
    XP_AMOUNTS.dailyCompletionBase +
    (worldBeforeAdvance.resources.harmony >= 12 ? 10 : 0);

  const candidates: PendingRewardCandidate[] = [
    {
      rewardId: `day_complete:${completedDay}`,
      kind: 'day',
      title: `Completed Day ${completedDay}`,
      description: `Stewardship cycle finished with ${worldBeforeAdvance.buildings.length} active structures.`,
      xp: stewardshipXp + civilizationXp + natureBonus,
      day: completedDay,
    },
  ];

  // Era evolution milestone if advancing the day unlocked a higher era
  if (nextEra !== worldBeforeAdvance.era && nextEra !== 'Sprout') {
    candidates.push({
      rewardId: `milestone:era:${nextEra}`,
      kind: 'milestone',
      title: `Entered ${nextEra} Era`,
      description: `Sustained daily care ushered in the ${nextEra} Era.`,
      xp: XP_AMOUNTS.majorMilestone,
      day: nextDay,
    });
  }

  const { nextProgression: rewardedProg, addedAchievements } = applyRewardCandidates(
    prevProgression,
    candidates
  );

  const nextLevelInfo = getArchitectLevelInfo(rewardedProg.totalXp);
  const leveledUp = nextLevelInfo.level > prevLevelInfo.level;

  let finalProgression: ArchitectProgressionState = {
    ...rewardedProg,
    lastCompletedDayAwarded: completedDay,
    level: nextLevelInfo.level,
  };

  if (leveledUp) {
    const levelRecord: AchievementRecord = {
      id: `level:${nextLevelInfo.level}`,
      kind: 'level',
      title: `Reached Level ${nextLevelInfo.level}: ${nextLevelInfo.title}`,
      description: nextLevelInfo.benefitNote,
      xp: 0,
      day: nextDay,
      unlockedAtIso: new Date().toISOString(),
    };
    finalProgression = {
      ...finalProgression,
      achievements: [levelRecord, ...finalProgression.achievements].slice(0, 60),
    };
  }

  const milestoneBonus = addedAchievements
    .filter((a) => a.kind === 'milestone')
    .reduce((sum, a) => sum + a.xp, 0);

  const breakdown: XpBreakdown = {
    stewardship: stewardshipXp,
    civilization: civilizationXp + milestoneBonus,
    natureAndCommunity: natureBonus,
    total: addedAchievements.reduce((sum, a) => sum + a.xp, 0),
  };

  return {
    nextProgression: finalProgression,
    summary: {
      completedDay,
      newDay: nextDay,
      xpEarned: breakdown.total,
      breakdown,
      previousTotalXp: prevProgression.totalXp,
      newTotalXp: finalProgression.totalXp,
      previousLevel: prevLevelInfo.level,
      newLevel: nextLevelInfo.level,
      leveledUp,
      levelBenefitNote: leveledUp ? nextLevelInfo.benefitNote : null,
      newAchievements: addedAchievements,
    },
  };
}

export function awardCustomXp(
  world: WorldState,
  reward: {
    rewardId: string;
    kind: AchievementKind;
    title: string;
    description: string;
    xp: number;
  }
): ArchitectProgressionState {
  const { nextProgression } = applyRewardCandidates(world.progression, [
    {
      rewardId: reward.rewardId,
      kind: reward.kind,
      title: reward.title,
      description: reward.description,
      xp: reward.xp,
      day: world.day,
    },
  ]);
  return nextProgression;
}

export function awardLeadershipXp(
  world: WorldState,
  reward: {
    rewardId: string;
    title: string;
    description: string;
    xp: number;
  }
): { nextProgression: ArchitectProgressionState; xpEarned: number } {
  const { nextProgression, addedAchievements } = applyRewardCandidates(
    world.progression,
    [
      {
        rewardId: reward.rewardId,
        kind: 'leadership',
        title: reward.title,
        description: reward.description,
        xp: reward.xp,
        day: world.day,
      },
    ]
  );
  const xpEarned = addedAchievements.reduce((sum, a) => sum + a.xp, 0);
  return { nextProgression, xpEarned };
}

