import { ArrowRight, Compass, Home, Landmark, MapPin, Ship } from 'lucide-react';
import { BIOME_CATALOG } from '../../data';
import { calculateCivilizationWealth } from '../../engine/gold';
import type { AtlasIslandSpec, WorldState } from '../../types';
import { formatDayLabel } from '../../utilities';
import { Button } from '../ui/Button';
import { Panel } from '../ui/Panel';

interface IslandProfileProps {
  island: AtlasIslandSpec;
  world: WorldState | null;
  onVisitHome: () => void;
  onOpenPreview: (island: AtlasIslandSpec) => void;
  onChartStraitShortcut: () => void;
}

export function IslandProfile({
  island,
  world,
  onVisitHome,
  onOpenPreview,
  onChartStraitShortcut,
}: IslandProfileProps) {
  const isHome = island.kind === 'home';
  const biome = BIOME_CATALOG[isHome && world ? world.biomeId : island.biomeId];
  const exploredIds = world?.environmentEffects.exploredNeighborIds ?? [
    'neighbor-oakhaven',
    'neighbor-alder',
  ];
  const isCharted = isHome || exploredIds.includes(island.id);
  const wealth = world ? calculateCivilizationWealth(world) : null;
  const goldDiscoveredHere = Boolean(
    world?.goldState?.discoveredAreas.includes(`explore:${island.id}`) ||
      world?.goldState?.discoveredAreas.includes(island.id)
  );

  const displayName = isHome && world ? world.name : island.name;
  const stage = isHome && world ? world.era : island.era;
  const pop = isHome && world ? world.population : island.population;

  const explorationStatus = isHome
    ? 'Home Island'
    : isCharted
      ? 'Charted Horizon'
      : 'Uncharted Frontier';

  return (
    <Panel tone="linen" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[rgba(112,66,20,0.14)] pb-3">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#52796F] font-ui flex items-center gap-1.5">
            {isHome ? (
              <Home className="w-3.5 h-3.5 text-[#01411C]" aria-hidden="true" />
            ) : (
              <Compass className="w-3.5 h-3.5 text-[#52796F]" aria-hidden="true" />
            )}
            <span>
              {isHome ? 'Home Island' : `${island.relation} Neighbor`} · {biome.name} Biome
            </span>
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#030001]">
            {displayName}
            {isHome ? ' — You' : ''}
          </h2>
        </div>

        <span className="text-xs font-semibold text-[#01411C] tabular-nums">
          {explorationStatus}
        </span>
      </div>

      <p className="text-sm text-[#3B352C] leading-relaxed">{island.description}</p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-[12px] border border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] p-3.5 text-xs">
        <div>
          <p className="text-[#5E574C]">Biome</p>
          <p className="font-semibold text-[#030001]">{biome.name}</p>
        </div>
        <div>
          <p className="text-[#5E574C]">Settlement Stage</p>
          <p className="font-semibold text-[#030001]">
            {isCharted ? stage : 'Unverified'}
            {isHome && world ? ` (${formatDayLabel(world.day)})` : ''}
          </p>
        </div>
        <div>
          <p className="text-[#5E574C]">Population</p>
          <p className="font-semibold text-[#030001] tabular-nums">
            {pop !== null && isCharted ? `${pop} settlers` : 'Unverified'}
          </p>
        </div>
        <div>
          <p className="text-[#5E574C]">Steward</p>
          <p className="font-semibold text-[#030001] truncate">{island.stewardHandle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#704214]">Known Resources</p>
          <p className="text-sm font-medium text-[#030001]">
            {isHome && wealth
              ? `${island.knownResources.join(' · ')} · ${wealth.goldReserves} Gold (${wealth.tradeReadinessLabel})`
              : isCharted
                ? `${island.knownResources.join(' · ')}${goldDiscoveredHere ? ' · Sea-Chart Gold Reserve' : ''}`
                : 'Unverified horizon stores (chart strait to confirm)'}
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-[#704214] inline-flex items-center gap-1.5">
            <Landmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Discovered Landmarks</span>
          </p>
          <p className="text-sm font-medium text-[#030001]">
            {isCharted
              ? island.discoveredLandmarks.join(' · ')
              : 'Fog-veiled shoreline — chart this strait in Actions'}
          </p>
        </div>
      </div>

      <div className="pt-1 flex flex-wrap items-center gap-3">
        {isHome ? (
          <Button variant="primary" onClick={onVisitHome}>
            <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Visit My Island</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Button>
        ) : (
          <>
            <Button variant="primary" onClick={() => onOpenPreview(island)}>
              <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Explore Island Preview</span>
            </Button>
            {!isCharted && (
              <Button variant="secondary" onClick={onChartStraitShortcut}>
                <Ship className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Chart Strait in Actions</span>
              </Button>
            )}
          </>
        )}
      </div>
    </Panel>
  );
}
