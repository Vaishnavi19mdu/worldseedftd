import { CheckCircle2, Compass, Lock, Sparkles } from 'lucide-react';
import {
  canActivateLandExpansion,
  getLandMetrics,
  isLandExpansionUnlocked,
} from '../../engine';
import type { WorldState } from '../../types';
import { cn } from '../../utilities';
import { Button } from '../ui/Button';

interface LandExpansionCardProps {
  world: WorldState;
  onActivate: () => void;
  compact?: boolean;
  className?: string;
}

export function LandExpansionCard({
  world,
  onActivate,
  compact = false,
  className,
}: LandExpansionCardProps) {
  const unlocked = isLandExpansionUnlocked(world);
  const canExpand = canActivateLandExpansion(world);
  const expanded = Boolean(world.landExpansion?.expanded);
  const metrics = getLandMetrics(world);

  // State 3: Already expanded
  if (expanded) {
    return (
      <div
        className={cn(
          'rounded-[14px] border border-[#2E8B57]/35 bg-[#C8D5B9]/35 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0',
          className
        )}
      >
        <div className="flex items-start gap-3 min-w-0">
          <CheckCircle2
            className="w-5 h-5 text-[#01411C] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-0.5 min-w-0">
            <p className="font-display text-base font-semibold text-[#01411C]">
              Land Expanded (+15%)
            </p>
            <p className="text-xs text-[#3B352C] tabular-nums">
              Eastern Shelf Active · {metrics.totalTiles} usable plots (
              {metrics.openBuildableTiles} open for building)
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-[#01411C] tabular-nums shrink-0">
          115% Island Surface
        </span>
      </div>
    );
  }

  // State 2: Day 3 completed — ready to activate
  if (unlocked && canExpand) {
    return (
      <div
        className={cn(
          'rounded-[14px] border-2 border-[#E1DE33] bg-[#F7D9BC]/65 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 min-w-0 shadow-[0_6px_18px_rgba(112,66,20,0.08)]',
          className
        )}
      >
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-[10px] bg-[#01411C] text-[#F5F2E9] inline-flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="space-y-1 min-w-0">
            <p className="font-display text-base sm:text-lg font-semibold text-[#030001]">
              A New Horizon — Your Island Can Grow!
            </p>
            <p className="text-xs text-[#3B352C]">
              {compact
                ? 'Unlock +15% new eastern terrain (+4 connected plots) with no AP cost.'
                : 'Surveyors have charted a fertile eastern coastal shelf (+15% New Land, +4 connected buildable plots) ready to emerge.'}
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          onClick={onActivate}
          className="shrink-0 w-full sm:w-auto"
        >
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Expand Island (+15% Land)</span>
        </Button>
      </div>
    );
  }

  // State 1: Locked preview before Day 3 is completed
  const currentDayDisplay = Math.min(3, world.day);
  return (
    <div
      className={cn(
        'rounded-[14px] border border-[rgba(112,66,20,0.18)] bg-[#FAF8F2] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0',
        className
      )}
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-9 h-9 rounded-[10px] border border-[rgba(112,66,20,0.2)] bg-[#E2DFD2]/65 text-[#704214] inline-flex items-center justify-center shrink-0">
          <Lock className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="space-y-0.5 min-w-0">
          <p className="font-display text-base font-semibold text-[#030001]">
            New Horizons Await
          </p>
          <p className="text-xs text-[#5E574C]">
            Additional eastern land (+15% usable terrain) becomes available after Day 3 is completed.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
        <span className="text-xs font-medium text-[#704214] tabular-nums">
          Day {currentDayDisplay} of 3 · {metrics.totalTiles} plots
        </span>
        <Button variant="secondary" disabled className="min-h-[38px] px-3 text-xs">
          <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Locked</span>
        </Button>
      </div>
    </div>
  );
}
