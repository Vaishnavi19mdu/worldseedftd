import { CheckCircle2, Sparkles } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ArchitectAppearance, LeadershipCelebrationNotice } from '../../types';
import { useAudio } from '../audio/AudioProvider';
import { Button } from '../ui/Button';
import { ArchitectIcon } from '../world/ArchitectIcon';

interface LeadershipCelebrationModalProps {
  notice: LeadershipCelebrationNotice | null;
  clothingColorId?: string;
  architect?: ArchitectAppearance;
  onContinue: () => void;
}

export function LeadershipCelebrationModal({
  notice,
  clothingColorId = 'forest_green',
  architect,
  onContinue,
}: LeadershipCelebrationModalProps) {
  const { playCue } = useAudio();
  const playedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    if (playedIdRef.current === notice.id) return;
    playedIdRef.current = notice.id;
    playCue(notice.leveledUp ? 'level-up' : 'day-complete');
  }, [notice, playCue]);

  useEffect(() => {
    if (!notice) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onContinue();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [notice, onContinue]);

  if (!notice) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="leadership-complete-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030001]/48"
    >
      <div className="ws-modal-enter w-full max-w-md rounded-[18px] border-2 border-[#704214]/45 bg-[#F5F2E9] p-6 sm:p-7 shadow-[0_24px_60px_rgba(3,0,1,0.34)] space-y-5 text-center">
        <div className="flex flex-col items-center gap-2">
          <div className="relative inline-flex items-center justify-center">
            <ArchitectIcon
              clothingColorId={clothingColorId}
              metallicDetail={architect?.metallicDetail}
              headgearId={architect?.headgearId}
              size="lg"
            />
            <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#2E8B57] text-[#F5F2E9] border-2 border-[#F5F2E9] flex items-center justify-center shadow-xs">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>

          <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#704214] font-ui pt-1">
            LEADERSHIP TASK COMPLETED
          </p>
          <h2
            id="leadership-complete-title"
            className="font-display text-2xl font-bold text-[#01411C]"
          >
            {notice.taskTitle}
          </h2>
          <p className="text-sm text-[#3B352C]">
            You have guided your people toward a new step.
          </p>
        </div>

        <div className="rounded-[12px] border border-[rgba(112,66,20,0.18)] bg-[#FAF8F2] p-4 space-y-2.5">
          <p className="text-xs text-[#3B352C] leading-relaxed">{notice.outcome}</p>

          <div className="pt-2 border-t border-[rgba(112,66,20,0.12)] flex items-center justify-center gap-4 text-xs font-semibold">
            {notice.xpEarned > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-[#01411C] tabular-nums">
                <Sparkles className="w-4 h-4 text-[#704214]" aria-hidden="true" />
                <span>+{notice.xpEarned} XP Earned</span>
              </span>
            ) : (
              <span className="text-[#52796F]">
                Directive updated · Daily XP already recorded for this category
              </span>
            )}
          </div>

          {notice.leveledUp && (
            <p className="text-xs font-semibold text-[#704214]">
              Architect Rank Increased: Level {notice.newLevel}
            </p>
          )}
        </div>

        <p className="font-display text-sm italic text-[#01411C]">
          The people of {notice.worldName} move forward together.
        </p>

        <Button onClick={onContinue} className="w-full">
          Continue
        </Button>
      </div>
    </div>
  );
}
