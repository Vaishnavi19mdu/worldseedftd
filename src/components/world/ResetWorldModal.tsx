import { AlertTriangle, RotateCcw, X } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '../ui/Button';

interface ResetWorldModalProps {
  open: boolean;
  worldName?: string;
  onCancel: () => void;
  onConfirmReset: () => void;
}

export function ResetWorldModal({
  open,
  worldName,
  onCancel,
  onConfirmReset,
}: ResetWorldModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030001]/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-world-title"
      onClick={onCancel}
    >
      <div
        className="ws-modal-enter w-full max-w-md rounded-[16px] border-2 border-[#704214]/40 bg-[#F5F2E9] p-5 sm:p-6 shadow-[0_24px_56px_rgba(3,0,1,0.28)] space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-[10px] border border-[#D9795B]/45 bg-[#F7D9BC]/70 flex items-center justify-center text-[#704214] shrink-0">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#704214] font-ui">
                {worldName ? `Reset ${worldName}` : 'World Management'}
              </p>
              <h2
                id="reset-world-title"
                className="font-display text-2xl font-semibold text-[#030001]"
              >
                Begin Again?
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel reset"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#5E574C] hover:bg-[#E2DFD2] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm text-[#3B352C] leading-relaxed">
          Starting a new world will erase your current civilization&apos;s progress, island development, discoveries, research, and daily history. This cannot be undone.
        </p>

        <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <Button variant="secondary" onClick={onCancel} className="w-full sm:w-auto">
            Cancel
          </Button>
          <button
            type="button"
            onClick={onConfirmReset}
            className="inline-flex items-center justify-center gap-2 rounded-[10px] px-4 sm:px-5 py-2.5 min-h-[44px] md:min-h-[40px] text-sm font-medium text-[#F5F2E9] bg-[#704214] hover:bg-[#56310D] border border-transparent cursor-pointer transition-colors w-full sm:w-auto"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Reset and Start Again</span>
          </button>
        </div>
      </div>
    </div>
  );
}
