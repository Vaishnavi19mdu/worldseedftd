import { Volume2, VolumeX } from 'lucide-react';
import { cn } from '../../utilities';
import { useAudio } from './AudioProvider';

interface AudioSettingsProps {
  compact?: boolean;
  className?: string;
}

export function AudioSettings({ compact = false, className }: AudioSettingsProps) {
  const { preferences, toggleEnabled, setVolume, playCue } = useAudio();
  const pct = Math.round(preferences.volume * 100);

  if (compact) {
    return (
      <div
        className={cn(
          'rounded-[10px] border border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] p-2.5 space-y-2',
          className
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={toggleEnabled}
            aria-label={preferences.enabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#01411C] hover:text-[#2E8B57] cursor-pointer"
          >
            {preferences.enabled ? (
              <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#704214] shrink-0" aria-hidden="true" />
            )}
            <span>{preferences.enabled ? 'Sound On' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={() => playCue('day-complete')}
            disabled={!preferences.enabled}
            className="text-[11px] font-medium text-[#704214] hover:text-[#01411C] disabled:opacity-45 cursor-pointer"
          >
            Test Chime
          </button>
        </div>

        <label className="flex items-center gap-2 text-[11px] text-[#5E574C]">
          <span className="sr-only">Sound volume</span>
          <input
            type="range"
            min={0}
            max={100}
            value={pct}
            disabled={!preferences.enabled}
            onChange={(e) => setVolume(Number(e.target.value) / 100)}
            className="w-full accent-[#2E8B57] h-1.5 cursor-pointer disabled:opacity-45"
          />
          <span className="w-8 text-right tabular-nums">{pct}%</span>
        </label>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'rounded-[12px] border border-[rgba(112,66,20,0.18)] bg-[#FAF8F2] p-4 space-y-3',
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {preferences.enabled ? (
            <Volume2 className="w-4 h-4 text-[#01411C]" aria-hidden="true" />
          ) : (
            <VolumeX className="w-4 h-4 text-[#704214]" aria-hidden="true" />
          )}
          <div>
            <p className="text-sm font-semibold text-[#030001]">Chimes &amp; Audio</p>
            <p className="text-xs text-[#5E574C]">
              Chimes, login &amp; world entry sounds
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleEnabled}
            className={cn(
              'px-3 py-1.5 rounded-[8px] text-xs font-medium border cursor-pointer transition-colors',
              preferences.enabled
                ? 'bg-[#01411C] text-[#F5F2E9] border-[#01411C]'
                : 'bg-[#E2DFD2] text-[#3B352C] border-[rgba(112,66,20,0.2)]'
            )}
          >
            {preferences.enabled ? 'Sound Enabled' : 'Muted'}
          </button>

          <button
            type="button"
            onClick={() => playCue('day-complete')}
            disabled={!preferences.enabled}
            className="px-3 py-1.5 rounded-[8px] text-xs font-medium border border-[rgba(112,66,20,0.22)] bg-[#F5F2E9] text-[#01411C] hover:bg-[#E2DFD2] disabled:opacity-45 cursor-pointer"
          >
            Test Sound
          </button>
        </div>
      </div>

      <label className="flex items-center gap-3 text-xs text-[#3B352C]">
        <span className="font-medium shrink-0">Volume</span>
        <input
          type="range"
          min={0}
          max={100}
          value={pct}
          disabled={!preferences.enabled}
          onChange={(e) => setVolume(Number(e.target.value) / 100)}
          className="flex-1 accent-[#2E8B57] h-2 cursor-pointer disabled:opacity-45"
        />
        <span className="w-9 text-right font-semibold tabular-nums">{pct}%</span>
      </label>
    </div>
  );
}
