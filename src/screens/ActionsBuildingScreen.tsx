import { Check, Hammer, Lock } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BuildingPreviewCanvas,
  Button,
  EmptyWorldNotice,
  LandExpansionCard,
  Panel,
  ResourceBar,
  ScreenHeader,
} from '../components';
import { ActionHistory } from '../components/actions/ActionHistory';
import { StewardshipActions } from '../components/actions/StewardshipActions';
import { ResearchTrack } from '../components/research/ResearchTrack';
import { BIOME_CATALOG, BUILDING_CATALOG } from '../data';
import {
  canAffordCost,
  getEffectiveBuildingCost,
  getEffectiveDailyYield,
  isBlueprintUnlocked,
} from '../engine';
import { useWorld } from '../hooks';
import { cn, formatDayLabel, formatResourceSummary } from '../utilities';

export function ActionsBuildingScreen() {
  const { world, runAction, placeBuilding, startResearch, activateLandExpansion } =
    useWorld();
  const navigate = useNavigate();
  const [selectedBlueprintId, setSelectedBlueprintId] = useState(
    BUILDING_CATALOG[0].id
  );

  if (!world) {
    return (
      <div className="space-y-6">
        <ScreenHeader
          kicker="Actions & Building"
          title="Stewardship & Construction"
          subtitle="Direct daily labor, inspect 3D building blueprints, and unlock research."
        />
        <EmptyWorldNotice screenTitle="Actions & Building" />
      </div>
    );
  }

  const activeBlueprint =
    BUILDING_CATALOG.find((b) => b.id === selectedBlueprintId) ?? BUILDING_CATALOG[0];

  const unlockedActive = isBlueprintUnlocked(world, activeBlueprint);
  const activeCost = getEffectiveBuildingCost(world, activeBlueprint);
  const openTileForActive = world.tiles.find(
    (tile) =>
      tile.buildingId === null &&
      activeBlueprint.allowedTerrain.includes(tile.terrain)
  );
  const canBuildActive =
    unlockedActive &&
    Boolean(openTileForActive) &&
    world.energy >= activeBlueprint.apCost &&
    canAffordCost(world.resources, activeCost);

  const effectiveYield = getEffectiveDailyYield(world, activeBlueprint);

  return (
    <div className="space-y-6 min-w-0">
      <ScreenHeader
        kicker={`Actions & Building · ${BIOME_CATALOG[world.biomeId].name} · ${formatDayLabel(world.day)}`}
        title={`Craft & Tend ${world.name}`}
        subtitle="Direct daily stewardship, establish farms and landmarks, and advance island research."
      />

      <ResourceBar
        resources={world.resources}
        energy={world.energy}
        maxEnergy={world.maxEnergy}
      />

      {/* Day 3 Land Expansion Action */}
      <LandExpansionCard
        world={world}
        onActivate={() => {
          if (activateLandExpansion()) {
            navigate('/island');
          }
        }}
      />

      {/* Daily Stewardship Actions & Island Research Track */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <StewardshipActions world={world} onRunAction={runAction} />
        <ResearchTrack world={world} onStartResearch={startResearch} />
      </div>

      {/* Construction Showcase: Live 3D Asset Preview + Blueprint Catalog */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Panel tone="sand" className="lg:col-span-5 flex flex-col justify-between gap-4 min-w-0">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-medium text-[#704214] font-ui">
              3D Structure Preview · {activeBlueprint.category}
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#030001] break-words">
              {activeBlueprint.name}
            </h2>
          </div>

          <div className="h-[240px] sm:h-[260px] w-full">
            <BuildingPreviewCanvas
              blueprintId={activeBlueprint.id}
              biomeId={world.biomeId}
            />
          </div>

          <div className="space-y-3 border-t border-[rgba(112,66,20,0.14)] pt-3 min-w-0">
            <p className="text-sm text-[#3B352C]">{activeBlueprint.summary}</p>
            <div className="text-xs text-[#3B352C] space-y-1 tabular-nums">
              <p>
                Cost: <span className="font-semibold">{activeBlueprint.apCost} AP</span> ·{' '}
                {formatResourceSummary(activeCost)}
              </p>
              <p>
                Terrain: <span className="capitalize">{activeBlueprint.allowedTerrain.join(', ')}</span> · Daily Yield:{' '}
                {formatResourceSummary(effectiveYield)}
              </p>
            </div>
            <Button
              disabled={!canBuildActive}
              onClick={() => {
                if (openTileForActive) {
                  placeBuilding(activeBlueprint, openTileForActive.id);
                }
              }}
              className="w-full"
            >
              {!unlockedActive ? (
                <>
                  <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Unlock via Terrace Irrigation Research</span>
                </>
              ) : openTileForActive ? (
                <>
                  <Hammer className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    Build on {openTileForActive.terrain} ({openTileForActive.col + 1},{' '}
                    {openTileForActive.row + 1})
                  </span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>No Open Compatible Plots</span>
                </>
              )}
            </Button>
          </div>
        </Panel>

        <Panel className="lg:col-span-7 space-y-4 min-w-0">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#030001]">
              Construction &amp; Farming Catalog
            </h2>
            <p className="text-xs text-[#5E574C]">
              Start with a Small Farm on open meadow ground; research Terrace Irrigation to unlock Terraced Farms.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BUILDING_CATALOG.map((bp) => {
              const isSelected = bp.id === activeBlueprint.id;
              const unlocked = isBlueprintUnlocked(world, bp);
              const bpCost = getEffectiveBuildingCost(world, bp);
              const compatible = world.tiles.some(
                (t) => t.buildingId === null && bp.allowedTerrain.includes(t.terrain)
              );
              const priority = world.leadership?.constructionPriority ?? 'farm';
              const isArchitectPriority =
                (priority === 'farm' && (bp.id === 'small_farm' || bp.id === 'terraced_farm')) ||
                (priority === 'settlement' && (bp.id === 'timber_hearth' || bp.id === 'community_hall')) ||
                (priority === 'storage' && (bp.id === 'quarry_cairn' || bp.id === 'watch_lantern')) ||
                (priority === 'coastal' && bp.id === 'watch_lantern');

              return (
                <button
                  key={bp.id}
                  type="button"
                  onClick={() => setSelectedBlueprintId(bp.id)}
                  className={cn(
                    'text-left rounded-[12px] p-3.5 border transition-colors cursor-pointer space-y-1.5 min-w-0',
                    isSelected
                      ? 'bg-[#C8D5B9]/45 border-[#01411C]'
                      : isArchitectPriority
                        ? 'bg-[#FAF8F2] border-[#2E8B57]/45 hover:border-[#01411C]'
                        : 'bg-[#F5F2E9] border-[rgba(112,66,20,0.14)] hover:border-[#7F5933]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span className="font-display text-base font-semibold text-[#030001] break-words">
                      {bp.name}
                    </span>
                    <span className="text-xs font-medium text-[#01411C] tabular-nums inline-flex items-center gap-1 shrink-0">
                      {!unlocked && <Lock className="w-3 h-3 text-[#704214]" aria-hidden="true" />}
                      <span>{bp.apCost} AP</span>
                    </span>
                  </div>
                  {isArchitectPriority && (
                    <p className="text-[10px] font-semibold text-[#01411C]">
                      Architect Construction Priority
                    </p>
                  )}
                  <p className="text-xs text-[#3B352C]">{bp.summary}</p>
                  <p className="text-[11px] text-[#704214] tabular-nums break-words">
                    {unlocked
                      ? `${formatResourceSummary(bpCost)} · ${compatible ? 'Plot ready' : 'Plots full'}`
                      : 'Requires Terrace Irrigation research'}
                  </p>
                </button>
              );
            })}
          </div>
        </Panel>
      </div>

      {/* Persistent Activity History */}
      <ActionHistory entries={world.actionLog} currentDay={world.day} />
    </div>
  );
}

