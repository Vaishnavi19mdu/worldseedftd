import type { ActionLogItem } from './action';
import type { PlacedBuilding } from './building';
import type { ArchitectAppearance, LeadershipState } from './leadership';
import type { ArchitectProgressionState } from './progression';
import type { DailyReport } from './report';
import type { NeighborIsland } from './universe';
import type {
  BiomeId,
  IslandTile,
  ResourcePool,
  SettlementEra,
  WorldEmblemId,
  WorldMode,
} from './world';

export * from './action';
export * from './atlas';
export * from './building';
export * from './leadership';
export * from './navigation';
export * from './progression';
export * from './report';
export * from './research';
export * from './settler';
export * from './universe';
export * from './world';

export interface IslandEnvironmentState {
  forageCount: number;
  quarryCount: number;
  commonsCount: number;
  voyageCount: number;
  exploredNeighborIds: string[];
  newlyDiscoveredIslandId?: string | null;
}

export interface LandExpansionState {
  unlockedOnDay: number | null;
  expanded: boolean;
  expandedOnDay: number | null;
  areaIncreasePercent: number;
  addedTileIds: string[];
  discoveryNotified: boolean;
}

export interface GoldDepositNode {
  id: string;
  tileId: string;
  x: number;
  z: number;
  remainingYield: number;
  maxYield: number;
  discovered: boolean;
  lastHarvestedDay: number | null;
}

export interface GoldEconomyState {
  deposits: GoldDepositNode[];
  collectedToday: number;
  totalCollected: number;
  discoveredAreas: string[];
  tradeRoutesPrepared: number;
}

export interface WorldState {
  id: string;
  name: string;
  islandName: string;
  seedPhrase: string;
  biomeId: BiomeId;
  worldMode: WorldMode;
  emblemId: WorldEmblemId;
  era: SettlementEra;
  day: number;
  population: number;
  energy: number;
  maxEnergy: number;
  resources: ResourcePool;
  tiles: IslandTile[];
  buildings: PlacedBuilding[];
  actionLog: ActionLogItem[];
  reports: DailyReport[];
  neighbors: NeighborIsland[];
  clothingColorId: string;
  architect: ArchitectAppearance;
  completedActionsToday: string[];
  unlockedResearchIds: string[];
  environmentEffects: IslandEnvironmentState;
  landExpansion: LandExpansionState;
  goldState?: GoldEconomyState;
  progression: ArchitectProgressionState;
  leadership: LeadershipState;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface WorldCreationInput {
  name: string;
  islandName?: string;
  seedPhrase: string;
  biomeId: BiomeId;
  worldMode?: WorldMode;
  emblemId?: WorldEmblemId;
  clothingColorId?: string;
}

