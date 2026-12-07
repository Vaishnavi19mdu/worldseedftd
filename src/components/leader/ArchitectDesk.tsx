import {
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Hammer,
  Minus,
  Pickaxe,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  ARCHIPELAGO_ISLANDS,
  CONSTRUCTION_PRIORITIES,
  EXPLORATION_DIRECTIONS,
  GATHERING_PRIORITIES,
  getArchitectMetallicSpec,
  LEADERSHIP_DECISIONS,
  WORK_ROLE_SPECS,
} from '../../data';
import { canConfirmLeadershipDecision, sumWorkAllocations } from '../../engine';
import type {
  ConstructionPriority,
  ExplorationDirection,
  GatheringPriority,
  WorkAssignmentCounts,
  WorkAssignmentRole,
  WorldState,
} from '../../types';
import { cn } from '../../utilities';
import { Button } from '../ui/Button';
import { Panel } from '../ui/Panel';

interface ArchitectDeskProps {
  world: WorldState;
  onAssignWork: (allocations: WorkAssignmentCounts) => boolean;
  onSetGatheringPriority: (priority: GatheringPriority) => boolean;
  onSetConstructionPriority: (priority: ConstructionPriority) => boolean;
  onSetExplorationDirective: (
    direction: ExplorationDirection,
    targetIslandId: string
  ) => boolean;
  onConfirmDecision: (decisionId: string, optionId: string) => boolean;
}

type TaskPanelKey = 'work' | 'gathering' | 'construction' | 'exploration';

export function ArchitectDesk({
  world,
  onAssignWork,
  onSetGatheringPriority,
  onSetConstructionPriority,
  onSetExplorationDirective,
  onConfirmDecision,
}: ArchitectDeskProps) {
  const leadership = world.leadership;
  const metal = getArchitectMetallicSpec(world.architect?.metallicDetail);

  const [expandedTask, setExpandedTask] = useState<TaskPanelKey | null>('work');
  const [draftAlloc, setDraftAlloc] = useState<WorkAssignmentCounts>(
    leadership.workAllocations
  );
  const [draftGathering, setDraftGathering] = useState<GatheringPriority>(
    leadership.gatheringPriority
  );
  const [draftConstruction, setDraftConstruction] = useState<ConstructionPriority>(
    leadership.constructionPriority
  );
  const [draftExploreDir, setDraftExploreDir] = useState<ExplorationDirection>(
    leadership.explorationDirection
  );
  const [draftTargetIslandId, setDraftTargetIslandId] = useState<string>(
    leadership.targetIslandId
  );

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({
    food_distribution: leadership.foodPolicy,
    village_gathering: 'hearth_circle',
    community_organization: 'apprentice_pairing',
  });

  useEffect(() => {
    setDraftAlloc(world.leadership.workAllocations);
    setDraftGathering(world.leadership.gatheringPriority);
    setDraftConstruction(world.leadership.constructionPriority);
    setDraftExploreDir(world.leadership.explorationDirection);
    setDraftTargetIslandId(world.leadership.targetIslandId);
  }, [world.leadership]);

  const totalAllocated = sumWorkAllocations(draftAlloc);
  const availableVillagers = Math.max(0, world.population - totalAllocated);

  const adjustRole = (role: WorkAssignmentRole, delta: number) => {
    setDraftAlloc((prev) => {
      const nextVal = prev[role] + delta;
      if (nextVal < 0) return prev;
      const nextTotal = sumWorkAllocations(prev) + delta;
      if (nextTotal > world.population) return prev;
      return { ...prev, [role]: nextVal };
    });
  };

  const neighborTargets = ARCHIPELAGO_ISLANDS.filter((isl) => isl.kind === 'neighbor');
  const workRewardedToday = leadership.completedTaskKeys.includes(
    `leadership:work:day-${world.day}`
  );
  const gatherRewardedToday = leadership.completedTaskKeys.includes(
    `leadership:gathering:day-${world.day}`
  );
  const buildRewardedToday = leadership.completedTaskKeys.includes(
    `leadership:construction:day-${world.day}`
  );
  const exploreRewardedToday = leadership.completedTaskKeys.includes(
    `leadership:exploration:day-${world.day}`
  );

  const activeGatheringLabel =
    GATHERING_PRIORITIES.find((g) => g.id === leadership.gatheringPriority)?.label ??
    'Timber';
  const activeConstructionLabel =
    CONSTRUCTION_PRIORITIES.find((c) => c.id === leadership.constructionPriority)?.label ??
    'Farm Expansion';
  const activeExploreTarget =
    neighborTargets.find((n) => n.id === leadership.targetIslandId)?.name ??
    'Bramble Cay';

  const tasksMeta: Array<{
    key: TaskPanelKey;
    title: string;
    description: string;
    status: string;
    completed: boolean;
    xpLabel: string;
    icon: typeof Users;
    actionLabel: string;
  }> = [
    {
      key: 'work',
      title: 'Organize Village Work',
      description: 'Assign settlers across farming, gathering, building, scouting, and commons.',
      status: `${sumWorkAllocations(leadership.workAllocations)}/${world.population} settlers assigned`,
      completed: workRewardedToday,
      xpLabel: '+20 XP',
      icon: Users,
      actionLabel: 'Assign Crew',
    },
    {
      key: 'gathering',
      title: 'Set Gathering Priorities',
      description: 'Direct island crews toward extra Timber, Stone, or Grain yield.',
      status: `Focus: ${activeGatheringLabel}`,
      completed: gatherRewardedToday,
      xpLabel: '+15 XP',
      icon: Pickaxe,
      actionLabel: 'Choose Focus',
    },
    {
      key: 'construction',
      title: 'Review Construction Priorities',
      description: 'Highlight key settlement blueprints for your builders.',
      status: `Plan: ${activeConstructionLabel}`,
      completed: buildRewardedToday,
      xpLabel: '+15 XP',
      icon: Hammer,
      actionLabel: 'Set Plan',
    },
    {
      key: 'exploration',
      title: 'Plan Exploration',
      description: 'Pick scouting focus and target horizon across the archipelago.',
      status: `Horizon: ${activeExploreTarget}`,
      completed: exploreRewardedToday,
      xpLabel: '+20 XP',
      icon: Compass,
      actionLabel: 'Set Course',
    },
  ];

  const toggleTask = (key: TaskPanelKey) => {
    setExpandedTask((prev) => (prev === key ? null : key));
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* SECTION 1 — Today's Tasks */}
      <Panel className="space-y-4 min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[rgba(112,66,20,0.14)] pb-3">
          <div>
            <p className="text-xs font-medium text-[#52796F] font-ui">
              Section 1 · Daily Leadership
            </p>
            <h2 className="font-display text-xl font-semibold text-[#030001]">
              Today’s Tasks
            </h2>
          </div>
          <span
            className="text-xs font-medium tabular-nums"
            style={{ color: metal.strokeHex }}
          >
            {
              [workRewardedToday, gatherRewardedToday, buildRewardedToday, exploreRewardedToday].filter(
                Boolean
              ).length
            }
            /4 confirmed today
          </span>
        </div>

        <div className="space-y-2.5">
          {tasksMeta.map((task) => {
            const Icon = task.icon;
            const isOpen = expandedTask === task.key;

            return (
              <div
                key={task.key}
                className={cn(
                  'rounded-[12px] border transition-colors overflow-hidden',
                  isOpen
                    ? 'border-[#01411C]/45 bg-[#FAF8F2]'
                    : 'border-[rgba(112,66,20,0.16)] bg-[#F5F2E9]/70'
                )}
              >
                {/* Compact Task Header Row */}
                <div className="p-3.5 sm:px-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span
                      className={cn(
                        'w-9 h-9 rounded-[9px] border inline-flex items-center justify-center shrink-0 mt-0.5',
                        task.completed
                          ? 'bg-[#01411C] text-[#F5F2E9] border-[#01411C]'
                          : 'bg-[#FAF8F2] text-[#01411C] border-[rgba(112,66,20,0.2)]'
                      )}
                    >
                      {task.completed ? (
                        <Check className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>

                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-semibold text-[#030001]">
                          {task.title}
                        </h3>
                        <span className="text-[11px] font-medium text-[#52796F]">
                          {task.completed ? '· Confirmed Today' : `· ${task.xpLabel}`}
                        </span>
                      </div>
                      <p className="text-xs text-[#5E574C]">{task.description}</p>
                      <p className="text-[11px] font-medium text-[#01411C]">{task.status}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleTask(task.key)}
                    aria-expanded={isOpen}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-[9px] border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors shrink-0 min-h-[36px]',
                      isOpen
                        ? 'bg-[#01411C] text-[#F5F2E9] border-[#01411C]'
                        : 'bg-[#FAF8F2] text-[#030001] border-[rgba(112,66,20,0.22)] hover:border-[#01411C]'
                    )}
                  >
                    <span>{isOpen ? 'Close' : task.actionLabel}</span>
                    {isOpen ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {/* Expanded Task Control Panel */}
                {isOpen && (
                  <div className="px-3.5 sm:px-4 pb-4 pt-3 border-t border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] space-y-3">
                    {task.key === 'work' && (
                      <>
                        <div className="flex items-center justify-between text-xs text-[#3B352C] bg-[#F5F2E9] rounded-[9px] px-3 py-2 border border-[rgba(112,66,20,0.12)]">
                          <span>Unassigned settlers resting near the hearth:</span>
                          <span className="font-semibold text-[#01411C] tabular-nums">
                            {availableVillagers} available
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {WORK_ROLE_SPECS.map((role) => {
                            const count = draftAlloc[role.id];
                            return (
                              <div
                                key={role.id}
                                className="rounded-[10px] border border-[rgba(112,66,20,0.14)] bg-[#F5F2E9]/65 p-3 flex items-center justify-between gap-3"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[#030001]">
                                    {role.label}
                                  </p>
                                  <p className="text-[11px] text-[#5E574C] leading-snug">
                                    {role.zoneHint}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => adjustRole(role.id, -1)}
                                    disabled={count <= 0}
                                    aria-label={`Remove one settler from ${role.label}`}
                                    className="w-8 h-8 rounded-[7px] border border-[rgba(112,66,20,0.22)] bg-[#FAF8F2] text-[#030001] inline-flex items-center justify-center hover:bg-[#E2DFD2] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                                  >
                                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                  <span className="w-6 text-center font-semibold text-sm text-[#01411C] tabular-nums">
                                    {count}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => adjustRole(role.id, 1)}
                                    disabled={availableVillagers <= 0}
                                    aria-label={`Assign one settler to ${role.label}`}
                                    className="w-8 h-8 rounded-[7px] border border-[rgba(112,66,20,0.22)] bg-[#FAF8F2] text-[#030001] inline-flex items-center justify-center hover:bg-[#E2DFD2] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                                  >
                                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <Button onClick={() => onAssignWork(draftAlloc)}>
                          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>
                            {workRewardedToday
                              ? 'Update Crew Assignments'
                              : 'Confirm Village Work (+20 XP)'}
                          </span>
                        </Button>
                      </>
                    )}

                    {task.key === 'gathering' && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {GATHERING_PRIORITIES.map((item) => {
                            const active = draftGathering === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setDraftGathering(item.id)}
                                className={cn(
                                  'text-left rounded-[10px] p-3 border transition-colors cursor-pointer space-y-1',
                                  active
                                    ? 'bg-[#C8D5B9]/45 border-[#01411C]'
                                    : 'bg-[#F5F2E9] border-[rgba(112,66,20,0.16)] hover:border-[#7F5933]'
                                )}
                              >
                                <p className="font-display text-sm font-semibold text-[#030001]">
                                  {item.label}
                                </p>
                                <p className="text-[11px] text-[#3B352C] leading-snug">
                                  {item.effectSummary}
                                </p>
                              </button>
                            );
                          })}
                        </div>

                        <Button onClick={() => onSetGatheringPriority(draftGathering)}>
                          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>
                            {gatherRewardedToday
                              ? 'Update Gathering Focus'
                              : 'Confirm Gathering Priority (+15 XP)'}
                          </span>
                        </Button>
                      </>
                    )}

                    {task.key === 'construction' && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {CONSTRUCTION_PRIORITIES.map((item) => {
                            const active = draftConstruction === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setDraftConstruction(item.id)}
                                className={cn(
                                  'text-left rounded-[10px] p-3 border transition-colors cursor-pointer space-y-1',
                                  active
                                    ? 'bg-[#C8D5B9]/45 border-[#01411C]'
                                    : 'bg-[#F5F2E9] border-[rgba(112,66,20,0.16)] hover:border-[#7F5933]'
                                )}
                              >
                                <p className="font-display text-sm font-semibold text-[#030001]">
                                  {item.label}
                                </p>
                                <p className="text-[11px] text-[#3B352C] leading-snug">
                                  {item.effectSummary}
                                </p>
                              </button>
                            );
                          })}
                        </div>

                        <Button onClick={() => onSetConstructionPriority(draftConstruction)}>
                          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>
                            {buildRewardedToday
                              ? 'Update Construction Plan'
                              : 'Confirm Construction Plan (+15 XP)'}
                          </span>
                        </Button>
                      </>
                    )}

                    {task.key === 'exploration' && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {EXPLORATION_DIRECTIONS.map((item) => {
                            const active = draftExploreDir === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setDraftExploreDir(item.id)}
                                className={cn(
                                  'text-left rounded-[10px] p-3 border transition-colors cursor-pointer space-y-1',
                                  active
                                    ? 'bg-[#C8D5B9]/45 border-[#01411C]'
                                    : 'bg-[#F5F2E9] border-[rgba(112,66,20,0.16)] hover:border-[#7F5933]'
                                )}
                              >
                                <p className="font-display text-sm font-semibold text-[#030001]">
                                  {item.label}
                                </p>
                                <p className="text-[11px] text-[#3B352C] leading-snug">
                                  {item.effectSummary}
                                </p>
                              </button>
                            );
                          })}
                        </div>

                        <label className="block space-y-1 max-w-sm">
                          <span className="text-xs font-medium text-[#3B352C]">
                            Target Archipelago Horizon
                          </span>
                          <select
                            value={draftTargetIslandId}
                            onChange={(e) => setDraftTargetIslandId(e.target.value)}
                            className="w-full rounded-[10px] border border-[rgba(112,66,20,0.22)] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#030001] focus:border-[#01411C] focus:outline-none"
                          >
                            {neighborTargets.map((isl) => {
                              const charted =
                                world.environmentEffects.exploredNeighborIds.includes(isl.id);
                              return (
                                <option key={isl.id} value={isl.id}>
                                  {isl.name} ({charted ? 'Charted' : 'Uncharted Frontier'})
                                </option>
                              );
                            })}
                          </select>
                        </label>

                        <Button
                          onClick={() =>
                            onSetExplorationDirective(draftExploreDir, draftTargetIslandId)
                          }
                        >
                          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>
                            {exploreRewardedToday
                              ? 'Update Exploration Course'
                              : 'Confirm Exploration Plan (+20 XP)'}
                          </span>
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Panel>

      {/* SECTION 2 — Decisions Awaiting You */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#52796F] font-ui">
              Section 2 · Council Table
            </p>
            <h2 className="font-display text-xl font-semibold text-[#030001]">
              Decisions Awaiting You
            </h2>
          </div>
          <span className="text-xs font-medium text-[#704214] tabular-nums">
            {leadership.completedDecisionIdsToday.length}/{LEADERSHIP_DECISIONS.length} decided today
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {LEADERSHIP_DECISIONS.map((decision) => {
            const doneToday = leadership.completedDecisionIdsToday.includes(decision.id);
            const activeOptId = selectedOptions[decision.id] ?? decision.options[0].id;
            const check = canConfirmLeadershipDecision(world, decision.id, activeOptId);

            return (
              <Panel
                key={decision.id}
                tone="sand"
                className="flex flex-col justify-between gap-4 min-w-0"
              >
                <div className="space-y-3 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-medium text-[#704214] font-ui">
                        {decision.subtitle}
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#030001]">
                        {decision.title}
                      </h3>
                    </div>
                    <span className="text-xs font-semibold text-[#01411C] tabular-nums inline-flex items-center gap-1 shrink-0">
                      <Sparkles className="w-3.5 h-3.5 text-[#704214]" aria-hidden="true" />
                      <span>+{decision.xpReward} XP</span>
                    </span>
                  </div>

                  <p className="text-xs text-[#3B352C] leading-relaxed">
                    {decision.description}
                  </p>

                  <div className="space-y-2">
                    {decision.options.map((opt) => {
                      const selected = activeOptId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={doneToday}
                          onClick={() =>
                            setSelectedOptions((prev) => ({
                              ...prev,
                              [decision.id]: opt.id,
                            }))
                          }
                          className={cn(
                            'w-full text-left rounded-[10px] p-3 border transition-colors space-y-1',
                            doneToday ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer',
                            selected
                              ? 'bg-[#F5F2E9] border-[#01411C] ring-1 ring-[#01411C]/25'
                              : 'bg-[#FAF8F2]/85 border-[rgba(112,66,20,0.16)] hover:border-[#7F5933]'
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-ui text-xs font-semibold text-[#030001]">
                              {opt.label}
                            </span>
                            {opt.apCost > 0 && (
                              <span className="text-[10px] font-semibold text-[#704214] shrink-0">
                                {opt.apCost} AP
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#3B352C] leading-snug">
                            {opt.consequenceSummary}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Button
                  disabled={!check.allowed}
                  onClick={() => onConfirmDecision(decision.id, activeOptId)}
                  className="w-full"
                >
                  {doneToday ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Confirmed Today</span>
                    </>
                  ) : check.allowed ? (
                    <span>Confirm Decision</span>
                  ) : (
                    <span>{check.reason}</span>
                  )}
                </Button>
              </Panel>
            );
          })}
        </div>
      </div>
    </div>
  );
}
