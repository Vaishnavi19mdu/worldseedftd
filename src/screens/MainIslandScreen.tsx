import { Hammer, MapPin, ScrollText, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  CameraControls,
  EmptyWorldNotice,
  LandExpansionCard,
  Panel,
  ResourceBar,
  ScreenHeader,
  WorldInspector,
  WorldScene,
} from '../components';
import type { CameraActionSignal } from '../components/world3d/WorldCamera';
import { BIOME_CATALOG, BUILDING_CATALOG } from '../data';
import { buildSettlerPlans, getLandMetrics } from '../engine';
import { useWorld } from '../hooks';
import type { IslandTile } from '../types';
import { formatDayLabel } from '../utilities';

export function MainIslandScreen() {
  const {
    world,
    approvalPulse,
    placeBuilding,
    collectGoldDeposit,
    upgradeBuildingWithGold,
    mapHighlight,
    clearMapHighlight,
    expansionCinematicActive,
    expansionGlowActive,
    activateLandExpansion,
  } = useWorld();
  const navigate = useNavigate();
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [hoveredTileId, setHoveredTileId] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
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
          kicker="My Island"
          title="Island Terrain"
          subtitle="Inspect your terrain regions, natural features, and settlement structures."
        />
        <EmptyWorldNotice screenTitle="My Island" />
      </div>
    );
  }

  const biome = BIOME_CATALOG[world.biomeId];
  const landMetrics = getLandMetrics(world);
  const selectedTile =
    world.tiles.find((t) => t.id === selectedTileId) ??
    (mapHighlight?.tileId
      ? world.tiles.find((t) => t.id === mapHighlight.tileId)
      : undefined) ??
    world.tiles.find((t) => t.col === 2 && t.row === 2) ??
    world.tiles[0];

  const handleSelectTile = (tile: IslandTile) => {
    setSelectedTileId(tile.id);
    setMobileSheetOpen(true);
  };

  const handlePlaceBuilding = (blueprintId: string, tileId: string) => {
    const bp = BUILDING_CATALOG.find((item) => item.id === blueprintId);
    if (!bp) return;
    placeBuilding(bp, tileId);
  };

  return (
    <div className="space-y-4">
      <ScreenHeader
        kicker={`My Island · ${biome.name} · ${formatDayLabel(world.day)}`}
        title={world.name}
        subtitle="Click or tap any region on the continuous terrain to inspect soil, elevation, and construction."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => navigate('/actions')}>
              <Hammer className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>All Actions</span>
            </Button>
            <Button onClick={() => navigate('/report')}>
              <ScrollText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Chronicle</span>
            </Button>
          </div>
        }
      />

      <ResourceBar
        resources={world.resources}
        energy={world.energy}
        maxEnergy={world.maxEnergy}
      />

      {/* Day 3 Land Expansion Preview / Activation / Active Status */}
      <LandExpansionCard
        world={world}
        onActivate={activateLandExpansion}
        compact
      />

      {/* Contextual Highlight Message When Arriving via View Your Map */}
      {mapHighlight && (
        <div
          role="status"
          className="rounded-[12px] border border-[#01411C]/30 bg-[#C8D5B9]/65 px-4 py-2.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <MapPin className="w-4 h-4 text-[#01411C] shrink-0" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-medium text-[#01411C]">
              {mapHighlight.mapMessage}
            </p>
          </div>
          <button
            type="button"
            onClick={clearMapHighlight}
            aria-label="Clear map highlight"
            className="w-7 h-7 inline-flex items-center justify-center rounded-md text-[#01411C] hover:bg-[#F5F2E9]/75 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Maximum Usable 3D Island Viewport */}
        <div className="lg:col-span-8 xl:col-span-9 relative h-[54vh] min-h-[380px] lg:h-[calc(100vh-14.5rem)] lg:min-h-[480px] rounded-[16px] overflow-hidden border border-[rgba(112,66,20,0.18)] shadow-[0_4px_18px_rgba(3,0,1,0.06)]">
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
            mapHighlight={mapHighlight}
            approvalPulse={approvalPulse}
            isExpanded={Boolean(world.landExpansion?.expanded)}
            expansionCinematicActive={expansionCinematicActive}
            expansionGlowActive={expansionGlowActive}
            selectedTileId={selectedTile?.id ?? null}
            hoveredTileId={hoveredTileId}
            onSelectTile={handleSelectTile}
            onHoverTile={(tile) => setHoveredTileId(tile?.id ?? null)}
            interactiveTiles={true}
            interactiveCamera={true}
            showInhabitants={true}
            cameraPosition={[10.8, 8.8, 10.8]}
            cameraTarget={[0, 0.55, 0]}
            cameraSignal={camSignal}
          />

          {/* Camera Controls */}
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

          {/* Mobile Quick Open Inspector Bar (only when sheet is closed) */}
          {!mobileSheetOpen && selectedTile && (
            <div className="lg:hidden absolute bottom-3 left-3 right-16 z-10 flex items-center justify-between gap-2 rounded-[12px] border border-[rgba(112,66,20,0.2)] bg-[#F5F2E9]/95 px-3.5 py-2 shadow-sm">
              <div className="text-xs min-w-0">
                <p className="font-semibold capitalize text-[#030001] truncate">
                  {selectedTile.terrain} ({selectedTile.col + 1}, {selectedTile.row + 1})
                </p>
                <p className="text-[#5E574C]">
                  {selectedTile.buildingId ? 'Built plot' : 'Open ground'}
                </p>
              </div>
              <Button
                variant="primary"
                onClick={() => setMobileSheetOpen(true)}
                className="px-3 py-1.5 min-h-[38px] text-xs"
              >
                Inspect
              </Button>
            </div>
          )}
        </div>

        {/* Desktop Docked Tile Inspector */}
        <Panel className="hidden lg:flex lg:col-span-4 xl:col-span-3 flex-col justify-between">
          <WorldInspector
            tile={selectedTile}
            world={world}
            onPlaceBuilding={handlePlaceBuilding}
            onUpgradeBuilding={upgradeBuildingWithGold}
          />
          <div className="pt-4 mt-4 border-t border-[rgba(112,66,20,0.12)] text-xs text-[#5E574C] tabular-nums">
            {landMetrics.totalTiles} interactive terrain regions ({landMetrics.openBuildableTiles} open) mapped onto continuous terrain.
          </div>
        </Panel>
      </div>

      {/* Mobile & Tablet Tile Inspector Bottom Sheet */}
      {mobileSheetOpen && (
        <div
          className="lg:hidden fixed inset-x-0 bottom-16 z-40 px-3 pb-2"
          role="dialog"
          aria-label="Selected plot inspector"
        >
          <div className="rounded-[16px] border border-[rgba(112,66,20,0.22)] bg-[#FAF8F2] p-4 shadow-[0_-6px_24px_rgba(3,0,1,0.14)] max-h-[55vh] overflow-y-auto">
            <div className="flex justify-end mb-1">
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Close inspector"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#5E574C] hover:bg-[#E2DFD2]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <WorldInspector
              tile={selectedTile}
              world={world}
              onPlaceBuilding={handlePlaceBuilding}
              onUpgradeBuilding={upgradeBuildingWithGold}
            />
          </div>
        </div>
      )}
    </div>
  );
}
