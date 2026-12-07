import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  applyConstructionPriority,
  applyExplorationDirective,
  applyGatheringPriority,
  applyVillageWorkAssignments,
  canAffordCost,
  canExecuteAction,
  canActivateLandExpansion,
  canStartResearch,
  canUpgradeBuildingWithGold,
  executeLandExpansion,
  executeLeadershipDecision,
  getArchitectLevelInfo,
  getEffectiveActionDelta,
  getEffectiveBuildingCost,
  isBlueprintUnlocked,
  MAX_DAILY_GOLD_MINING,
  type LeadershipExecutionOutcome,
} from '../engine';
import type {
  AchievementKind,
  ActionFeedbackNotice,
  ArchitectHeadgearId,
  ArchitectMetallicDetail,
  BuildingBlueprint,
  ConstructionPriority,
  DayCompletionSummary,
  ExplorationDirection,
  GatheringPriority,
  IslandActionDefinition,
  LeadershipCelebrationNotice,
  ResearchTopic,
  SettlerApprovalPulse,
  WorkAssignmentCounts,
  WorldCreationInput,
  WorldState,
} from '../types';
import { clearStoredWorld, loadStoredWorld, saveStoredWorld } from './storage';
import { worldReducer } from './worldReducer';

export interface LandExpansionNotice {
  id: string;
  worldName: string;
  xpEarned: number;
  leveledUp: boolean;
  newLevel: number;
  totalPlots: number;
  addedPlots: number;
}

export interface WorldContextValue {
  world: WorldState | null;
  totalXp: number;
  level: number;
  activeToast: ActionFeedbackNotice | null;
  mapHighlight: ActionFeedbackNotice | null;
  pendingDayCompletion: DayCompletionSummary | null;
  approvalPulse: SettlerApprovalPulse | null;
  pendingLeadershipCelebration: LeadershipCelebrationNotice | null;
  expansionCinematicActive: boolean;
  expansionGlowActive: boolean;
  pendingExpansionNotice: LandExpansionNotice | null;
  createWorld: (input: WorldCreationInput) => void;
  runAction: (action: IslandActionDefinition) => boolean;
  placeBuilding: (blueprint: BuildingBlueprint, tileId: string) => boolean;
  startResearch: (topic: ResearchTopic) => boolean;
  setClothingColor: (colorId: string) => void;
  updateArchitectAppearance: (patch: {
    metallicDetail?: ArchitectMetallicDetail;
    headgearId?: ArchitectHeadgearId;
  }) => void;
  markNeighborExplored: (neighborId: string) => void;
  awardXp: (
    rewardId: string,
    kind: AchievementKind,
    title: string,
    description: string,
    xp: number
  ) => void;
  assignVillageWork: (allocations: WorkAssignmentCounts) => boolean;
  setGatheringPriority: (priority: GatheringPriority) => boolean;
  setConstructionPriority: (priority: ConstructionPriority) => boolean;
  setExplorationDirective: (
    direction: ExplorationDirection,
    targetIslandId: string
  ) => boolean;
  confirmLeadershipDecision: (decisionId: string, optionId: string) => boolean;
  dismissLeadershipCelebration: () => void;
  activateLandExpansion: () => boolean;
  dismissExpansionNotice: () => void;
  collectGoldDeposit: (depositId: string) => boolean;
  upgradeBuildingWithGold: (instanceId: string) => boolean;
  advanceDay: () => void;
  dismissDayCompletion: () => void;
  resetWorld: () => void;
  dismissToast: () => void;
  activateMapHighlightFromToast: () => void;
  clearMapHighlight: () => void;
}

export const WorldContext = createContext<WorldContextValue | null>(null);
export const GameContext = WorldContext;

export function WorldProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(worldReducer, undefined, () => ({
    world: loadStoredWorld(),
    pendingDayCompletion: null,
  }));

  const [activeToast, setActiveToast] = useState<ActionFeedbackNotice | null>(null);
  const [mapHighlight, setMapHighlight] = useState<ActionFeedbackNotice | null>(null);
  const [approvalPulse, setApprovalPulse] = useState<SettlerApprovalPulse | null>(null);
  const [pendingLeadershipCelebration, setPendingLeadershipCelebration] =
    useState<LeadershipCelebrationNotice | null>(null);
  const [expansionCinematicActive, setExpansionCinematicActive] = useState(false);
  const [expansionGlowActive, setExpansionGlowActive] = useState(false);
  const [pendingExpansionNotice, setPendingExpansionNotice] =
    useState<LandExpansionNotice | null>(null);

  const worldRef = useRef<WorldState | null>(state.world);
  worldRef.current = state.world;

  const lastExecMsRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const approvalEndTimerRef = useRef<number | null>(null);
  const celebrationTimerRef = useRef<number | null>(null);
  const expansionNoticeTimerRef = useRef<number | null>(null);
  const expansionCinematicTimerRef = useRef<number | null>(null);
  const expansionGlowTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveStoredWorld(state.world);
  }, [state.world]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);
      if (approvalEndTimerRef.current !== null) window.clearTimeout(approvalEndTimerRef.current);
      if (celebrationTimerRef.current !== null) window.clearTimeout(celebrationTimerRef.current);
      if (expansionNoticeTimerRef.current !== null)
        window.clearTimeout(expansionNoticeTimerRef.current);
      if (expansionCinematicTimerRef.current !== null)
        window.clearTimeout(expansionCinematicTimerRef.current);
      if (expansionGlowTimerRef.current !== null)
        window.clearTimeout(expansionGlowTimerRef.current);
    };
  }, []);

  const triggerLeadershipReaction = useCallback(
    (outcome: LeadershipExecutionOutcome, worldName: string) => {
      const nowMs = Date.now();
      const pulseId = `approve-${nowMs}`;

      if (approvalEndTimerRef.current !== null) {
        window.clearTimeout(approvalEndTimerRef.current);
      }
      if (celebrationTimerRef.current !== null) {
        window.clearTimeout(celebrationTimerRef.current);
      }

      // Stage 1: World reacts immediately — settlers turn toward center, gather, raise hands & show green checkmarks
      setApprovalPulse({
        id: pulseId,
        triggeredAtMs: nowMs,
        taskTitle: outcome.taskTitle,
        category: outcome.category,
      });

      approvalEndTimerRef.current = window.setTimeout(() => {
        setApprovalPulse((prev) => (prev?.id === pulseId ? null : prev));
      }, 4200);

      // Stage 2: Centered completion modal appears right after settler approval wave finishes
      celebrationTimerRef.current = window.setTimeout(() => {
        setPendingLeadershipCelebration({
          id: `lead-cel-${nowMs}`,
          taskTitle: outcome.taskTitle,
          outcome: outcome.outcomeSummary,
          xpEarned: outcome.xpEarned,
          leveledUp: outcome.leveledUp,
          newLevel: outcome.newLevel,
          worldName,
        });
      }, 1450);
    },
    []
  );

  const showToast = useCallback((notice: ActionFeedbackNotice) => {
    setActiveToast(notice);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setActiveToast(null);
    }, 9500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setActiveToast(null);
  }, []);

  const clearMapHighlight = useCallback(() => {
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    setMapHighlight(null);
  }, []);

  const activateMapHighlightFromToast = useCallback(() => {
    if (!activeToast) return;
    setMapHighlight(activeToast);
    setActiveToast(null);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setMapHighlight(null);
    }, 8000);
  }, [activeToast]);

  const createWorld = useCallback((input: WorldCreationInput) => {
    setActiveToast(null);
    setMapHighlight(null);
    setApprovalPulse(null);
    setPendingLeadershipCelebration(null);
    setExpansionCinematicActive(false);
    setExpansionGlowActive(false);
    setPendingExpansionNotice(null);
    dispatch({ type: 'CREATE_WORLD', payload: input });
  }, []);

  const runAction = useCallback(
    (action: IslandActionDefinition): boolean => {
      const current = worldRef.current;
      if (!current) return false;
      const now = Date.now();
      if (now - lastExecMsRef.current < 280) {
        return false;
      }
      const check = canExecuteAction(current, action);
      if (!check.allowed) {
        return false;
      }
      const effectiveDelta = getEffectiveActionDelta(current, action);
      lastExecMsRef.current = now;
      dispatch({ type: 'RUN_ACTION', payload: action });

      showToast({
        id: `toast-${action.id}-${now}`,
        actionId: action.id,
        title: `${action.label} completed!`,
        apSpent: action.energyCost,
        resourceDelta: effectiveDelta,
        highlightZone: action.highlightZone,
        mapMessage: action.completionMessage,
      });
      return true;
    },
    [showToast]
  );

  const placeBuilding = useCallback(
    (blueprint: BuildingBlueprint, tileId: string): boolean => {
      const current = worldRef.current;
      if (!current) return false;
      const now = Date.now();
      if (now - lastExecMsRef.current < 280) return false;

      const tile = current.tiles.find((t) => t.id === tileId);
      if (!tile || tile.buildingId !== null) return false;
      if (!isBlueprintUnlocked(current, blueprint)) return false;
      if (!blueprint.allowedTerrain.includes(tile.terrain)) return false;
      if (current.energy < blueprint.apCost) return false;
      const effectiveCost = getEffectiveBuildingCost(current, blueprint);
      if (!canAffordCost(current.resources, effectiveCost)) return false;

      lastExecMsRef.current = now;
      dispatch({ type: 'PLACE_BUILDING', payload: { blueprint, tileId } });

      showToast({
        id: `toast-build-${blueprint.id}-${now}`,
        actionId: `build_${blueprint.id}`,
        title: `${blueprint.name} built!`,
        apSpent: blueprint.apCost,
        resourceDelta: blueprint.dailyYield,
        highlightZone: 'building',
        tileId,
        mapMessage: `${blueprint.name} is now active on plot (${tile.col + 1}, ${tile.row + 1}).`,
      });
      return true;
    },
    [showToast]
  );

  const startResearch = useCallback(
    (topic: ResearchTopic): boolean => {
      const current = worldRef.current;
      if (!current) return false;
      const now = Date.now();
      if (now - lastExecMsRef.current < 280) return false;

      const check = canStartResearch(current, topic);
      if (!check.allowed) return false;

      lastExecMsRef.current = now;
      dispatch({ type: 'START_RESEARCH', payload: topic });

      showToast({
        id: `toast-research-${topic.id}-${now}`,
        actionId: `research_${topic.id}`,
        title: `${topic.title} unlocked!`,
        apSpent: topic.apCost,
        resourceDelta: {},
        highlightZone: 'commons',
        mapMessage: `${topic.title} is now active across ${current.name}.`,
      });
      return true;
    },
    [showToast]
  );

  const setClothingColor = useCallback((colorId: string) => {
    dispatch({ type: 'SET_CLOTHING_COLOR', payload: colorId });
  }, []);

  const updateArchitectAppearance = useCallback(
    (patch: {
      metallicDetail?: ArchitectMetallicDetail;
      headgearId?: ArchitectHeadgearId;
    }) => {
      dispatch({ type: 'UPDATE_ARCHITECT_APPEARANCE', payload: patch });
    },
    []
  );

  const markNeighborExplored = useCallback((neighborId: string) => {
    dispatch({ type: 'MARK_NEIGHBOR_EXPLORED', payload: neighborId });
  }, []);

  const awardXp = useCallback(
    (
      rewardId: string,
      kind: AchievementKind,
      title: string,
      description: string,
      xp: number
    ) => {
      dispatch({
        type: 'AWARD_XP',
        payload: { rewardId, kind, title, description, xp },
      });
    },
    []
  );

  const assignVillageWork = useCallback(
    (allocations: WorkAssignmentCounts): boolean => {
      const current = worldRef.current;
      if (!current) return false;
      const outcome = applyVillageWorkAssignments(current, allocations);
      dispatch({ type: 'ASSIGN_WORK', payload: allocations });
      triggerLeadershipReaction(outcome, current.name);
      return true;
    },
    [triggerLeadershipReaction]
  );

  const setGatheringPriority = useCallback(
    (priority: GatheringPriority): boolean => {
      const current = worldRef.current;
      if (!current) return false;
      const outcome = applyGatheringPriority(current, priority);
      dispatch({ type: 'SET_GATHERING_PRIORITY', payload: priority });
      triggerLeadershipReaction(outcome, current.name);
      return true;
    },
    [triggerLeadershipReaction]
  );

  const setConstructionPriority = useCallback(
    (priority: ConstructionPriority): boolean => {
      const current = worldRef.current;
      if (!current) return false;
      const outcome = applyConstructionPriority(current, priority);
      dispatch({ type: 'SET_CONSTRUCTION_PRIORITY', payload: priority });
      triggerLeadershipReaction(outcome, current.name);
      return true;
    },
    [triggerLeadershipReaction]
  );

  const setExplorationDirective = useCallback(
    (direction: ExplorationDirection, targetIslandId: string): boolean => {
      const current = worldRef.current;
      if (!current) return false;
      const outcome = applyExplorationDirective(current, direction, targetIslandId);
      dispatch({
        type: 'SET_EXPLORATION_DIRECTIVE',
        payload: { direction, targetIslandId },
      });
      triggerLeadershipReaction(outcome, current.name);
      return true;
    },
    [triggerLeadershipReaction]
  );

  const confirmLeadershipDecision = useCallback(
    (decisionId: string, optionId: string): boolean => {
      const current = worldRef.current;
      if (!current) return false;
      const outcome = executeLeadershipDecision(current, decisionId, optionId);
      if (!outcome) return false;
      dispatch({
        type: 'CONFIRM_LEADERSHIP_DECISION',
        payload: { decisionId, optionId },
      });
      triggerLeadershipReaction(outcome, current.name);
      return true;
    },
    [triggerLeadershipReaction]
  );

  const dismissLeadershipCelebration = useCallback(() => {
    setPendingLeadershipCelebration(null);
  }, []);

  const activateLandExpansion = useCallback((): boolean => {
    const current = worldRef.current;
    if (!current || !canActivateLandExpansion(current)) return false;

    const outcome = executeLandExpansion(current);
    if (!outcome) return false;

    if (expansionNoticeTimerRef.current !== null) {
      window.clearTimeout(expansionNoticeTimerRef.current);
    }
    if (expansionCinematicTimerRef.current !== null) {
      window.clearTimeout(expansionCinematicTimerRef.current);
    }
    if (expansionGlowTimerRef.current !== null) {
      window.clearTimeout(expansionGlowTimerRef.current);
    }

    dispatch({ type: 'ACTIVATE_LAND_EXPANSION' });

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setExpansionCinematicActive(!prefersReduced);
    setExpansionGlowActive(true);

    const modalDelay = prefersReduced ? 180 : 2550;
    const cinematicDuration = prefersReduced ? 200 : 3600;

    expansionNoticeTimerRef.current = window.setTimeout(() => {
      setPendingExpansionNotice({
        id: `exp-notice-${Date.now()}`,
        worldName: current.name,
        xpEarned: outcome.xpEarned,
        leveledUp: outcome.leveledUp,
        newLevel: outcome.newLevel,
        totalPlots: outcome.nextWorld.tiles.length,
        addedPlots: outcome.addedTiles.length,
      });
    }, modalDelay);

    expansionCinematicTimerRef.current = window.setTimeout(() => {
      setExpansionCinematicActive(false);
    }, cinematicDuration);

    expansionGlowTimerRef.current = window.setTimeout(() => {
      setExpansionGlowActive(false);
    }, 10500);

    return true;
  }, []);

  const dismissExpansionNotice = useCallback(() => {
    setPendingExpansionNotice(null);
  }, []);

  const collectGoldDeposit = useCallback(
    (depositId: string): boolean => {
      const current = worldRef.current;
      if (!current || !current.goldState) return false;
      if (current.goldState.collectedToday >= MAX_DAILY_GOLD_MINING) return false;
      const target = current.goldState.deposits.find((d) => d.id === depositId);
      if (!target || target.remainingYield <= 0) return false;

      dispatch({ type: 'COLLECT_GOLD_DEPOSIT', payload: depositId });
      showToast({
        id: `toast-gold-${depositId}-${Date.now()}`,
        actionId: 'gold_deposit_gather',
        title: 'Gold Vein Gathered',
        apSpent: 0,
        resourceDelta: { gold: 1 },
        highlightZone: 'building',
        tileId: target.tileId,
        mapMessage: 'A villager carried a natural gold nugget back to your hearth.',
      });
      return true;
    },
    [showToast]
  );

  const upgradeBuildingWithGold = useCallback(
    (instanceId: string): boolean => {
      const current = worldRef.current;
      if (!current) return false;
      const placed = current.buildings.find((b) => b.instanceId === instanceId);
      if (!canUpgradeBuildingWithGold(current, placed).allowed || !placed) return false;

      dispatch({ type: 'UPGRADE_BUILDING_WITH_GOLD', payload: instanceId });
      showToast({
        id: `toast-gold-upgrade-${instanceId}-${Date.now()}`,
        actionId: 'gold_building_upgrade',
        title: 'Gilded Structure Upgraded!',
        apSpent: 0,
        resourceDelta: { harmony: 1 },
        highlightZone: 'building',
        tileId: placed.tileId,
        mapMessage: 'Gilded trim and stone fortification now add +1 daily Harmony.',
      });
      return true;
    },
    [showToast]
  );

  const advanceDay = useCallback(() => {
    setActiveToast(null);
    setApprovalPulse(null);
    setPendingLeadershipCelebration(null);
    dispatch({ type: 'ADVANCE_DAY' });
  }, []);

  const dismissDayCompletion = useCallback(() => {
    const completedDay = state.pendingDayCompletion?.completedDay;
    const current = worldRef.current;
    dispatch({ type: 'DISMISS_DAY_COMPLETION' });

    if (
      completedDay === 3 &&
      current &&
      !current.landExpansion?.expanded &&
      !current.landExpansion?.discoveryNotified
    ) {
      dispatch({ type: 'MARK_EXPANSION_DISCOVERY_NOTIFIED' });
      showToast({
        id: `toast-new-horizon-${Date.now()}`,
        actionId: 'land_expansion_unlock',
        title: 'A New Horizon — Your Island Can Grow!',
        apSpent: 0,
        resourceDelta: {},
        highlightZone: 'headland',
        mapMessage:
          'A New Horizon — Your Island Can Grow! Activate Land Expansion (+15% New Land) from My Island.',
      });
    }
  }, [state.pendingDayCompletion, showToast]);

  const resetWorld = useCallback(() => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);
    if (approvalEndTimerRef.current !== null) window.clearTimeout(approvalEndTimerRef.current);
    if (celebrationTimerRef.current !== null) window.clearTimeout(celebrationTimerRef.current);
    if (expansionNoticeTimerRef.current !== null)
      window.clearTimeout(expansionNoticeTimerRef.current);
    if (expansionCinematicTimerRef.current !== null)
      window.clearTimeout(expansionCinematicTimerRef.current);
    if (expansionGlowTimerRef.current !== null)
      window.clearTimeout(expansionGlowTimerRef.current);
    setActiveToast(null);
    setMapHighlight(null);
    setApprovalPulse(null);
    setPendingLeadershipCelebration(null);
    setExpansionCinematicActive(false);
    setExpansionGlowActive(false);
    setPendingExpansionNotice(null);
    clearStoredWorld();
    dispatch({ type: 'RESET_WORLD' });
  }, []);

  const totalXp = state.world?.progression.totalXp ?? 0;
  const level = useMemo(() => getArchitectLevelInfo(totalXp).level, [totalXp]);

  const value = useMemo<WorldContextValue>(
    () => ({
      world: state.world,
      totalXp,
      level,
      activeToast,
      mapHighlight,
      pendingDayCompletion: state.pendingDayCompletion,
      approvalPulse,
      pendingLeadershipCelebration,
      expansionCinematicActive,
      expansionGlowActive,
      pendingExpansionNotice,
      createWorld,
      runAction,
      placeBuilding,
      startResearch,
      setClothingColor,
      updateArchitectAppearance,
      markNeighborExplored,
      awardXp,
      assignVillageWork,
      setGatheringPriority,
      setConstructionPriority,
      setExplorationDirective,
      confirmLeadershipDecision,
      dismissLeadershipCelebration,
      activateLandExpansion,
      dismissExpansionNotice,
      collectGoldDeposit,
      upgradeBuildingWithGold,
      advanceDay,
      dismissDayCompletion,
      resetWorld,
      dismissToast,
      activateMapHighlightFromToast,
      clearMapHighlight,
    }),
    [
      state.world,
      totalXp,
      level,
      state.pendingDayCompletion,
      activeToast,
      mapHighlight,
      approvalPulse,
      pendingLeadershipCelebration,
      expansionCinematicActive,
      expansionGlowActive,
      pendingExpansionNotice,
      createWorld,
      runAction,
      placeBuilding,
      startResearch,
      setClothingColor,
      updateArchitectAppearance,
      markNeighborExplored,
      awardXp,
      assignVillageWork,
      setGatheringPriority,
      setConstructionPriority,
      setExplorationDirective,
      confirmLeadershipDecision,
      dismissLeadershipCelebration,
      activateLandExpansion,
      dismissExpansionNotice,
      collectGoldDeposit,
      upgradeBuildingWithGold,
      advanceDay,
      dismissDayCompletion,
      resetWorld,
      dismissToast,
      activateMapHighlightFromToast,
      clearMapHighlight,
    ]
  );

  return <WorldContext.Provider value={value}>{children}</WorldContext.Provider>;
}

export const GameProvider = WorldProvider;
