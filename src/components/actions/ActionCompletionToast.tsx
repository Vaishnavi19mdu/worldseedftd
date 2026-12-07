import { Compass, MapPin, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useWorld } from '../../hooks';
import type { MapHighlightZone } from '../../types';
import { formatResourceSummary } from '../../utilities';
import { Button } from '../ui/Button';

function ToastVignette({ zone }: { zone: MapHighlightZone }) {
  if (zone === 'forest') {
    return (
      <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true" className="shrink-0">
        <rect width="42" height="42" rx="10" fill="#C8D5B9" fillOpacity="0.65" />
        <path d="M14 29 L21 12 L28 29 Z" fill="#01411C" />
        <path d="M16 22 L21 10 L26 22 Z" fill="#2E8B57" />
        <circle cx="29" cy="28" r="4" fill="#D9795B" />
        <circle cx="13" cy="29" r="3" fill="#EAAB6F" />
      </svg>
    );
  }
  if (zone === 'headland') {
    return (
      <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true" className="shrink-0">
        <rect width="42" height="42" rx="10" fill="#E2DFD2" />
        <polygon points="10,30 16,18 24,20 29,30" fill="#8F9779" stroke="#704214" strokeWidth="1.2" />
        <polygon points="21,31 26,22 33,24 34,31" fill="#7F5933" />
      </svg>
    );
  }
  if (zone === 'cove') {
    return (
      <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true" className="shrink-0">
        <rect width="42" height="42" rx="10" fill="#A9C7D8" fillOpacity="0.55" />
        <path d="M9 26 Q21 32 33 26 L30 22 H12 Z" fill="#7F5933" />
        <line x1="21" y1="22" x2="21" y2="11" stroke="#704214" strokeWidth="1.5" />
        <path d="M21 11 L30 18 L21 20 Z" fill="#F5F2E9" />
        <circle cx="13" cy="20" r="2.5" fill="#E1DE33" />
      </svg>
    );
  }
  return (
    <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true" className="shrink-0">
      <rect width="42" height="42" rx="10" fill="#F7D9BC" fillOpacity="0.85" />
      <rect x="13" y="20" width="16" height="11" rx="1.5" fill="#F5F2E9" stroke="#704214" strokeWidth="1.2" />
      <path d="M10 21 L21 11 L32 21 Z" fill="#D9795B" stroke="#704214" strokeWidth="1.2" />
      <rect x="19" y="24" width="4" height="7" fill="#7F5933" />
    </svg>
  );
}

export function ActionCompletionToast() {
  const { activeToast, dismissToast, activateMapHighlightFromToast } = useWorld();
  const navigate = useNavigate();

  if (!activeToast) return null;

  const rewardText = formatResourceSummary(activeToast.resourceDelta);

  const handleViewMap = () => {
    activateMapHighlightFromToast();
    navigate('/island');
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="ws-toast-enter fixed top-16 right-3 left-3 sm:left-auto sm:right-5 sm:w-[360px] lg:top-auto lg:bottom-6 lg:right-28 z-40 rounded-[14px] border border-[#01411C]/25 bg-[#FAF8F2] p-4 shadow-[0_12px_32px_rgba(3,0,1,0.16)]"
    >
      <div className="flex items-start gap-3">
        <ToastVignette zone={activeToast.highlightZone} />

        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <p className="font-display text-base font-semibold text-[#01411C] leading-snug">
              {activeToast.title}
            </p>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="w-7 h-7 -mt-1 -mr-1 inline-flex items-center justify-center rounded-md text-[#5E574C] hover:bg-[#E2DFD2] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {rewardText && (
            <p className="text-xs font-semibold text-[#030001] tabular-nums">
              {rewardText}
            </p>
          )}
          <p className="text-xs text-[#5E574C] tabular-nums">
            {activeToast.actionId === 'land_expansion_unlock'
              ? '+15% New Land ready along the eastern shelf.'
              : `${activeToast.apSpent} Action Point${activeToast.apSpent === 1 ? '' : 's'} used.`}
          </p>

          <div className="pt-1.5 flex items-center gap-2">
            <Button
              variant="primary"
              onClick={handleViewMap}
              className="px-3 py-1.5 min-h-[36px] text-xs"
            >
              {activeToast.highlightZone === 'cove' ? (
                <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>
                {activeToast.actionId === 'land_expansion_unlock'
                  ? 'Expand Island'
                  : 'View Your Map'}
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
