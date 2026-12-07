import { Award, Compass, MapPin, Sparkles } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { LandExpansionNotice } from '../../state/WorldContext';
import { useAudio } from '../audio/AudioProvider';
import { Button } from '../ui/Button';

interface LandExpansionModalProps {
  notice: LandExpansionNotice | null;
  onInspectLand: () => void;
  onContinue: () => void;
}

export function LandExpansionModal({
  notice,
  onInspectLand,
  onContinue,
}: LandExpansionModalProps) {
  const { playCue } = useAudio();
  const playedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    if (playedIdRef.current !== notice.id) {
      playedIdRef.current = notice.id;
      playCue(notice.leveledUp ? 'level-up' : 'day-complete');
    }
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030001]/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="land-expanded-heading"
    >
      <div className="ws-modal-enter w-full max-w-md rounded-[18px] border-2 border-[#704214]/45 bg-[#F5F2E9] shadow-[0_24px_56px_rgba(3,0,1,0.3)] overflow-hidden">
        {/* Golden Discovery Header */}
        <div className="px-6 py-5 bg-[#FAF8F2] border-b border-[rgba(112,66,20,0.16)] flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#704214] font-ui inline-flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#2E8B57] shrink-0" aria-hidden="true" />
              <span>{notice.worldName} · Horizon Discovered</span>
            </p>
            <h2
              id="land-expanded-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#01411C] tracking-tight"
            >
              LAND EXPANDED!
            </h2>
            <p className="text-sm font-semibold text-[#2E8B57]">
              +15% New Land Available
            </p>
          </div>

          {notice.xpEarned > 0 && (
            <div className="relative rounded-[12px] border border-[#2E8B57]/30 bg-[#C8D5B9]/45 px-3.5 py-2 text-right shrink-0">
              <Sparkles
                className="w-4 h-4 text-[#704214] absolute -top-2 -left-2"
                aria-hidden="true"
              />
              <p className="text-[11px] font-medium text-[#52796F]">Milestone XP</p>
              <p className="font-display text-xl font-bold text-[#01411C] tabular-nums">
                +{notice.xpEarned}
              </p>
            </div>
          )}
        </div>

        <div className="px-6 py-5 space-y-4">
          <p className="text-sm text-[#3B352C]">
            Your civilization has room to grow. Four fertile coastal plots along the new eastern shelf are now ready for settlement and cultivation.
          </p>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-[12px] border border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] p-3">
              <p className="text-[11px] text-[#5E574C]">Usable Surface</p>
              <p className="font-display text-xl font-bold text-[#01411C] tabular-nums">
                +15% Area
              </p>
            </div>
            <div className="rounded-[12px] border border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] p-3">
              <p className="text-[11px] text-[#5E574C]">Buildable Plots</p>
              <p className="font-display text-xl font-bold text-[#01411C] tabular-nums">
                25 &rarr; {notice.totalPlots}
              </p>
            </div>
          </div>

          {notice.leveledUp && (
            <div className="rounded-[12px] border-2 border-[#E1DE33] bg-[#F7D9BC]/70 p-3 flex items-center gap-2.5">
              <Award className="w-5 h-5 text-[#704214] shrink-0" aria-hidden="true" />
              <p className="text-xs font-semibold text-[#030001]">
                Architect Level {notice.newLevel} reached with this discovery!
              </p>
            </div>
          )}

          <div className="pt-1 flex flex-wrap items-center justify-end gap-2.5">
            <Button variant="secondary" onClick={onContinue}>
              Continue
            </Button>
            <Button variant="primary" onClick={onInspectLand}>
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Inspect New Land</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
