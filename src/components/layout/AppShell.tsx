import {
  Compass,
  Hammer,
  Home,
  Map,
  Moon,
  RotateCcw,
  ScrollText,
  Sprout,
  Sun,
  Sunrise,
  Sunset,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { PRIMARY_NAV_ITEMS } from '../../data';
import { useWorld } from '../../hooks';
import type { WorldTimeOfDay } from '../../types';
import { cn, formatDayLabel } from '../../utilities';
import { ActionCompletionToast } from '../actions/ActionCompletionToast';
import { useAudio } from '../audio/AudioProvider';
import { AudioSettings } from '../audio/AudioSettings';
import { PullCordCurtain } from '../environment/PullCordCurtain';
import {
  useWorldTime,
  WORLD_TIME_LABELS,
  WORLD_TIME_ORDER,
} from '../environment/WorldTimeProvider';
import { ExplorersScroll } from '../guide/ExplorersScroll';
import { ArchitectLevel } from '../progression/ArchitectLevel';
import { DayCompletionModal } from '../progression/DayCompletionModal';
import { LandExpansionModal } from '../progression/LandExpansionModal';
import { LeadershipCelebrationModal } from '../leader/LeadershipCelebrationModal';
import { Button } from '../ui/Button';
import { ArchitectNavIcon } from '../world/ArchitectIcon';
import { EmblemBadge } from '../world/EmblemBadge';
import { ResetWorldModal } from '../world/ResetWorldModal';

const NAV_ICONS = {
  '/home': Home,
  '/island': Map,
  '/actions': Hammer,
  '/leader': ArchitectNavIcon,
  '/report': ScrollText,
  '/universe': Compass,
} as const;

const TIME_ICONS: Record<WorldTimeOfDay, typeof Sun> = {
  dawn: Sunrise,
  day: Sun,
  sunset: Sunset,
  night: Moon,
};

export function AppShell({ children }: { children: ReactNode }) {
  const {
    world,
    advanceDay,
    resetWorld,
    pendingDayCompletion,
    dismissDayCompletion,
    pendingLeadershipCelebration,
    dismissLeadershipCelebration,
    pendingExpansionNotice,
    dismissExpansionNotice,
  } = useWorld();
  const { worldTime, setWorldTime } = useWorldTime();
  const { preferences, toggleEnabled } = useAudio();
  const navigate = useNavigate();
  const location = useLocation();
  const [resetOpen, setResetOpen] = useState(false);

  const isImmersiveIntro =
    location.pathname === '/' || location.pathname === '/create';

  const handleAdvanceDay = () => {
    if (world) {
      advanceDay();
      navigate('/report');
      return;
    }
    navigate('/create');
  };

  const handleConfirmReset = () => {
    setResetOpen(false);
    resetWorld();
    navigate('/create');
  };

  if (isImmersiveIntro) {
    return (
      <div className="min-h-screen w-full bg-[#F5F2E9] text-[#030001]">
        <PullCordCurtain topOffsetClass="top-0 right-4" />
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F5F2E9] text-[#030001]">
      {/* Desktop Left Sidebar Navigation */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[rgba(112,66,20,0.16)] bg-[#F5F2E9] px-5 py-6 justify-between gap-6">
        <div className="space-y-6 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <NavLink
              to="/"
              className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-[#01411C] whitespace-nowrap"
            >
              <Sprout className="w-5 h-5 text-[#2E8B57] shrink-0" aria-hidden="true" />
              <span>WORLDSEED</span>
            </NavLink>
          </div>

          {world && (
            <div className="rounded-[12px] border border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] p-3.5 space-y-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <EmblemBadge
                  emblemId={world.emblemId}
                  clothingColorId={world.clothingColorId}
                  size="sm"
                />
                <div className="space-y-0.5 min-w-0">
                  <p className="font-display text-base font-semibold text-[#030001] truncate">
                    {world.name}
                  </p>
                  <p className="text-[11px] text-[#5E574C] tabular-nums truncate">
                    {formatDayLabel(world.day)} · {world.era} · {world.population} settlers
                  </p>
                </div>
              </div>
              <ArchitectLevel totalXp={world.progression.totalXp} compact />
            </div>
          )}

          <nav aria-label="Primary navigation" className="space-y-1">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const Icon = NAV_ICONS[item.path as keyof typeof NAV_ICONS] ?? Home;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap',
                      isActive
                        ? 'bg-[#01411C] text-[#F5F2E9]'
                        : 'text-[#3B352C] hover:bg-[#E2DFD2]/75'
                    )
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-5 border-t border-[rgba(112,66,20,0.14)]">
          {/* Desktop Sky Time Controls (Replacing Hanging Pull-Cord on Desktop) */}
          <div className="rounded-[10px] bg-[#FAF8F2] border border-[rgba(112,66,20,0.14)] p-2.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-[#5E574C]">
              <span className="font-medium text-[#01411C]">Sky Lighting</span>
              <span>{WORLD_TIME_LABELS[worldTime]}</span>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {WORLD_TIME_ORDER.map((timeKey) => {
                const Icon = TIME_ICONS[timeKey];
                const active = worldTime === timeKey;
                return (
                  <button
                    key={timeKey}
                    type="button"
                    onClick={() => setWorldTime(timeKey)}
                    aria-pressed={active}
                    title={`Switch sky to ${WORLD_TIME_LABELS[timeKey]}`}
                    aria-label={`${WORLD_TIME_LABELS[timeKey]} sky`}
                    className={cn(
                      'flex flex-col items-center justify-center gap-0.5 rounded-[7px] py-1.5 text-[10px] font-medium border cursor-pointer transition-colors',
                      active
                        ? 'bg-[#01411C] text-[#F5F2E9] border-[#01411C]'
                        : 'bg-[#F5F2E9] text-[#3B352C] border-transparent hover:border-[rgba(112,66,20,0.22)]'
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{WORLD_TIME_LABELS[timeKey]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AudioSettings compact />

          <Button
            variant={world ? 'accent' : 'primary'}
            onClick={handleAdvanceDay}
            className="w-full"
          >
            {world ? (
              <>
                <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">Advance {formatDayLabel(world.day)}</span>
              </>
            ) : (
              <span>Create Your World</span>
            )}
          </Button>

          {world && (
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-[8px] px-3 py-2 text-xs font-medium text-[#704214] hover:bg-[#E2DFD2]/70 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Start a New World</span>
            </button>
          )}
        </div>
      </aside>

      {/* Tablet & Mobile Compact Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#F5F2E9] border-b border-[rgba(112,66,20,0.16)] px-3.5 sm:px-4 h-14 flex items-center justify-between gap-2">
        <NavLink
          to="/"
          className="inline-flex items-center gap-1.5 font-display text-base sm:text-lg font-bold tracking-tight text-[#01411C] whitespace-nowrap shrink-0"
        >
          <Sprout className="w-4 h-4 text-[#2E8B57] shrink-0" aria-hidden="true" />
          <span>WORLDSEED</span>
        </NavLink>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleEnabled}
            aria-label={preferences.enabled ? 'Mute sound chimes' : 'Enable sound chimes'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-[8px] border border-[rgba(112,66,20,0.18)] bg-[#FAF8F2] text-[#01411C] cursor-pointer"
          >
            {preferences.enabled ? (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#704214]" aria-hidden="true" />
            )}
          </button>

          <Button
            variant={world ? 'accent' : 'primary'}
            onClick={handleAdvanceDay}
            className="px-3 py-1.5 min-h-[38px] text-xs"
          >
            <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {world ? `Next (${formatDayLabel(world.day)})` : 'New World'}
            </span>
          </Button>
        </div>
      </header>

      {/* Responsive Discreet Upper-Right Pull-Cord Curtain (Desktop, Laptop, Tablet & Mobile) */}
      <PullCordCurtain topOffsetClass="top-14 right-3.5 lg:top-0 lg:right-4" />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:pl-8 lg:pr-16 py-5 sm:py-6 pb-24 lg:pb-8">
        <div className="max-w-[1280px] mx-auto h-full min-w-0">{children}</div>
      </main>

      {/* Action Completion Toast + Persistent Bottom-Right Explorer's Scroll Guide */}
      <ActionCompletionToast />
      <ExplorersScroll />

      {/* Centered Day Completion Achievement Modal */}
      <DayCompletionModal
        summary={pendingDayCompletion}
        worldName={world?.name ?? 'Your Civilization'}
        onContinue={dismissDayCompletion}
      />

      {/* Centered Leadership Completion Modal (Stage 2 & 3 Celebration) */}
      <LeadershipCelebrationModal
        notice={pendingLeadershipCelebration}
        clothingColorId={world?.clothingColorId}
        architect={world?.architect}
        onContinue={dismissLeadershipCelebration}
      />

      {/* Centered Land Expansion Celebration Modal */}
      <LandExpansionModal
        notice={pendingExpansionNotice}
        onInspectLand={() => {
          dismissExpansionNotice();
          navigate('/island');
        }}
        onContinue={dismissExpansionNotice}
      />

      {/* Safe Start a New World Confirmation Modal */}
      <ResetWorldModal
        open={resetOpen}
        worldName={world?.name}
        onCancel={() => setResetOpen(false)}
        onConfirmReset={handleConfirmReset}
      />

      {/* Mobile & Tablet 6-Item Bottom Navigation with Safe Area Spacing */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#F5F2E9] border-t border-[rgba(112,66,20,0.18)] px-1 pt-1 pb-[calc(0.35rem+env(safe-area-inset-bottom))] grid grid-cols-6 gap-0.5"
      >
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = NAV_ICONS[item.path as keyof typeof NAV_ICONS] ?? Home;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center gap-0.5 min-w-0 min-h-[44px] px-0.5 rounded-lg text-[10px] sm:text-[11px] font-medium whitespace-nowrap transition-colors',
                  isActive ? 'text-[#01411C] bg-[#C8D5B9]/60' : 'text-[#5E574C]'
                )
              }
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-full">{item.shortLabel}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
