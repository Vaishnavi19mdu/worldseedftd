import { Check, ChevronLeft, ChevronRight, Compass, Lock } from 'lucide-react';
import { useRef } from 'react';
import type { AtlasMilestone } from '../../types';
import { cn, formatDayLabel } from '../../utilities';

interface MilestoneTimelineProps {
  milestones: AtlasMilestone[];
  selectedMilestoneId: string;
  onSelectMilestone: (milestone: AtlasMilestone) => void;
}

export function MilestoneTimeline({
  milestones,
  selectedMilestoneId,
  onSelectMilestone,
}: MilestoneTimelineProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const selectedIndex = milestones.findIndex((m) => m.id === selectedMilestoneId);
  const canPrev = selectedIndex > 0;
  const canNext = selectedIndex >= 0 && selectedIndex < milestones.length - 1;

  const stepMilestone = (delta: number) => {
    const nextIdx = Math.max(
      0,
      Math.min(milestones.length - 1, (selectedIndex === -1 ? 0 : selectedIndex) + delta)
    );
    const target = milestones[nextIdx];
    if (target) {
      onSelectMilestone(target);
      const container = scrollRef.current;
      const card = container?.querySelector<HTMLElement>(`[data-ms-id="${target.id}"]`);
      card?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  return (
    <div className="rounded-[14px] border border-[rgba(112,66,20,0.2)] bg-[#FAF8F2] p-3.5 sm:p-4 space-y-3 min-w-0 max-w-full overflow-hidden">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Compass className="w-4 h-4 text-[#01411C] shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="font-display text-sm sm:text-base font-semibold text-[#030001] truncate">
              Milestone Timeline
            </h3>
            <p className="text-[11px] text-[#5E574C] truncate">
              Select any recorded milestone to highlight its landmark and report
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => stepMilestone(-1)}
            disabled={!canPrev}
            aria-label="Previous milestone"
            className="w-8 h-8 rounded-[8px] border border-[rgba(112,66,20,0.2)] bg-[#F5F2E9] text-[#030001] inline-flex items-center justify-center hover:bg-[#E2DFD2] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => stepMilestone(1)}
            disabled={!canNext}
            aria-label="Next milestone"
            className="w-8 h-8 rounded-[8px] border border-[rgba(112,66,20,0.2)] bg-[#F5F2E9] text-[#030001] inline-flex items-center justify-center hover:bg-[#E2DFD2] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Bounded Horizontal Scroll Track */}
      <div
        ref={scrollRef}
        className="flex items-stretch gap-2.5 overflow-x-auto pb-1.5 snap-x snap-mandatory"
        role="listbox"
        aria-label="Civilization milestones"
      >
        {milestones.map((ms, idx) => {
          const isSelected = ms.id === selectedMilestoneId;
          const isAchieved = ms.status === 'achieved';

          return (
            <button
              key={ms.id}
              data-ms-id={ms.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => onSelectMilestone(ms)}
              className={cn(
                'snap-start shrink-0 w-[195px] sm:w-[215px] text-left rounded-[11px] border p-3 transition-colors cursor-pointer flex flex-col justify-between gap-2',
                isSelected
                  ? 'bg-[#01411C] text-[#F5F2E9] border-[#01411C] shadow-xs'
                  : isAchieved
                    ? 'bg-[#F5F2E9] text-[#030001] border-[rgba(112,66,20,0.2)] hover:border-[#01411C]'
                    : 'bg-[#FAF8F2] text-[#5E574C] border-dashed border-[rgba(112,66,20,0.28)] hover:border-[#704214]'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    'text-[10px] font-semibold uppercase tracking-wide tabular-nums',
                    isSelected
                      ? 'text-[#E1DE33]'
                      : isAchieved
                        ? 'text-[#52796F]'
                        : 'text-[#704214]'
                  )}
                >
                  {isAchieved && ms.dayAchieved
                    ? formatDayLabel(ms.dayAchieved)
                    : 'Uncharted'}
                </span>

                <span
                  className={cn(
                    'w-5 h-5 rounded-full inline-flex items-center justify-center text-[10px] font-bold shrink-0',
                    isSelected
                      ? 'bg-[#E1DE33] text-[#01411C]'
                      : isAchieved
                        ? 'bg-[#2E8B57]/18 text-[#01411C]'
                        : 'bg-[#E2DFD2] text-[#704214]'
                  )}
                >
                  {isAchieved ? (
                    <Check className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                  )}
                </span>
              </div>

              <div className="space-y-0.5">
                <p className="font-display text-xs sm:text-sm font-semibold leading-snug line-clamp-1">
                  {idx + 1}. {ms.title}
                </p>
                <p
                  className={cn(
                    'text-[11px] leading-snug line-clamp-2',
                    isSelected ? 'text-[#F5F2E9]/85' : 'text-[#5E574C]'
                  )}
                >
                  {ms.summary}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
