import { BookOpen, Calendar, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type {
  ArchitectAppearance,
  LeadershipJournalEntry,
  LeadershipTaskCategory,
} from '../../types';
import { cn, formatDayLabel } from '../../utilities';
import { Panel } from '../ui/Panel';
import { ArchitectIcon } from '../world/ArchitectIcon';

interface LeadershipJournalProps {
  entries: LeadershipJournalEntry[];
  clothingColorId: string;
  architect?: ArchitectAppearance;
}

const CATEGORY_LABELS: Record<LeadershipTaskCategory, string> = {
  work: 'Village Work',
  gathering: 'Gathering Priority',
  construction: 'Construction Plan',
  exploration: 'Exploration Directive',
  decision: 'Leadership Decision',
};

export function LeadershipJournal({
  entries,
  clothingColorId,
  architect,
}: LeadershipJournalProps) {
  const [filter, setFilter] = useState<'all' | LeadershipTaskCategory>('all');

  const filtered =
    filter === 'all'
      ? entries
      : entries.filter((entry) => entry.category === filter);

  return (
    <Panel tone="linen" className="space-y-5 min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[rgba(112,66,20,0.16)] pb-4">
        <div className="flex items-center gap-3 min-w-0">
          <ArchitectIcon
            clothingColorId={clothingColorId}
            metallicDetail={architect?.metallicDetail}
            headgearId={architect?.headgearId}
            size="sm"
          />
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-semibold text-[#030001]">
              The Architect’s Journal
            </h2>
            <p className="text-xs sm:text-sm text-[#5E574C]">
              Every decision leaves a mark on the world.
            </p>
          </div>
        </div>

        <span className="text-xs font-medium text-[#704214] tabular-nums inline-flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{entries.length} recorded {entries.length === 1 ? 'entry' : 'entries'}</span>
        </span>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            ['all', 'All Entries'],
            ['decision', 'Decisions'],
            ['work', 'Work'],
            ['gathering', 'Gathering'],
            ['construction', 'Construction'],
            ['exploration', 'Exploration'],
          ] as const
        ).map(([key, label]) => {
          const active = filter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={cn(
                'px-3 py-1.5 rounded-[8px] text-xs font-medium border transition-colors cursor-pointer min-h-[34px]',
                active
                  ? 'bg-[#01411C] text-[#F5F2E9] border-[#01411C]'
                  : 'bg-[#FAF8F2] text-[#3B352C] border-[rgba(112,66,20,0.18)] hover:border-[#7F5933]'
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[12px] border border-[rgba(112,66,20,0.16)] bg-[#FAF8F2] p-5 text-center space-y-1.5">
          <p className="font-display text-base font-semibold text-[#030001]">
            Pages Awaiting Your First Directive
          </p>
          <p className="text-xs text-[#5E574C] max-w-md mx-auto">
            Assign settler work, set gathering or exploration priorities, or confirm a leadership decision on The Architect’s Desk to inscribe this ledger.
          </p>
        </div>
      ) : (
        <ol className="space-y-3">
          {filtered.map((entry) => (
            <li
              key={entry.id}
              className="rounded-[12px] border border-[rgba(112,66,20,0.16)] bg-[#FAF8F2] p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#01411C] tabular-nums">
                    <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{formatDayLabel(entry.day)}</span>
                  </span>
                  <span className="text-[#52796F] font-medium">
                    · {CATEGORY_LABELS[entry.category]}
                  </span>
                </div>

                {entry.xpAwarded > 0 && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#704214] tabular-nums">
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    <span>+{entry.xpAwarded} XP</span>
                  </span>
                )}
              </div>

              <h3 className="font-display text-base sm:text-lg font-semibold text-[#030001]">
                {entry.title}
              </h3>
              <p className="text-xs text-[#5E574C]">{entry.description}</p>
              <p className="text-xs sm:text-sm font-medium text-[#01411C] pt-1 border-t border-[rgba(112,66,20,0.1)]">
                Outcome: {entry.outcome}
              </p>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}
