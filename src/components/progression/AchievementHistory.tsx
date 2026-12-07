import { Award, BookOpen, Compass, Hammer, Sprout, Sun } from 'lucide-react';
import type { AchievementKind, AchievementRecord } from '../../types';
import { formatDayLabel } from '../../utilities';

interface AchievementHistoryProps {
  achievements: AchievementRecord[];
}

function getKindMeta(kind: AchievementKind) {
  switch (kind) {
    case 'discovery':
      return { label: 'Exploration', Icon: Compass, color: 'text-[#52796F]' };
    case 'research':
      return { label: 'Research', Icon: BookOpen, color: 'text-[#01411C]' };
    case 'farm':
      return { label: 'Farming', Icon: Sprout, color: 'text-[#2E8B57]' };
    case 'building':
      return { label: 'Structure', Icon: Hammer, color: 'text-[#7F5933]' };
    case 'level':
    case 'milestone':
      return { label: 'Milestone', Icon: Award, color: 'text-[#704214]' };
    case 'day':
    case 'action':
    default:
      return { label: 'Stewardship', Icon: Sun, color: 'text-[#52796F]' };
  }
}

export function AchievementHistory({ achievements }: AchievementHistoryProps) {
  if (achievements.length === 0) {
    return (
      <div className="rounded-[10px] border border-[rgba(112,66,20,0.14)] bg-[#F5F2E9] p-3.5 text-xs text-[#5E574C]">
        Complete stewardship actions, raise structures, chart islands, or advance a day to record achievements here.
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
      {achievements.map((item) => {
        const meta = getKindMeta(item.kind);
        const Icon = meta.Icon;
        return (
          <div
            key={item.id}
            className="rounded-[10px] border border-[rgba(112,66,20,0.14)] bg-[#F5F2E9] px-3 py-2.5 flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <Icon
                className={`w-4 h-4 shrink-0 mt-0.5 ${meta.color}`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#030001] truncate">
                  {item.title}
                </p>
                <p className="text-[11px] text-[#5E574C] leading-snug">
                  {item.description}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              {item.xp > 0 && (
                <p className="text-xs font-semibold text-[#01411C] tabular-nums">
                  +{item.xp} XP
                </p>
              )}
              <p className="text-[10px] text-[#704214] tabular-nums">
                {formatDayLabel(item.day)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
