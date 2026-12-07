import { ArrowRight, Hammer, RotateCcw, ScrollText, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  CameraControls,
  EmptyWorldNotice,
  GoldIcon,
  LandExpansionCard,
  Panel,
  ResourceBar,
  ScreenHeader,
  WorldScene,
} from '../components';
import { ArchitectLevel } from '../components/progression/ArchitectLevel';
import { ClothingCustomizer } from '../components/settlers/ClothingCustomizer';
import { EmblemBadge } from '../components/world/EmblemBadge';
import { ResetWorldModal } from '../components/world/ResetWorldModal';
import type { CameraActionSignal } from '../components/world3d/WorldCamera';
import { BIOME_CATALOG, getWorldEmblem, getWorldModeSpec } from '../data';
import { buildSettlerPlans, calculateCivilizationWealth } from '../engine';
import { useAuth, useWorld } from '../hooks';
import { formatDayLabel } from '../utilities';

export function HomeScreen() {
  const {
    world,
    approvalPulse,
    setClothingColor,
    collectGoldDeposit,
    resetWorld,
    expansionCinematicActive,
    expansionGlowActive,
    activateLandExpansion,
  } = useWorld();
  const { session } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [resetOpen, setResetOpen] = useState(false);
  const [entryWelcomeOpen, setEntryWelcomeOpen] = useState(() =>
    Boolean((location.state as { justEnteredWorld?: boolean } | null)?.justEnteredWorld)
  );
  const [camSignal, setCamSignal] = useState<CameraActionSignal>({
    resetCounter: 0,
    zoomStep: 0,
    zoomCounter: 0,
  });

  useEffect(() => {
    const state = location.state as { justEnteredWorld?: boolean } | null;
    if (state?.justEnteredWorld) {
      setEntryWelcomeOpen(true);
      navigate(location.pathname, { replace: true, state: null });
      const timer = window.setTimeout(() => setEntryWelcomeOpen(false), 3800);
      return () => window.clearTimeout(timer);
    }
  }, [location.pathname, location.state, navigate]);

  const settlerPlans = useMemo(
    () => (world ? buildSettlerPlans(world) : []),
    [world]
  );

  if (!world) {
    return (
      <div className="space-y-6">
        <ScreenHeader
          kicker="Civilization Home"
          title="Architect’s Overview"
          subtitle="Survey your settlement, population, stores, and daily horizon."
        />
        <EmptyWorldNotice screenTitle="Civilization Home" />
      </div>
    );
  }

  const biome = BIOME_CATALOG[world.biomeId];
  const modeSpec = getWorldModeSpec(world.worldMode);
  const emblemSpec = getWorldEmblem(world.emblemId);
  const wealth = calculateCivilizationWealth(world);
  const latestReport = world.reports[0];

  const handleConfirmReset = () => {
    setResetOpen(false);
    resetWorld();
    navigate('/create');
  };

  return (
    <div className="space-y-5 min-w-0">
      {entryWelcomeOpen && (
        <div
          role="status"
          className="rounded-[14px] border border-[#2E8B57]/40 bg-[#FAF8F2] px-4 py-3 flex items-center justify-between gap-3 shadow-[0_6px_22px_rgba(1,65,28,0.1)] ws-modal-enter"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-4 h-4 text-[#01411C] shrink-0" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-medium text-[#01411C] truncate">
              {session
                ? `Welcome back, ${session.name} — stepping onto ${world.islandName}.`
                : `Welcome to ${world.islandName} — ${formatDayLabel(world.day)} begins.`}
            </p>
          </div>
          <span className="text-[11px] font-medium text-[#52796F] shrink-0">
            {world.era} Era
          </span>
        </div>
      )}
      <ScreenHeader
        kicker={`${world.islandName} · ${biome.name} Biome · ${modeSpec.name} · ${world.era} Era`}
        title={world.name}
        subtitle={`${formatDayLabel(world.day)} · ${world.population} settlers · ${world.buildings.length} active structure${world.buildings.length === 1 ? '' : 's'}`}
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <EmblemBadge
              emblemId={world.emblemId}
              clothingColorId={world.clothingColorId}
              size="md"
            />
            <Button onClick={() => navigate('/island')}>
              <span>Enter My Island</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Button>
          </div>
        }
      />

      <ResourceBar
        resources={world.resources}
        energy={world.energy}
        maxEnergy={world.maxEnergy}
      />

      {/* Central 3D Island Viewport */}
      <div className="relative h-[320px] sm:h-[410px] lg:h-[460px] rounded-[16px] overflow-hidden border border-[rgba(112,66,20,0.18)] shadow-[0_4px_18px_rgba(3,0,1,0.06)]">
        <WorldScene
          seedPhrase={world.seedPhrase}
          biomeId={world.biomeId}
          tiles={world.tiles}
          buildings={world.buildings}
          goldDeposits={world.goldState?.deposits}
          onCollectGoldDeposit={collectGoldDeposit}
          clothingColorId={world.clothingColorId}
          architect={world.architect}
          settlerPlans={settlerPlans}
          environmentEffects={world.environmentEffects}
          approvalPulse={approvalPulse}
          isExpanded={Boolean(world.landExpansion?.expanded)}
          expansionCinematicActive={expansionCinematicActive}
          expansionGlowActive={expansionGlowActive}
          interactiveCamera={true}
          showInhabitants={true}
          cameraPosition={[11.6, 8.8, 11.6]}
          cameraTarget={[0, 0.55, 0]}
          cameraSignal={camSignal}
        />

        <div className="hidden sm:block absolute bottom-3 left-3 z-10 rounded-[10px] border border-[rgba(112,66,20,0.16)] bg-[#F5F2E9]/92 px-3 py-1.5 text-xs text-[#3B352C]">
          Settlers following daily roles · Drag to orbit, scroll or pinch to zoom
        </div>

        <div className="absolute top-3 right-3 z-10">
          <CameraControls
            onZoomIn={() =>
              setCamSignal((s) => ({ ...s, zoomStep: 1, zoomCounter: s.zoomCounter + 1 }))
            }
            onZoomOut={() =>
              setCamSignal((s) => ({ ...s, zoomStep: -1, zoomCounter: s.zoomCounter + 1 }))
            }
            onReset={() =>
              setCamSignal((s) => ({ ...s, resetCounter: s.resetCounter + 1 }))
            }
          />
        </div>
      </div>

      {/* Land Expansion Status & Activation */}
      <LandExpansionCard world={world} onActivate={activateLandExpansion} />

      {/* Architect Level & Civilization-Wide Clothing Customization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 min-w-0">
          <ArchitectLevel totalXp={world.progression.totalXp} className="h-full" />
        </div>
        <div className="lg:col-span-7 min-w-0">
          <ClothingCustomizer
            selectedColorId={world.clothingColorId}
            onSelectColor={setClothingColor}
          />
        </div>
      </div>

      {/* Supporting Architect Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Panel className="flex flex-col justify-between gap-4 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <p className="text-xs font-medium text-[#52796F] font-ui">
              Daily Status · {latestReport?.seasonLabel ?? 'Early Spring'}
            </p>
            <h2 className="font-display text-xl font-semibold text-[#030001]">
              {latestReport?.entries[0]?.title ?? 'Settlement Steady'}
            </h2>
            <p className="text-sm text-[#3B352C]">
              {latestReport?.entries[0]?.note ??
                'Your island rests under calm skies. Action Points refresh each morning.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" onClick={() => navigate('/report')}>
              <ScrollText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Open World Report</span>
            </Button>
          </div>
        </Panel>

        <Panel tone="linen" className="flex flex-col justify-between gap-4 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <p className="text-xs font-medium text-[#704214] font-ui">
              Stewardship · {world.energy}/{world.maxEnergy} Action Points Remaining
            </p>
            <h2 className="font-display text-xl font-semibold text-[#030001]">
              Grow the Settlement
            </h2>
            <p className="text-sm text-[#3B352C]">
              Send settlers to forage groves, gather shorestone, plant small farms, or construct new buildings.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="secondary" onClick={() => navigate('/actions')}>
              <Hammer className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Actions &amp; Building</span>
            </Button>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#704214] tabular-nums">
              <GoldIcon className="w-3.5 h-3.5 shrink-0" />
              <span>
                Wealth: {wealth.tier} ({wealth.score}) · {wealth.tradeReadinessLabel}
              </span>
            </div>
          </div>
        </Panel>
      </div>

      {/* World Settings & Safe Start a New World Management */}
      <Panel className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 min-w-0">
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-medium text-[#52796F] font-ui">
            World Charter · {emblemSpec.label} · {modeSpec.name}
          </p>
          <p className="text-sm text-[#3B352C]">
            Island <span className="font-semibold text-[#030001]">{world.islandName}</span> (seed{' '}
            <span className="font-mono text-xs">{world.seedPhrase}</span>) is saved locally in your browser.
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={() => setResetOpen(true)}
          className="self-start sm:self-center shrink-0"
        >
          <RotateCcw className="w-4 h-4 shrink-0 text-[#704214]" aria-hidden="true" />
          <span>Start a New World</span>
        </Button>
      </Panel>

      <ResetWorldModal
        open={resetOpen}
        worldName={world.name}
        onCancel={() => setResetOpen(false)}
        onConfirmReset={handleConfirmReset}
      />
    </div>
  );
}

