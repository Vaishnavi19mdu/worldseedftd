import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

interface CameraControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}

export function CameraControls({
  onZoomIn,
  onZoomOut,
  onReset,
}: CameraControlsProps) {
  return (
    <div
      role="group"
      aria-label="Camera controls"
      className="inline-flex items-center gap-1 rounded-[10px] border border-[rgba(112,66,20,0.2)] bg-[#F5F2E9]/95 p-1 shadow-[0_2px_8px_rgba(3,0,1,0.08)]"
    >
      <button
        type="button"
        onClick={onZoomIn}
        title="Zoom in"
        aria-label="Zoom in"
        className="inline-flex items-center justify-center w-10 h-10 md:w-9 md:h-9 rounded-[8px] text-[#01411C] hover:bg-[#C8D5B9]/55 cursor-pointer transition-colors"
      >
        <ZoomIn className="w-4 h-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onZoomOut}
        title="Zoom out"
        aria-label="Zoom out"
        className="inline-flex items-center justify-center w-10 h-10 md:w-9 md:h-9 rounded-[8px] text-[#01411C] hover:bg-[#C8D5B9]/55 cursor-pointer transition-colors"
      >
        <ZoomOut className="w-4 h-4" aria-hidden="true" />
      </button>
      <div className="w-px h-5 bg-[rgba(112,66,20,0.16)]" aria-hidden="true" />
      <button
        type="button"
        onClick={onReset}
        title="Reset camera view"
        aria-label="Reset camera view"
        className="inline-flex items-center gap-1.5 px-2.5 h-10 md:h-9 rounded-[8px] text-xs font-medium text-[#01411C] hover:bg-[#C8D5B9]/55 whitespace-nowrap cursor-pointer transition-colors"
      >
        <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Reset</span>
      </button>
    </div>
  );
}
