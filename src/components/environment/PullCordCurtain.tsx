import { Moon, Sun, Sunrise, Sunset } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import type { WorldTimeOfDay } from '../../types';
import { cn } from '../../utilities';
import {
  getTimeAtmosphere,
  useWorldTime,
  WORLD_TIME_LABELS,
} from './WorldTimeProvider';

const PULL_THRESHOLD_PX = 52;
const MAX_PULL_PX = 124;

const TIME_ICONS: Record<WorldTimeOfDay, typeof Sun> = {
  dawn: Sunrise,
  day: Sun,
  sunset: Sunset,
  night: Moon,
};

interface PullCordCurtainProps {
  topOffsetClass?: string;
}

export function PullCordCurtain({
  topOffsetClass = 'top-14 right-3.5',
}: PullCordCurtainProps) {
  const { worldTime, nextWorldTime, cycleWorldTime } = useWorldTime();

  const [pullPx, setPullPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [sweepActive, setSweepActive] = useState(false);
  const [sweepColor, setSweepColor] = useState('#7DB0CB');

  const startYRef = useRef<number | null>(null);
  const maxPullSeenRef = useRef(0);
  const sweepTimeoutRef = useRef<number | null>(null);
  const prevWorldTimeRef = useRef<WorldTimeOfDay>(worldTime);

  useEffect(() => {
    return () => {
      if (sweepTimeoutRef.current !== null) {
        window.clearTimeout(sweepTimeoutRef.current);
      }
    };
  }, []);

  // Play atmospheric curtain sweep whenever sky time changes (from mobile cord OR desktop selector)
  useEffect(() => {
    if (prevWorldTimeRef.current === worldTime) return;
    prevWorldTimeRef.current = worldTime;

    const spec = getTimeAtmosphere(worldTime, 'verdant');
    setSweepColor(spec.skyTop);
    setSweepActive(true);

    if (sweepTimeoutRef.current !== null) {
      window.clearTimeout(sweepTimeoutRef.current);
    }
    sweepTimeoutRef.current = window.setTimeout(() => {
      setSweepActive(false);
    }, 680);
  }, [worldTime]);

  const triggerTimeTransition = useCallback(() => {
    cycleWorldTime();
  }, [cycleWorldTime]);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    startYRef.current = event.clientY;
    maxPullSeenRef.current = 0;
    setIsDragging(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!isDragging || startYRef.current === null) return;
    const rawDelta = Math.max(0, event.clientY - startYRef.current);
    const damped =
      rawDelta <= MAX_PULL_PX
        ? rawDelta
        : MAX_PULL_PX + (rawDelta - MAX_PULL_PX) * 0.25;
    const clamped = Math.min(MAX_PULL_PX + 18, damped);
    maxPullSeenRef.current = Math.max(maxPullSeenRef.current, clamped);
    setPullPx(clamped);
  };

  const finishDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (!isDragging) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const pulled = pullPx;
    const wasTap = maxPullSeenRef.current < 8;

    setIsDragging(false);
    setPullPx(0);
    startYRef.current = null;

    if (pulled >= PULL_THRESHOLD_PX || wasTap) {
      triggerTimeTransition();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      setPullPx(58);
      window.setTimeout(() => {
        setPullPx(0);
        triggerTimeTransition();
      }, 140);
    }
  };

  const nextSpec = getTimeAtmosphere(nextWorldTime, 'verdant');
  const pullProgress = Math.min(1, pullPx / PULL_THRESHOLD_PX);
  const readyToSwitch = pullPx >= PULL_THRESHOLD_PX;
  const CurrentIcon = TIME_ICONS[worldTime];

  // Compact braided rope tucked cleanly along upper-right corner across mobile & desktop
  const ropeHeight = 18 + pullPx;

  return (
    <>
      {/* Drag Veil Previewing Upcoming Sky Curtain */}
      {isDragging && pullPx > 6 && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 pointer-events-none"
          style={{
            background: `linear-gradient(180deg, ${nextSpec.skyTop} 0%, ${nextSpec.skyMid} 55%, transparent 100%)`,
            opacity: pullProgress * 0.42,
            transform: `translateY(${Math.min(0, -30 + pullProgress * 30)}%)`,
          }}
        />
      )}

      {/* Atmospheric Curtain Sweep Transition (Shared Across All Devices) */}
      {sweepActive && (
        <div
          aria-hidden="true"
          className="ws-curtain-sweep fixed inset-0 z-40 pointer-events-none"
          style={{
            background: `linear-gradient(180deg, ${sweepColor}CC 0%, ${sweepColor}44 60%, transparent 100%)`,
          }}
        />
      )}

      {/* Discreet Upper-Right Braided Pull-Cord (Desktop, Laptop, Tablet & Mobile) */}
      <div
        className={cn(
          'fixed z-30 flex flex-col items-center pointer-events-none select-none',
          topOffsetClass,
          !isDragging && 'ws-rope-sway'
        )}
      >
        {/* Subtle Warm Atmospheric Halo at Rest (Soft & Non-Neon) */}
        <span
          aria-hidden="true"
          className="absolute top-2 w-12 h-14 rounded-full pointer-events-none transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle, rgba(247,217,188,0.42) 0%, rgba(234,171,111,0.14) 55%, transparent 76%)',
            opacity: isHovered || isDragging ? 0.95 : 0.65,
          }}
        />

        <div
          aria-hidden="true"
          className="relative w-8 h-2 rounded-b-full bg-gradient-to-b from-[#704214] to-[#56310D] border-x border-b border-[#EAAB6F]/85 shadow-xs"
        />

        <div
          aria-hidden="true"
          className={cn(
            'relative overflow-hidden w-[14px] drop-shadow-[0_2px_4px_rgba(3,0,1,0.22)]',
            (isHovered || isDragging) && 'ws-rope-flicker'
          )}
          style={{
            height: `${ropeHeight}px`,
            transition: isDragging
              ? 'none'
              : 'height 340ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <svg
            width="14"
            height={ropeHeight}
            viewBox="0 0 14 160"
            preserveAspectRatio="none"
            className="w-full h-full block"
          >
            <defs>
              <pattern
                id="ws-braided-rope"
                width="14"
                height="16"
                patternUnits="userSpaceOnUse"
              >
                <rect width="14" height="16" fill="#704214" />
                <path d="M0 0 C5 4, 9 4, 14 8 L14 13 C9 9, 5 9, 0 5 Z" fill="#8B633A" />
                <path d="M14 0 C9 4, 5 4, 0 8 L0 13 C5 9, 9 9, 14 5 Z" fill="#EAAB6F" fillOpacity="0.72" />
                <line x1="1" y1="0" x2="1" y2="16" stroke="#4D2B0B" strokeWidth="1.2" />
                <line x1="13" y1="0" x2="13" y2="16" stroke="#4D2B0B" strokeWidth="1.2" />
              </pattern>
            </defs>
            <rect width="14" height="160" fill="url(#ws-braided-rope)" />
          </svg>

          {(isHovered || isDragging) && (
            <div
              className="ws-rope-glint absolute inset-x-0 h-8 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, transparent 0%, rgba(247,217,188,0.82) 50%, transparent 100%)',
              }}
            />
          )}
        </div>

        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onPointerEnter={() => setIsHovered(true)}
          onPointerLeave={() => setIsHovered(false)}
          onFocus={() => setIsHovered(true)}
          onBlur={() => setIsHovered(false)}
          onKeyDown={handleKeyDown}
          style={{
            touchAction: 'none',
            boxShadow:
              isHovered || isDragging
                ? '0 6px 16px rgba(112,66,20,0.28), 0 0 14px rgba(234,171,111,0.45)'
                : '0 4px 12px rgba(3,0,1,0.2), 0 0 10px rgba(247,217,188,0.34)',
          }}
          aria-label={`Visual sky time: ${WORLD_TIME_LABELS[worldTime]}. Pull down or click to switch sky to ${WORLD_TIME_LABELS[nextWorldTime]}.`}
          title={`Sky: ${WORLD_TIME_LABELS[worldTime]} · Pull or click for ${WORLD_TIME_LABELS[nextWorldTime]}`}
          className={cn(
            'pointer-events-auto relative -mt-0.5 flex items-center justify-center w-9 h-9 rounded-full border-2 border-[#704214] bg-gradient-to-b from-[#F7D9BC] to-[#EAAB6F] text-[#01411C] cursor-grab active:cursor-grabbing transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-[#01411C]',
            isHovered && !isDragging && 'translate-y-0.5 brightness-105',
            isDragging && 'scale-95'
          )}
        >
          <span
            aria-hidden="true"
            className="absolute -top-1.5 w-3.5 h-1.5 rounded-full bg-[#EAAB6F] border border-[#704214]"
          />
          <CurrentIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>

        {isDragging && pullPx > 12 && (
          <div className="mt-2 self-end rounded-[8px] border border-[rgba(112,66,20,0.22)] bg-[#F5F2E9]/95 px-2.5 py-1 text-[11px] font-medium text-[#030001] whitespace-nowrap shadow-sm">
            {readyToSwitch
              ? `Release for ${WORLD_TIME_LABELS[nextWorldTime]}`
              : `Pull for ${WORLD_TIME_LABELS[nextWorldTime]}`}
          </div>
        )}
      </div>
    </>
  );
}
