import { Award } from 'lucide-react';
import { getArchitectLevelInfo } from '../../engine';
import { cn } from '../../utilities';
import { XPDisplay } from './XPDisplay';

interface ArchitectLevelProps {
  totalXp: number;
  compact?: boolean;
  className?: string;
}

export function ArchitectLevel({
  totalXp,
  compact = false,
  className,
}: ArchitectLevelProps) {
  const info = getArchitectLevelInfo(totalXp);

  if (compact) {
    return (
      <div className={cn('space-y-1.5', className)}>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#01411C]">
            <Award className="w-3.5 h-3.5 text-[#704214] shrink-0" aria-hidden="true" />
            <span className="tabular-nums">Lv. {info.level}</span>
            <span className="font-normal text-[#5E574C] truncate">{info.title}</span>
          </span>
          <XPDisplay totalXp={info.totalXp} className="text-[11px]" />
        </div>
        <div
          className="h-1.5 w-full rounded-full bg-[#E2DFD2] overflow-hidden"
          role="progressbar"
          aria-valuenow={info.progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Architect Level ${info.level} progress`}
        >
          <div
            className="h-full bg-[#2E8B57] transition-[width] duration-300"
            style={{ width: `${info.progressPercent}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'rounded-[12px] border border-[rgba(112,66,20,0.16)] bg-[#FAF8F2] p-3.5 space-y-2',
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-[8px] bg-[#01411C] text-[#F5F2E9] inline-flex items-center justify-center font-display font-bold text-sm tabular-nums shrink-0">
            {info.level}
          </span>
          <div>
            <p className="text-[11px] font-medium text-[#52796F]">Architect Rank</p>
            <p className="font-display text-base font-semibold text-[#030001]">
              {info.title}
            </p>
          </div>
        </div>
        <div className="text-right">
          <XPDisplay totalXp={info.totalXp} />
          <p className="text-[11px] text-[#5E574C] tabular-nums">
            {info.nextLevelXp !== null
              ? `${info.nextLevelXp - info.totalXp} XP to Lv. ${info.level + 1}`
              : 'Max Rank Achieved'}
          </p>
        </div>
      </div>

      <div
        className="h-2 w-full rounded-full bg-[#E2DFD2] overflow-hidden"
        role="progressbar"
        aria-valuenow={info.progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Architect Level ${info.level} progress`}
      >
        <div
          className="h-full bg-[#2E8B57] transition-[width] duration-500"
          style={{ width: `${info.progressPercent}%` }}
        />
      </div>

      <p className="text-xs text-[#5E574C] leading-relaxed">{info.benefitNote}</p>
    </div>
  );
}
