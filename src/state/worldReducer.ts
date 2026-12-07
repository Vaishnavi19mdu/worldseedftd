import { ARCHIPELAGO_ISLANDS } from '../data';
import {
  applyConstructionPriority,
  applyExplorationDirective,
  applyGatheringPriority,
  applyVillageWorkAssignments,
  awardCustomXp,
  awardDiscoveryXp,
  completeWorldDay,
  createNewWorld,
  executeBuildingGoldUpgrade,
  executeBuildingPlacement,
  executeCollectGoldDeposit,
  executeIslandAction,
  executeLandExpansion,
  executeLeadershipDecision,
  executeResearchTopic,
} from '../engine';
import type {
  AchievementKind,
  ArchitectHeadgearId,
  ArchitectMetallicDetail,
  BuildingBlueprint,
  ConstructionPriority,
  DayCompletionSummary,
  ExplorationDirection,
  GatheringPriority,
  IslandActionDefinition,
  ResearchTopic,
  WorkAssignmentCounts,
  WorldCreationInput,
  WorldState,
} from '../types';

export interface WorldStoreState {
  world: WorldState | null;
  pendingDayCompletion: DayCompletionSummary | null;
}

export interface AwardXpPayload {
  rewardId: string;
  kind: AchievementKind;
  title: string;
  description: string;
  xp: number;
}

export type WorldStoreAction =
  | { type: 'CREATE_WORLD'; payload: WorldCreationInput }
  | { type: 'LOAD_WORLD'; payload: WorldState | null }
  | { type: 'RUN_ACTION'; payload: IslandActionDefinition }
  | { type: 'PLACE_BUILDING'; payload: { blueprint: BuildingBlueprint; tileId: string } }
  | { type: 'START_RESEARCH'; payload: ResearchTopic }
  | { type: 'SET_CLOTHING_COLOR'; payload: string }
  | {
      type: 'UPDATE_ARCHITECT_APPEARANCE';
      payload: { metallicDetail?: ArchitectMetallicDetail; headgearId?: ArchitectHeadgearId };
    }
  | { type: 'MARK_NEIGHBOR_EXPLORED'; payload: string }
  | { type: 'AWARD_XP'; payload: AwardXpPayload }
  | { type: 'ASSIGN_WORK'; payload: WorkAssignmentCounts }
  | { type: 'SET_GATHERING_PRIORITY'; payload: GatheringPriority }
  | { type: 'SET_CONSTRUCTION_PRIORITY'; payload: ConstructionPriority }
  | {
      type: 'SET_EXPLORATION_DIRECTIVE';
      payload: { direction: ExplorationDirection; targetIslandId: string };
    }
  | {
      type: 'CONFIRM_LEADERSHIP_DECISION';
      payload: { decisionId: string; optionId: string };
    }
  | { type: 'ACTIVATE_LAND_EXPANSION' }
  | { type: 'MARK_EXPANSION_DISCOVERY_NOTIFIED' }
  | { type: 'COLLECT_GOLD_DEPOSIT'; payload: string }
  | { type: 'UPGRADE_BUILDING_WITH_GOLD'; payload: string }
  | { type: 'ADVANCE_DAY' }
  | { type: 'DISMISS_DAY_COMPLETION' }
  | { type: 'RESET_WORLD' };

export function worldReducer(
  state: WorldStoreState,
  action: WorldStoreAction
): WorldStoreState {
  switch (action.type) {
    case 'CREATE_WORLD':
      return { world: createNewWorld(action.payload), pendingDayCompletion: null };
    case 'LOAD_WORLD':
      return { world: action.payload, pendingDayCompletion: null };
    case 'RUN_ACTION':
      if (!state.world) return state;
      return {
        ...state,
        world: executeIslandAction(state.world, action.payload),
      };
    case 'PLACE_BUILDING':
      if (!state.world) return state;
      return {
        ...state,
        world: executeBuildingPlacement(
          state.world,
          action.payload.blueprint,
          action.payload.tileId
        ),
      };
    case 'START_RESEARCH':
      if (!state.world) return state;
      return {
        ...state,
        world: executeResearchTopic(state.world, action.payload),
      };
    case 'SET_CLOTHING_COLOR':
      if (!state.world) return state;
      if (state.world.clothingColorId === action.payload) return state;
      return {
        ...state,
        world: {
          ...state.world,
          clothingColorId: action.payload,
          updatedAtIso: new Date().toISOString(),
        },
      };
    case 'UPDATE_ARCHITECT_APPEARANCE':
      if (!state.world) return state;
      return {
        ...state,
        world: {
          ...state.world,
          architect: {
            ...state.world.architect,
            ...(action.payload.metallicDetail
              ? { metallicDetail: action.payload.metallicDetail }
              : {}),
            ...(action.payload.headgearId
              ? { headgearId: action.payload.headgearId }
              : {}),
          },
          updatedAtIso: new Date().toISOString(),
        },
      };
    case 'MARK_NEIGHBOR_EXPLORED': {
      if (!state.world) return state;
      if (state.world.environmentEffects.exploredNeighborIds.includes(action.payload)) {
        return state;
      }
      const island = ARCHIPELAGO_ISLANDS.find((i) => i.id === action.payload);
      return {
        ...state,
        world: {
          ...state.world,
          environmentEffects: {
            ...state.world.environmentEffects,
            exploredNeighborIds: [
              ...state.world.environmentEffects.exploredNeighborIds,
              action.payload,
            ],
            newlyDiscoveredIslandId: action.payload,
          },
          progression: awardDiscoveryXp(
            state.world.progression,
            action.payload,
            island?.name ?? 'Neighbor Shore',
            state.world.day
          ),
          updatedAtIso: new Date().toISOString(),
        },
      };
    }
    case 'AWARD_XP': {
      if (!state.world) return state;
      return {
        ...state,
        world: {
          ...state.world,
          progression: awardCustomXp(state.world, action.payload),
          updatedAtIso: new Date().toISOString(),
        },
      };
    }
    case 'ASSIGN_WORK': {
      if (!state.world) return state;
      return {
        ...state,
        world: applyVillageWorkAssignments(state.world, action.payload).nextWorld,
      };
    }
    case 'SET_GATHERING_PRIORITY': {
      if (!state.world) return state;
      return {
        ...state,
        world: applyGatheringPriority(state.world, action.payload).nextWorld,
      };
    }
    case 'SET_CONSTRUCTION_PRIORITY': {
      if (!state.world) return state;
      return {
        ...state,
        world: applyConstructionPriority(state.world, action.payload).nextWorld,
      };
    }
    case 'SET_EXPLORATION_DIRECTIVE': {
      if (!state.world) return state;
      return {
        ...state,
        world: applyExplorationDirective(
          state.world,
          action.payload.direction,
          action.payload.targetIslandId
        ).nextWorld,
      };
    }
    case 'CONFIRM_LEADERSHIP_DECISION': {
      if (!state.world) return state;
      const outcome = executeLeadershipDecision(
        state.world,
        action.payload.decisionId,
        action.payload.optionId
      );
      if (!outcome) return state;
      return {
        ...state,
        world: outcome.nextWorld,
      };
    }
    case 'ACTIVATE_LAND_EXPANSION': {
      if (!state.world) return state;
      const outcome = executeLandExpansion(state.world);
      if (!outcome) return state;
      return {
        ...state,
        world: outcome.nextWorld,
      };
    }
    case 'COLLECT_GOLD_DEPOSIT': {
      if (!state.world) return state;
      const nextWorld = executeCollectGoldDeposit(state.world, action.payload);
      if (!nextWorld) return state;
      return {
        ...state,
        world: nextWorld,
      };
    }
    case 'UPGRADE_BUILDING_WITH_GOLD': {
      if (!state.world) return state;
      const nextWorld = executeBuildingGoldUpgrade(state.world, action.payload);
      if (!nextWorld) return state;
      return {
        ...state,
        world: nextWorld,
      };
    }
    case 'MARK_EXPANSION_DISCOVERY_NOTIFIED': {
      if (!state.world || state.world.landExpansion?.discoveryNotified) return state;
      return {
        ...state,
        world: {
          ...state.world,
          landExpansion: {
            ...state.world.landExpansion,
            discoveryNotified: true,
          },
        },
      };
    }
    case 'ADVANCE_DAY': {
      if (!state.world) return state;
      const { nextWorld, summary } = completeWorldDay(state.world);
      return {
        world: nextWorld,
        pendingDayCompletion: summary,
      };
    }
    case 'DISMISS_DAY_COMPLETION':
      return {
        ...state,
        pendingDayCompletion: null,
      };
    case 'RESET_WORLD':
      return { world: null, pendingDayCompletion: null };
    default:
      return state;
  }
}
