import {
  BookOpen,
  Calendar,
  Hammer,
  MapPin,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArchitectDesk,
  ArchitectIcon,
  Button,
  CameraControls,
  EmptyWorldNotice,
  LeadershipJournal,
  Panel,
  ScreenHeader,
  VillagerReactionBanner,
  WorldScene,
} from '../components';
import { ArchitectAppearanceCustomizer } from '../components/leader/ArchitectAppearanceCustomizer';
import type { CameraActionSignal } from '../components/world3d/WorldCamera';
import {
  BIOME_CATALOG,
  getArchitectHeadgearSpec,
  getArchitectMetallicSpec,
} from '../data';
import {
  buildSettlerPlans,
  calculateCivilizationWealth,
  sumWorkAllocations,
} from '../engine';
import { useWorld } from '../hooks';
import { formatDayLabel } from '../utilities';

export function LeaderScreen() {
  const {
    world,
    approvalPulse,
    setClothingColor,
    collectGoldDeposit,
    updateArchitectAppearance,
    assignVillageWork,
    setGatheringPriority,
    setConstructionPriority,
    setExplorationDirective,
    confirmLeadershipDecision,
  } = useWorld();
  const navigate = useNavigate();

  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [fullJournalOpen, setFullJournalOpen] = useState(false);
  const [camSignal, setCamSignal] = useState<CameraActionSignal>({
    resetCounter: 0,
    zoomStep: 0,
    zoomCounter: 0,
  });

  const settlerPlans = useMemo(
    () => (world ? buildSettlerPlans(world) : []),
    [world]
  );

  if (!world) {
    return (
      <div className="space-y-6">
        <ScreenHeader
          kicker="The Architect"
          title="The Architect"
          subtitle="Guide your people. Shape your civilization."
        />
        <EmptyWorldNotice screenTitle="The Architect" />
      </div>
    );
  }

  const biome = BIOME_CATALOG[world.biomeId];
  const metalSpec = getArchitectMetallicSpec(world.architect?.metallicDetail);
  const headgearSpec = getArchitectHeadgearSpec(world.architect?.headgearId);
  const wealth = calculateCivilizationWealth(world);
  const recentJournal = world.leadership.journal.slice(0, 4);
  const alloc = world.leadership.workAllocations;
  const totalAssigned = sumWorkAllocations(alloc);

  return (
    <div className="space-y-6 min-w-0">
      {/* HEADER — The Architect Identity + Customize Appearance */}
      <Panel
        tone="linen"
        className="space-y-4 min-w-0"
        style={{ borderColor: `${metalSpec.primaryHex}80` }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div
              className="rounded-full p-1.5 border-2 bg-[#F5F2E9] shrink-0"
              style={{ borderColor: metalSpec.primaryHex }}
            >
              <ArchitectIcon
                clothingColorId={world.clothingColorId}
                metallicDetail={world.architect?.metallicDetail}
                headgearId={world.architect?.headgearId}
                size="lg"
              />
            </div>

            <div className="min-w-0 space-y-1">
              <p className="text-xs font-medium text-[#52796F] font-ui">
                {world.name} · {biome.name} · {formatDayLabel(world.day)}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#030001] leading-tight">
                The Architect
              </h1>
              <p className="text-sm text-[#3B352C]">
                Guide your people. Shape your civilization.
              </p>
              <p className="text-xs text-[#5E574C] pt-0.5">
                Wearing{' '}
                <span className="font-semibold text-[#030001]">{headgearSpec.label}</span>
                {' · '}
                <span className="font-semibold" style={{ color: metalSpec.strokeHex }}>
                  {metalSpec.label} Detailing
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant={customizerOpen ? 'primary' : 'accent'}
              onClick={() => setCustomizerOpen((open) => !open)}
            >
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {customizerOpen ? 'Hide Appearance' : 'Customize Appearance'}
              </span>
            </Button>
            <Button variant="secondary" onClick={() => navigate('/island')}>
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>My Island</span>
            </Button>
            <Button variant="secondary" onClick={() => navigate('/actions')}>
              <Hammer className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Actions</span>
            </Button>
          </div>
        </div>
      </Panel>

      {/* Expandable Appearance Customizer */}
      {customizerOpen && (
        <ArchitectAppearanceCustomizer
          clothingColorId={world.clothingColorId}
          architect={world.architect}
          onUpdateArchitect={updateArchitectAppearance}
          onSelectClothingColor={setClothingColor}
          onClose={() => setCustomizerOpen(false)}
        />
      )}

      {/* SECTIONS 1 & 2 — Today's Tasks & Decisions Awaiting You */}
      <ArchitectDesk
        world={world}
        onAssignWork={assignVillageWork}
        onSetGatheringPriority={setGatheringPriority}
        onSetConstructionPriority={setConstructionPriority}
        onSetExplorationDirective={setExplorationDirective}
        onConfirmDecision={confirmLeadershipDecision}
      />

      {/* SECTION 3 — Civilization Overview & Live Hearth Gathering */}
      <Panel className="space-y-4 min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[rgba(112,66,20,0.14)] pb-3">
          <div>
            <p className="text-xs font-medium text-[#52796F] font-ui">
              Section 3 · Settlement Pulse
            </p>
            <h2 className="font-display text-xl font-semibold text-[#030001]">
              Civilization Overview
            </h2>
          </div>
          <span className="text-xs text-[#5E574C] tabular-nums">
            {world.era} Era · {world.buildings.length} active structure
            {world.buildings.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Clean 5-Item Civilization Readout */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="rounded-[10px] border border-[rgba(112,66,20,0.14)] bg-[#F5F2E9] p-3">
            <p className="text-[11px] text-[#5E574C]">Population</p>
            <p className="font-display text-lg font-semibold text-[#030001] tabular-nums">
              {world.population} settlers
            </p>
          </div>
          <div className="rounded-[10px] border border-[rgba(112,66,20,0.14)] bg-[#F5F2E9] p-3">
            <p className="text-[11px] text-[#5E574C]">Action Points</p>
            <p className="font-display text-lg font-semibold text-[#01411C] tabular-nums">
              {world.energy}/{world.maxEnergy} AP
            </p>
          </div>
          <div className="rounded-[10px] border border-[rgba(112,66,20,0.14)] bg-[#F5F2E9] p-3">
            <p className="text-[11px] text-[#5E574C]">Settlement Stage</p>
            <p className="font-display text-lg font-semibold text-[#030001]">
              {world.era} Era
            </p>
          </div>
          <div className="rounded-[10px] border border-[rgba(112,66,20,0.14)] bg-[#F5F2E9] p-3">
            <p className="text-[11px] text-[#5E574C]">Active Assignments</p>
            <p className="font-display text-lg font-semibold text-[#030001] tabular-nums">
              {totalAssigned}/{world.population} assigned
            </p>
          </div>
          <div className="col-span-2 sm:col-span-2 lg:col-span-1 rounded-[10px] border border-[rgba(112,66,20,0.14)] bg-[#F5F2E9] p-3">
            <p className="text-[11px] text-[#5E574C]">Stores &amp; Wealth ({wealth.tier})</p>
            <p className="text-xs font-semibold text-[#030001] tabular-nums mt-0.5 leading-snug">
              {world.resources.timber}T · {world.resources.stone}S ·{' '}
              {world.resources.grain}G · {world.resources.harmony}H ·{' '}
              <span className="text-[#704214]">{world.resources.gold ?? 0}Au</span>
            </p>
          </div>
        </div>

        {/* Live 3D Hearth Scene + Villager Approval Banner */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
          <div className="xl:col-span-6 relative h-[250px] sm:h-[280px] rounded-[14px] overflow-hidden border border-[rgba(112,66,20,0.18)]">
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
              interactiveCamera={true}
              showInhabitants={true}
              cameraPosition={[7.4, 5.8, 7.4]}
              cameraTarget={[0, 0.7, 0]}
              cameraSignal={camSignal}
            />

            <div className="absolute top-3 left-3 z-10 rounded-[9px] border border-[rgba(112,66,20,0.2)] bg-[#F5F2E9]/94 px-3 py-1.5 text-[11px] font-medium text-[#01411C]">
              {approvalPulse
                ? `Villagers rallying · ${approvalPulse.taskTitle}`
                : 'Live Hearth · Confirm a task to see villagers respond'}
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

          <div className="xl:col-span-6 flex flex-col justify-between gap-3 min-w-0">
            <VillagerReactionBanner world={world} approvalPulse={approvalPulse} />
          </div>
        </div>
      </Panel>

      {/* SECTION 4 — Leadership Journal (Latest 3–4 Entries + Full History Link) */}
      <Panel tone="linen" className="space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(112,66,20,0.14)] pb-3">
          <div>
            <p className="text-xs font-medium text-[#52796F] font-ui">
              Section 4 · Chronicle of Leadership
            </p>
            <h2 className="font-display text-xl font-semibold text-[#030001]">
              Leadership Journal
            </h2>
          </div>

          <Button
            variant="secondary"
            onClick={() => setFullJournalOpen((open) => !open)}
          >
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {fullJournalOpen
                ? 'Show Recent Summary'
                : `Open Full History (${world.leadership.journal.length})`}
            </span>
          </Button>
        </div>

        {fullJournalOpen ? (
          <LeadershipJournal
            entries={world.leadership.journal}
            clothingColorId={world.clothingColorId}
            architect={world.architect}
          />
        ) : recentJournal.length === 0 ? (
          <div className="rounded-[12px] border border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] p-4 flex items-center gap-3">
            <UserCheck className="w-5 h-5 text-[#52796F] shrink-0" aria-hidden="true" />
            <p className="text-xs sm:text-sm text-[#5E574C]">
              No directives recorded yet today. Confirm a task or council decision above to record your first Architect chronicle entry.
            </p>
          </div>
        ) : (
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recentJournal.map((entry) => (
              <li
                key={entry.id}
                className="rounded-[11px] border border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#01411C] tabular-nums">
                    <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{formatDayLabel(entry.day)}</span>
                  </span>
                  {entry.xpAwarded > 0 && (
                    <span className="font-semibold text-[#704214] tabular-nums">
                      +{entry.xpAwarded} XP
                    </span>
                  )}
                </div>
                <p className="font-display text-sm font-semibold text-[#030001]">
                  {entry.title}
                </p>
                <p className="text-xs text-[#3B352C] line-clamp-2">{entry.outcome}</p>
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </div>
  );
}
