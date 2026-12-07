import { History } from 'lucide-react';
import type { ActionLogItem } from '../../types';
import { formatDayLabel, formatResourceSummary } from '../../utilities';
import { Panel } from '../ui/Panel';

export function ActionHistory({
  entries,
  currentDay,
}: {
  entries: ActionLogItem[];
  currentDay: number;
}) {
  return (
    <Panel className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#030001]">
            Daily Activity History
          </h2>
          <p className="text-xs text-[#5E574C]">
            Persistent record of stewardship, building, and research on the island.
          </p>
        </div>
        <History className="w-4 h-4 text-[#704214] shrink-0" aria-hidden="true" />
      </div>

      {entries.length === 0 ? (
        <p className="text-xs text-[#5E574C] py-2">
          No actions recorded yet today ({formatDayLabel(currentDay)}). Direct a stewardship chore or place a building above.
        </p>
      ) : (
        <ul className="divide-y divide-[rgba(112,66,20,0.1)] max-h-[260px] overflow-y-auto pr-1">
          {entries.slice(0, 12).map((item) => {
            const deltaLabel = item.resourceDelta
              ? formatResourceSummary(item.resourceDelta)
              : '';
            return (
              <li key={item.id} className="py-2.5 first:pt-1 last:pb-1 space-y-0.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-semibold text-[#030001]">
                    {item.label}
                  </p>
                  <span className="text-[11px] text-[#52796F] tabular-nums shrink-0">
                    {formatDayLabel(item.day)}
                    {typeof item.apSpent === 'number' ? ` · ${item.apSpent} AP` : ''}
                  </span>
                </div>
                <p className="text-xs text-[#3B352C]">{item.summary}</p>
                {deltaLabel && (
                  <p className="text-[11px] font-medium text-[#704214] tabular-nums">
                    {deltaLabel}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
