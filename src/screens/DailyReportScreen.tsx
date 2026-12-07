import {
  Award,
  ChevronDown,
  ChevronUp,
  Compass,
  Feather,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  AchievementHistory,
  ArchitectLevel,
  AudioSettings,
  Button,
  EmptyWorldNotice,
  Panel,
  ScreenHeader,
} from '../components';
import { MilestoneTimeline } from '../components/atlas/MilestoneTimeline';
import { WorldMapNavigator } from '../components/atlas/WorldMapNavigator';
import {
  WorldReportMap,
  type WorldReportMapHandle,
} from '../components/atlas/WorldReportMap';
import { BIOME_CATALOG, BUILDING_CATALOG, getWorldModeSpec } from '../data';
import { calculateCivilizationWealth } from '../engine/gold';
import { deriveAtlasMilestones } from '../engine/milestones';
import { useWorld } from '../hooks';
import type { AtlasMilestone } from '../types';
import { cn, formatDayLabel, formatResourceSummary } from '../utilities';

export function DailyReportScreen() {
  const { world, advanceDay } = useWorld();
  const mapRef = useRef<WorldReportMapHandle>(null);

  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>('ms-first-hearth');
  const [mobileReportOpen, setMobileReportOpen] = useState(true);
  const [navSync, setNavSync] = useState({
    isVertical: false,
    mapWidth: 1200,
    mapHeight: 520,
    viewportRect: { x: 0, y: 0, width: 1200, height: 520 },
  });

  const milestones = useMemo(
    () => (world ? deriveAtlasMilestones(world) : []),
    [world]
  );

  const handleViewportSync = useCallback(
    (info: {
      isVertical: boolean;
      mapWidth: number;
      mapHeight: number;
      viewportRect: { x: number; y: number; width: number; height: number };
    }) => {
      setNavSync(info);
    },
    []
  );

  const activeMilestone: AtlasMilestone | undefined =
    milestones.find((m) => m.id === selectedMilestoneId) ?? milestones[0];
  const activeReport = world
    ? world.reports.find((r) => r.day === selectedDay) ?? world.reports[0]
    : undefined;

  const dayReportSummary = useMemo(() => {
    if (!world || !activeReport) return [];

    const reportDay = activeReport.day;
    const summaryItems: Array<{ id: string; title: string; note: string }> = [];

    // 1. Founding event for Day 1
    if (reportDay === 1 && activeReport.entries[0]) {
      summaryItems.push({
        id: activeReport.entries[0].id,
        title: activeReport.entries[0].title,
        note: activeReport.entries[0].note,
      });
    }

    // 2. Harvests & morning production (when advancing into Day 2+)
    if (reportDay > 1) {
      const priorFarms = world.buildings.filter(
        (b) =>
          b.builtOnDay < reportDay &&
          (b.blueprintId === 'small_farm' || b.blueprintId === 'terraced_garden')
      );
      const netParts = formatResourceSummary(activeReport.netDelta);
      if (priorFarms.length > 0 && (activeReport.netDelta.grain ?? 0) > 0) {
        summaryItems.push({
          id: `dyn-harvest-${reportDay}`,
          title: 'Harvests & Morning Stores',
          note: `${priorFarms.length} cultivated farm plot${priorFarms.length === 1 ? '' : 's'} yielded ${activeReport.netDelta.grain} Grain (${netParts}).`,
        });
      } else if (
        (activeReport.netDelta.grain ?? 0) > 0 ||
        (activeReport.netDelta.timber ?? 0) > 0 ||
        (activeReport.netDelta.stone ?? 0) > 0 ||
        (activeReport.netDelta.harmony ?? 0) > 0 ||
        (activeReport.netDelta.gold ?? 0) > 0
      ) {
        summaryItems.push({
          id: `dyn-yield-${reportDay}`,
          title: 'Morning Settlement Yield',
          note: `Island stores increased by ${netParts}.`,
        });
      }
    }

    // 3. Completed construction on this report day (deduplicated from actionLog)
    const builtToday = world.buildings.filter((b) => b.builtOnDay === reportDay);
    if (builtToday.length > 0) {
      const counts = new Map<string, number>();
      for (const b of builtToday) {
        const name =
          BUILDING_CATALOG.find((item) => item.id === b.blueprintId)?.name ?? b.blueprintId;
        counts.set(name, (counts.get(name) ?? 0) + 1);
      }
      const namesList = Array.from(counts.entries()).map(([name, count]) =>
        count > 1 ? `${name} ×${count}` : name
      );
      summaryItems.push({
        id: `dyn-build-${reportDay}`,
        title: 'Completed Construction',
        note: `Constructed ${namesList.join(', ')}.`,
      });
    }

    // 4. Day 3+ Land Expansion completed on this day
    if (world.landExpansion?.expanded && world.landExpansion.expandedOnDay === reportDay) {
      summaryItems.push({
        id: `dyn-expansion-${reportDay}`,
        title: 'Island Land Expansion',
        note: `Expanded island coastline by ${world.landExpansion.areaIncreasePercent}%, opening new eastern building ground.`,
      });
    }

    // 5. Significant logged events (research, gold, expeditions, upgrades, stewardship) omitting redundant build logs
    const dayLogs = world.actionLog.filter(
      (log) => log.day === reportDay && !log.actionId.startsWith('build_')
    );
    const seenIds = new Set<string>();
    const notableActions: string[] = [];

    for (const log of dayLogs) {
      if (seenIds.has(log.id)) continue;
      seenIds.add(log.id);

      const isMajor =
        log.actionId === 'chart_strait' ||
        log.actionId === 'gold_deposit_gather' ||
        log.actionId === 'gold_building_upgrade' ||
        log.actionId.startsWith('research_');

      if (isMajor) {
        const deltaStr = log.resourceDelta ? formatResourceSummary(log.resourceDelta) : '';
        summaryItems.push({
          id: `dyn-log-${log.id}`,
          title: log.label,
          note: deltaStr && deltaStr !== 'No resource change' ? `${log.summary} (${deltaStr})` : log.summary,
        });
      } else {
        const deltaStr = log.resourceDelta ? formatResourceSummary(log.resourceDelta) : '';
        notableActions.push(
          deltaStr && deltaStr !== 'No resource change' ? `${log.label} (${deltaStr})` : log.label
        );
      }
    }

    if (notableActions.length > 0) {
      summaryItems.push({
        id: `dyn-steward-${reportDay}`,
        title: 'Stewardship & Gathering',
        note: notableActions.join(' · '),
      });
    }

    if (summaryItems.length === 0) {
      summaryItems.push({
        id: `dyn-quiet-${reportDay}`,
        title: 'Quiet Day',
        note: `No harvests, completed construction, or expeditions recorded on ${formatDayLabel(reportDay)}.`,
      });
    }

    return summaryItems;
  }, [activeReport, world]);

  if (!world) {
    return (
      <div className="space-y-6">
        <ScreenHeader
          kicker="World Report"
          title="Civilization Landscape & Chronicle"
          subtitle="Explore your evolving home island, milestone timeline, and daily chronicle."
        />
        <EmptyWorldNotice screenTitle="World Report" />
      </div>
    );
  }

  const biome = BIOME_CATALOG[world.biomeId];
  const modeSpec = getWorldModeSpec(world.worldMode);
  const wealth = calculateCivilizationWealth(world);

  const handleSelectMilestone = (ms: AtlasMilestone) => {
    setSelectedMilestoneId(ms.id);
    setMobileReportOpen(true);
    mapRef.current?.focusMilestone(ms);

    if (ms.dayAchieved) {
      const matchingReport = world.reports.find((r) => r.day === ms.dayAchieved);
      if (matchingReport) {
        setSelectedDay(matchingReport.day);
      } else {
        setSelectedDay(world.reports[0]?.day ?? null);
      }
    }
  };

  const reportPanelContent = (
    <div className="space-y-5 min-w-0">
      {/* Selected Milestone Summary */}
      {activeMilestone && (
        <div className="rounded-[12px] border border-[rgba(112,66,20,0.18)] bg-[#F5F2E9] p-4 space-y-1.5 min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#52796F] font-ui">
            <span className="inline-flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {activeMilestone.status === 'achieved'
                  ? `Milestone · ${formatDayLabel(activeMilestone.dayAchieved ?? 1)}`
                  : 'Uncharted Horizon'}
              </span>
            </span>
          </div>
          <h3 className="font-display text-xl font-semibold text-[#030001]">
            {activeMilestone.title}
          </h3>
          <p className="text-sm text-[#3B352C]">{activeMilestone.summary}</p>
          <p className="text-xs text-[#704214] pt-0.5">{activeMilestone.discoveryNote}</p>
        </div>
      )}

      {/* Civilization Snapshot */}
      <div className="border-y border-[rgba(112,66,20,0.14)] py-3 grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-xs">
        <div>
          <span className="text-[#5E574C]">Island &amp; Mode: </span>
          <span className="font-semibold text-[#030001]">
            {world.islandName} · {modeSpec.name}
          </span>
        </div>
        <div>
          <span className="text-[#5E574C]">Era &amp; Biome: </span>
          <span className="font-semibold text-[#030001]">
            {world.era} · {biome.name}
          </span>
        </div>
        <div>
          <span className="text-[#5E574C]">Population: </span>
          <span className="font-semibold text-[#030001] tabular-nums">
            {world.population} settlers
          </span>
        </div>
        <div>
          <span className="text-[#5E574C]">Structures: </span>
          <span className="font-semibold text-[#030001] tabular-nums">
            {world.buildings.length} built
          </span>
        </div>
        <div>
          <span className="text-[#5E574C]">Gold Reserves: </span>
          <span className="font-semibold text-[#704214] tabular-nums">
            {world.resources.gold ?? 0} Gold
          </span>
        </div>
        <div>
          <span className="text-[#5E574C]">Wealth Standing: </span>
          <span className="font-semibold text-[#01411C] tabular-nums">
            {wealth.tier} ({wealth.score})
          </span>
        </div>
      </div>

      {/* Selected Day Report & Resource Changes */}
      {activeReport && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52796F]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Feather className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">
                {formatDayLabel(activeReport.day)} · {activeReport.seasonLabel} ·{' '}
                {activeReport.weatherLabel}
              </span>
            </span>
            <span className="font-semibold text-[#704214] tabular-nums">
              {formatResourceSummary(activeReport.netDelta)}
            </span>
          </div>

          <div className="space-y-2.5">
            {dayReportSummary.map((entry) => (
              <article key={entry.id} className="space-y-1">
                <h4 className="font-display text-base font-semibold text-[#01411C]">
                  {entry.title}
                </h4>
                <p className="text-sm text-[#3B352C] leading-relaxed">{entry.note}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Daily Ledger Switcher */}
      <div className="space-y-2 pt-2 border-t border-[rgba(112,66,20,0.12)]">
        <p className="text-xs font-medium text-[#5E574C] font-ui">Daily Ledger</p>
        <div className="flex flex-wrap gap-1.5">
          {world.reports.map((report) => {
            const isSelected = activeReport?.day === report.day;
            return (
              <button
                key={report.day}
                type="button"
                onClick={() => setSelectedDay(report.day)}
                className={cn(
                  'rounded-[8px] px-3 py-1.5 text-xs font-medium border cursor-pointer transition-colors tabular-nums',
                  isSelected
                    ? 'bg-[#01411C] text-[#F5F2E9] border-[#01411C]'
                    : 'bg-[#F5F2E9] text-[#3B352C] border-[rgba(112,66,20,0.16)] hover:border-[#7F5933]'
                )}
              >
                {formatDayLabel(report.day)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Architect Rank, XP & Achievements */}
      <div className="space-y-3 pt-2 border-t border-[rgba(112,66,20,0.12)]">
        <div className="flex items-center justify-between text-xs text-[#704214] font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Total Architect XP</span>
          </span>
          <span className="tabular-nums">{world.progression.totalXp} XP</span>
        </div>
        <ArchitectLevel totalXp={world.progression.totalXp} />

        <div className="space-y-2">
          <p className="text-xs font-medium text-[#5E574C] font-ui inline-flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-[#704214]" aria-hidden="true" />
            <span>
              Achievement History ({world.progression.achievements.length})
            </span>
          </p>
          <AchievementHistory achievements={world.progression.achievements} />
        </div>
      </div>

      {/* Audio & Chime Preferences */}
      <div className="pt-2 border-t border-[rgba(112,66,20,0.12)]">
        <AudioSettings />
      </div>
    </div>
  );

  return (
    <div className="space-y-6 min-w-0">
      <ScreenHeader
        kicker={`World Report · ${world.name} · ${biome.name}`}
        title="World Report & Island Landscape"
        subtitle="Explore your living island, trace historical milestones, and inspect daily reports without obscuring the map."
        action={
          <Button variant="accent" onClick={advanceDay}>
            <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Advance to Day {world.day + 1}</span>
          </Button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Main Column: 1) Map -> 2) Milestone Timeline -> 3) Map Navigator */}
        <div className="xl:col-span-8 space-y-5 min-w-0">
          <WorldReportMap
            ref={mapRef}
            world={world}
            milestones={milestones}
            selectedMilestoneId={activeMilestone?.id ?? ''}
            onSelectMilestone={handleSelectMilestone}
            onViewportSync={handleViewportSync}
          />

          <MilestoneTimeline
            milestones={milestones}
            selectedMilestoneId={activeMilestone?.id ?? ''}
            onSelectMilestone={handleSelectMilestone}
          />

          <WorldMapNavigator
            world={world}
            milestones={milestones}
            selectedMilestoneId={activeMilestone?.id ?? ''}
            isVertical={navSync.isVertical}
            mapWidth={navSync.mapWidth}
            mapHeight={navSync.mapHeight}
            viewportRect={navSync.viewportRect}
            onJumpToMapPoint={(mx, my) => mapRef.current?.focusPoint(mx, my)}
          />
        </div>

        {/* Desktop Non-Obscuring Selected Milestone Report Folio */}
        <Panel className="hidden xl:block xl:col-span-4 xl:sticky xl:top-6 min-w-0">
          {reportPanelContent}
        </Panel>

        {/* Tablet & Mobile Collapsible Milestone Report Drawer */}
        <Panel className="xl:hidden min-w-0">
          <button
            type="button"
            onClick={() => setMobileReportOpen((open) => !open)}
            className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#52796F] font-ui">
                Selected Milestone Report · {formatDayLabel(activeReport?.day ?? world.day)}
              </p>
              <p className="font-display text-lg font-semibold text-[#030001] truncate">
                {activeMilestone?.title ?? 'Chronicle'}
              </p>
            </div>
            {mobileReportOpen ? (
              <ChevronUp className="w-5 h-5 text-[#01411C] shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[#01411C] shrink-0" aria-hidden="true" />
            )}
          </button>

          {mobileReportOpen && (
            <div className="mt-4 pt-4 border-t border-[rgba(112,66,20,0.14)]">
              {reportPanelContent}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
