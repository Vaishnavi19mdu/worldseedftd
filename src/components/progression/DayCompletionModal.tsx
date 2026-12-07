import { Award, CheckCircle2, Sparkles, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getArchitectLevelInfo } from '../../engine';
import type { DayCompletionSummary } from '../../types';
import { useAudio } from '../audio/AudioProvider';
import { Button } from '../ui/Button';

interface DayCompletionModalProps {
  summary: DayCompletionSummary | null;
  worldName: string;
  onContinue: () => void;
}

export function DayCompletionModal({
  summary,
  worldName,
  onContinue,
}: DayCompletionModalProps) {
  const { playCue } = useAudio();
  const [displayXpEarned, setDisplayXpEarned] = useState(0);
  const [displayTotalXp, setDisplayTotalXp] = useState(0);
  const playedSummaryKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!summary) return;
    const key = `${summary.completedDay}-${summary.newTotalXp}`;
    if (playedSummaryKeyRef.current !== key) {
      playedSummaryKeyRef.current = key;
      playCue(summary.leveledUp ? 'level-up' : 'day-complete');
    }
  }, [summary, playCue]);

  useEffect(() => {
    if (!summary) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplayXpEarned(summary.xpEarned);
      setDisplayTotalXp(summary.newTotalXp);
      return;
    }

    let rafId = 0;
    const durationMs = 760;
    const startMs = performance.now();

    const step = (nowMs: number) => {
      const progress = Math.min(1, (nowMs - startMs) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayXpEarned(Math.round(summary.xpEarned * eased));
      setDisplayTotalXp(
        Math.round(
          summary.previousTotalXp +
            (summary.newTotalXp - summary.previousTotalXp) * eased
        )
      );
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    setDisplayXpEarned(0);
    setDisplayTotalXp(summary.previousTotalXp);
    rafId = window.requestAnimationFrame(step);

    return () => window.cancelAnimationFrame(rafId);
  }, [summary]);

  useEffect(() => {
    if (!summary) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onContinue();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [summary, onContinue]);

  if (!summary) return null;

  const animatedLevelInfo = getArchitectLevelInfo(displayTotalXp);
  const finalLevelInfo = getArchitectLevelInfo(summary.newTotalXp);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030001]/48"
      role="dialog"
      aria-modal="true"
      aria-labelledby="day-complete-heading"
    >
      <div className="ws-modal-enter w-full max-w-lg rounded-[18px] border-2 border-[#704214]/45 bg-[#F5F2E9] shadow-[0_24px_56px_rgba(3,0,1,0.28)] overflow-hidden">
        {/* Parchment Crown Header */}
        <div className="px-6 py-5 bg-[#FAF8F2] border-b border-[rgba(112,66,20,0.16)] flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#52796F] font-ui inline-flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-[#704214] shrink-0" aria-hidden="true" />
              <span>{worldName} · Stewardship Complete</span>
            </p>
            <h2
              id="day-complete-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#01411C]"
            >
              Day {summary.completedDay} Completed
            </h2>
            <p className="text-xs sm:text-sm text-[#3B352C]">
              Your civilization has grown a little more. A new day awaits, Architect.
            </p>
          </div>

          <div className="relative rounded-[12px] border border-[#2E8B57]/30 bg-[#C8D5B9]/40 px-4 py-2 text-right shrink-0">
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              className="ws-seed-sparkle absolute -top-2 -left-2 pointer-events-none"
            >
              <path
                d="M10 2 L11.8 8.2 L18 10 L11.8 11.8 L10 18 L8.2 11.8 L2 10 L8.2 8.2 Z"
                fill="#E1DE33"
                stroke="#704214"
                strokeWidth="0.9"
              />
            </svg>
            <p className="text-[11px] font-medium text-[#52796F]">XP Earned</p>
            <p className="font-display text-2xl font-bold text-[#01411C] tabular-nums">
              +{displayXpEarned}
            </p>
          </div>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Level Up Celebration Banner */}
          {summary.leveledUp && (
            <div className="rounded-[12px] border-2 border-[#E1DE33] bg-[#F7D9BC]/70 p-3.5 flex items-start gap-3">
              <Award
                className="w-6 h-6 text-[#704214] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p className="text-xs font-bold uppercase tracking-wide text-[#704214]">
                  Architect Rank Advanced!
                </p>
                <p className="font-display text-lg font-semibold text-[#030001]">
                  Level {finalLevelInfo.level} · {finalLevelInfo.title}
                </p>
                {summary.levelBenefitNote && (
                  <p className="text-xs text-[#3B352C]">{summary.levelBenefitNote}</p>
                )}
              </div>
            </div>
          )}

          {/* Animated Level Progress Bar */}
          <div className="rounded-[12px] border border-[rgba(112,66,20,0.16)] bg-[#FAF8F2] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#030001]">
                Level {animatedLevelInfo.level} · {animatedLevelInfo.title}
              </span>
              <span className="font-semibold text-[#704214] tabular-nums">
                {displayTotalXp.toLocaleString()} XP
                {finalLevelInfo.nextLevelXp !== null
                  ? ` / ${finalLevelInfo.nextLevelXp.toLocaleString()}`
                  : ' (Max)'}
              </span>
            </div>

            <div
              className="h-2.5 w-full rounded-full bg-[#E2DFD2] overflow-hidden"
              role="progressbar"
              aria-valuenow={animatedLevelInfo.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Architect XP level progress"
            >
              <div
                className="h-full bg-[#2E8B57] transition-[width] duration-150"
                style={{ width: `${animatedLevelInfo.progressPercent}%` }}
              />
            </div>
          </div>

          {/* XP Breakdown Grid */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#5E574C] font-ui">
              Daily Achievement Breakdown
            </p>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-[10px] border border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] p-2.5">
                <p className="text-[11px] text-[#5E574C]">Stewardship</p>
                <p className="font-display text-lg font-bold text-[#01411C] tabular-nums">
                  +{summary.breakdown.stewardship}
                </p>
              </div>
              <div className="rounded-[10px] border border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] p-2.5">
                <p className="text-[11px] text-[#5E574C]">Civilization</p>
                <p className="font-display text-lg font-bold text-[#01411C] tabular-nums">
                  +{summary.breakdown.civilization}
                </p>
              </div>
              <div className="rounded-[10px] border border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] p-2.5">
                <p className="text-[11px] text-[#5E574C]">Harmony &amp; Dawn</p>
                <p className="font-display text-lg font-bold text-[#01411C] tabular-nums">
                  +{summary.breakdown.natureAndCommunity}
                </p>
              </div>
            </div>
          </div>

          {/* Newly Unlocked Milestones */}
          {summary.newAchievements.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#5E574C] font-ui">
                Recorded in Field Journal
              </p>
              <ul className="space-y-1.5">
                {summary.newAchievements.slice(0, 3).map((ach) => (
                  <li
                    key={ach.id}
                    className="flex items-center justify-between gap-3 rounded-[8px] border border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] px-3 py-2 text-xs"
                  >
                    <span className="inline-flex items-center gap-2 text-[#030001] font-medium min-w-0">
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-[#2E8B57] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{ach.title}</span>
                    </span>
                    {ach.xp > 0 && (
                      <span className="font-semibold text-[#704214] tabular-nums shrink-0">
                        +{ach.xp} XP
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Day 3 Land Expansion Unlock Callout */}
          {summary.completedDay === 3 && (
            <div className="rounded-[12px] border-2 border-[#2E8B57]/45 bg-[#C8D5B9]/45 p-3.5 flex items-start gap-3">
              <Sparkles
                className="w-5 h-5 text-[#01411C] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p className="text-xs font-bold uppercase tracking-wide text-[#01411C]">
                  A New Horizon — Your Island Can Grow!
                </p>
                <p className="text-xs text-[#3B352C]">
                  Land Expansion (+15% New Land) is now unlocked. Open My Island or Actions &amp; Build to claim your new eastern coast.
                </p>
              </div>
            </div>
          )}

          {/* Continue Action */}
          <div className="pt-1 flex items-center justify-between gap-3">
            <p className="text-xs text-[#5E574C] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#2E8B57]" aria-hidden="true" />
              <span>Day {summary.newDay} Action Points refreshed</span>
            </p>
            <Button variant="primary" onClick={onContinue}>
              Continue to Day {summary.newDay}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
