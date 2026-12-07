import { Check, Compass, Hammer, Sparkles, Trees } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ISLAND_ACTIONS } from '../../data';
import { canExecuteAction, getEffectiveActionDelta } from '../../engine';
import type { IslandActionDefinition, WorldState } from '../../types';
import { formatResourceSummary } from '../../utilities';
import { Button } from '../ui/Button';
import { Panel } from '../ui/Panel';

interface StewardshipActionsProps {
  world: WorldState;
  onRunAction: (action: IslandActionDefinition) => boolean;
}

function ActionAnimationVignette({ actionId }: { actionId: string }) {
  if (actionId === 'forage_grove') {
    return (
      <div className="rounded-[10px] border border-[#01411C]/20 bg-[#C8D5B9]/40 p-3 flex items-center gap-3 overflow-hidden">
        <svg width="72" height="36" viewBox="0 0 72 36" fill="none" aria-hidden="true" className="shrink-0">
          <path d="M4 32 H68" stroke="#7F5933" strokeWidth="2" strokeLinecap="round" />
          <path d="M52 30 L59 10 L66 30 Z" fill="#01411C" />
          <path d="M54 22 L59 8 L64 22 Z" fill="#2E8B57" />
          <g className="ws-action-walk">
            <path d="M16 28 L20 17 L24 28 Z" fill="#2E8B57" />
            <circle cx="20" cy="14" r="3" fill="#F7D9BC" />
            <rect x="23" y="21" width="6" height="5" rx="1" fill="#EAAB6F" />
          </g>
        </svg>
        <p className="text-xs font-medium text-[#01411C] min-w-0">
          Settlers carry cedar branches and berries back from the woods…
        </p>
      </div>
    );
  }
  if (actionId === 'gather_shorestone') {
    return (
      <div className="rounded-[10px] border border-[#704214]/20 bg-[#E2DFD2]/60 p-3 flex items-center gap-3 overflow-hidden">
        <svg width="72" height="36" viewBox="0 0 72 36" fill="none" aria-hidden="true" className="shrink-0">
          <path d="M4 32 H68" stroke="#704214" strokeWidth="2" strokeLinecap="round" />
          <polygon points="48,30 54,18 62,21 66,30" fill="#8F9779" />
          <g className="ws-action-walk">
            <path d="M16 28 L20 17 L24 28 Z" fill="#704214" />
            <circle cx="20" cy="14" r="3" fill="#F7D9BC" />
            <circle cx="26" cy="25" r="3.5" fill="#8F9779" />
          </g>
        </svg>
        <p className="text-xs font-medium text-[#704214] min-w-0">
          Hauling tide-washed boulders from the outer headland…
        </p>
      </div>
    );
  }
  if (actionId === 'chart_strait') {
    return (
      <div className="rounded-[10px] border border-[#52796F]/25 bg-[#A9C7D8]/35 p-3 flex items-center gap-3 overflow-hidden">
        <svg width="72" height="36" viewBox="0 0 72 36" fill="none" aria-hidden="true" className="shrink-0">
          <path d="M4 29 Q20 25 36 29 T68 29" stroke="#52796F" strokeWidth="1.6" fill="none" />
          <g className="ws-action-sail">
            <path d="M10 25 Q22 31 34 25 L31 21 H13 Z" fill="#7F5933" />
            <line x1="22" y1="21" x2="22" y2="8" stroke="#704214" strokeWidth="1.4" />
            <path d="M22 8 L31 16 L22 18 Z" fill="#F5F2E9" />
            <circle cx="14" cy="19" r="2.2" fill="#E1DE33" />
          </g>
        </svg>
        <p className="text-xs font-medium text-[#01411C] min-w-0">
          A lantern skiff glides across the neighboring strait…
        </p>
      </div>
    );
  }
  return (
    <div className="rounded-[10px] border border-[#704214]/20 bg-[#F7D9BC]/45 p-3 flex items-center gap-3 overflow-hidden">
      <svg width="72" height="36" viewBox="0 0 72 36" fill="none" aria-hidden="true" className="shrink-0">
        <rect x="27" y="16" width="18" height="14" rx="1.5" fill="#F5F2E9" stroke="#704214" strokeWidth="1.2" />
        <path d="M24 17 L36 7 L48 17 Z" fill="#D9795B" stroke="#704214" strokeWidth="1.2" />
        <circle cx="18" cy="24" r="3" fill="#2E8B57" />
        <circle cx="54" cy="24" r="3" fill="#EAAB6F" />
      </svg>
      <p className="text-xs font-medium text-[#704214] min-w-0">
        Settlers gather with warm tea around the central hearth…
      </p>
    </div>
  );
}

const ACTION_ICONS = {
  forage_grove: Trees,
  gather_shorestone: Hammer,
  tending_circle: Sparkles,
  chart_strait: Compass,
} as const;

export function StewardshipActions({ world, onRunAction }: StewardshipActionsProps) {
  const [recentActionId, setRecentActionId] = useState<string | null>(null);
  const animTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (animTimerRef.current !== null) {
        window.clearTimeout(animTimerRef.current);
      }
    };
  }, []);

  const handleRun = (action: IslandActionDefinition) => {
    const executed = onRunAction(action);
    if (!executed) return;

    setRecentActionId(action.id);
    if (animTimerRef.current !== null) {
      window.clearTimeout(animTimerRef.current);
    }
    animTimerRef.current = window.setTimeout(() => {
      setRecentActionId(null);
    }, 3400);
  };

  return (
    <Panel className="space-y-4 min-w-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-semibold text-[#030001]">
            Daily Stewardship Actions
          </h2>
          <p className="text-xs text-[#5E574C]">
            Each chore may be directed once per day and resets each morning.
          </p>
          {world.leadership && (
            <p className="text-[11px] font-medium text-[#01411C] mt-1">
              Architect focus: +1 bonus {world.leadership.gatheringPriority} when gathering · {world.leadership.explorationDirection.replace('_', ' ')}
            </p>
          )}
        </div>
        <span className="text-xs font-semibold text-[#01411C] tabular-nums shrink-0">
          {world.energy}/{world.maxEnergy} AP left
        </span>
      </div>

      {recentActionId && <ActionAnimationVignette actionId={recentActionId} />}

      <div className="divide-y divide-[rgba(112,66,20,0.12)]">
        {ISLAND_ACTIONS.map((action) => {
          const check = canExecuteAction(world, action);
          const doneToday = world.completedActionsToday.includes(action.id);
          const effectiveDelta = getEffectiveActionDelta(world, action);
          const Icon =
            ACTION_ICONS[action.id as keyof typeof ACTION_ICONS] ?? Sparkles;

          return (
            <div
              key={action.id}
              className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-[#2E8B57] shrink-0" aria-hidden="true" />
                  <p className="text-sm font-semibold text-[#030001] break-words">
                    {action.label}
                  </p>
                </div>
                <p className="text-xs text-[#3B352C] break-words">{action.summary}</p>
                <p className="text-xs text-[#52796F] tabular-nums break-words">
                  Cost: {action.energyCost} AP · Gain:{' '}
                  {formatResourceSummary(effectiveDelta)}
                </p>
              </div>

              <Button
                variant={doneToday ? 'secondary' : 'primary'}
                disabled={!check.allowed}
                onClick={() => handleRun(action)}
                className="self-start sm:self-center shrink-0"
              >
                {doneToday ? (
                  <>
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Done Today</span>
                  </>
                ) : (
                  <span>Run Action</span>
                )}
              </Button>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

