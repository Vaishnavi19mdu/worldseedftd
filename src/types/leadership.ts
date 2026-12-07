import type { ResourcePool } from './world';

export type WorkAssignmentRole =
  | 'farming'
  | 'gathering'
  | 'construction'
  | 'exploration'
  | 'community';

export type WorkAssignmentCounts = Record<WorkAssignmentRole, number>;

export type GatheringPriority = 'timber' | 'stone' | 'grain';
export type ConstructionPriority = 'farm' | 'settlement' | 'storage' | 'coastal';
export type ExplorationDirection = 'discovery' | 'route_prep' | 'resource_scouting';

export type LeadershipTaskCategory =
  | 'work'
  | 'gathering'
  | 'construction'
  | 'exploration'
  | 'decision';

export interface LeadershipJournalEntry {
  id: string;
  day: number;
  category: LeadershipTaskCategory;
  title: string;
  description: string;
  outcome: string;
  xpAwarded: number;
  timestampIso: string;
}

export interface LeadershipDecisionOption {
  id: string;
  label: string;
  consequenceSummary: string;
  apCost: number;
  resourceCost?: Partial<ResourcePool>;
  resourceGain?: Partial<ResourcePool>;
  dailyGrainBonus?: number;
  harmonyNote?: string;
  isPreview?: boolean;
}

export interface LeadershipDecisionDefinition {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  xpReward: number;
  options: LeadershipDecisionOption[];
}

export interface LeadershipState {
  workAllocations: WorkAssignmentCounts;
  gatheringPriority: GatheringPriority;
  constructionPriority: ConstructionPriority;
  explorationDirection: ExplorationDirection;
  targetIslandId: string;
  foodPolicy: 'balanced' | 'grain_reserve' | 'seed_expansion';
  dailyReserveGrainBonus: number;
  completedDecisionIdsToday: string[];
  completedTaskKeys: string[];
  journal: LeadershipJournalEntry[];
}

export interface SettlerApprovalPulse {
  id: string;
  triggeredAtMs: number;
  taskTitle: string;
  category: LeadershipTaskCategory;
}

export type ArchitectMetallicDetail = 'gold' | 'silver';

export type ArchitectHeadgearId =
  | 'simple_circlet'
  | 'golden_leaf_circlet'
  | 'silver_leaf_circlet'
  | 'small_crown'
  | 'jeweled_headband'
  | 'nature_crown'
  | 'ceremonial_headpiece'
  | 'simple_headband';

export interface ArchitectAppearance {
  metallicDetail: ArchitectMetallicDetail;
  headgearId: ArchitectHeadgearId;
  homeBuildingId: string | null;
  homeAnchorXZ: { x: number; z: number };
}

export interface LeadershipCelebrationNotice {
  id: string;
  taskTitle: string;
  outcome: string;
  xpEarned: number;
  leveledUp: boolean;
  newLevel: number;
  worldName: string;
}

