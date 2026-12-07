import { Compass, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Panel, ScreenHeader, WorldScene } from '../components';
import { ArchipelagoAtlas } from '../components/atlas/ArchipelagoAtlas';
import { IslandProfile } from '../components/atlas/IslandProfile';
import { ARCHIPELAGO_ISLANDS, BIOME_CATALOG } from '../data';
import { deriveArchipelagoEvents, generateIslandTiles } from '../engine';
import { useWorld } from '../hooks';
import type { AtlasIslandSpec } from '../types';

export function SharedUniverseScreen() {
  const { world } = useWorld();
  const navigate = useNavigate();
  const [selectedIslandId, setSelectedIslandId] = useState(
    ARCHIPELAGO_ISLANDS[0].id
  );
  const [previewIsland, setPreviewIsland] = useState<AtlasIslandSpec | null>(
    null
  );

  const selectedIsland =
    ARCHIPELAGO_ISLANDS.find((isl) => isl.id === selectedIslandId) ??
    ARCHIPELAGO_ISLANDS[0];

  const worldEvents = useMemo(() => deriveArchipelagoEvents(world), [world]);

  const previewTiles = useMemo(() => {
    if (!previewIsland) return [];
    const tiles = generateIslandTiles(
      `universe-${previewIsland.id}`,
      previewIsland.biomeId
    );
    const center = tiles.find((t) => t.col === 2 && t.row === 2);
    const lookout = tiles.find((t) => t.col === 3 && t.row === 1);
    if (center) center.buildingId = 'timber_hearth';
    if (lookout) lookout.buildingId = 'watch_lantern';
    return tiles;
  }, [previewIsland]);

  const targetIslandSpec = world?.leadership?.targetIslandId
    ? ARCHIPELAGO_ISLANDS.find((isl) => isl.id === world.leadership.targetIslandId)
    : undefined;

  return (
    <div className="space-y-6">
      <ScreenHeader
        kicker="Shared Universe · Hand-Painted Archipelago Atlas"
        title="Distant Shores & Neighbors"
        subtitle="Pan, zoom, and navigate the living ocean connecting Fernhollow and its four surrounding islands."
      />

      {world?.leadership && targetIslandSpec && (
        <Panel tone="linen" className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="text-xs space-y-0.5 min-w-0">
            <p className="font-semibold text-[#01411C]">
              Architect Exploration Directive · {targetIslandSpec.name}
            </p>
            <p className="text-[#3B352C]">
              Current scouting direction: <span className="font-medium capitalize">{world.leadership.explorationDirection.replace('_', ' ')}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedIslandId(targetIslandSpec.id);
              setPreviewIsland(null);
            }}
            className="text-xs font-semibold text-[#01411C] underline hover:text-[#2E8B57] cursor-pointer"
          >
            Focus {targetIslandSpec.name}
          </button>
        </Panel>
      )}

      {/* Coherent Active & Future Preview World Events */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {worldEvents.map((evt) => {
          const isPreview = evt.status === 'preview';
          return (
            <Panel
              key={evt.id}
              tone={isPreview ? 'linen' : 'sand'}
              className="flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={
                      isPreview
                        ? 'font-medium text-[#52796F]'
                        : 'font-semibold text-[#704214]'
                    }
                  >
                    {isPreview ? 'Future Horizon Preview' : 'Active Horizon Event'}
                  </span>
                  {!isPreview && world && (
                    <span className="text-[#01411C] font-medium tabular-nums">
                      Voyages Logged: {world.environmentEffects.voyageCount}
                    </span>
                  )}
                </div>
                <p className="font-display text-base font-semibold text-[#030001]">
                  {evt.title}
                </p>
                <p className="text-xs text-[#3B352C] leading-relaxed">
                  {evt.summary}
                </p>
              </div>
              {evt.relatedIslandId && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIslandId(evt.relatedIslandId!);
                    setPreviewIsland(null);
                  }}
                  className="self-start inline-flex items-center gap-1 text-xs font-medium text-[#01411C] hover:text-[#2E8B57] cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Inspect related island</span>
                </button>
              )}
            </Panel>
          );
        })}
      </div>

      {/* Wide Horizontal Interactive Parchment Archipelago Atlas */}
      <ArchipelagoAtlas
        world={world}
        selectedIslandId={selectedIsland.id}
        onSelectIsland={(island) => {
          setSelectedIslandId(island.id);
          setPreviewIsland(null);
        }}
      />

      {/* Selected Island Dossier */}
      <IslandProfile
        island={selectedIsland}
        world={world}
        onVisitHome={() => navigate('/island')}
        onOpenPreview={(island) => setPreviewIsland(island)}
        onChartStraitShortcut={() => navigate('/actions')}
      />

      {/* Honest 3D Exploration Preview Drawer for Neighboring Islands */}
      {previewIsland && (
        <Panel className="space-y-4 border-2 border-[#52796F]/45">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#52796F] font-ui">
                Exploration Preview · {BIOME_CATALOG[previewIsland.biomeId].name} Coastline
              </p>
              <h3 className="font-display text-xl font-semibold text-[#030001]">
                Scouting {previewIsland.name}
              </h3>
              <p className="text-xs text-[#5E574C]">
                Previewing coastal terrain from offshore — full live neighbor island visits arrive in a future phase.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPreviewIsland(null)}
              aria-label="Close exploration preview"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#5E574C] hover:bg-[#E2DFD2] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="h-[280px] sm:h-[320px] rounded-[12px] overflow-hidden border border-[rgba(112,66,20,0.16)]">
            <WorldScene
              seedPhrase={`universe-${previewIsland.id}`}
              biomeId={previewIsland.biomeId}
              tiles={previewTiles}
              interactiveCamera={true}
              autoRotate={true}
              showInhabitants={false}
              cameraPosition={[11.8, 8.6, 11.8]}
              cameraTarget={[0, 0.5, 0]}
            />
          </div>
        </Panel>
      )}
    </div>
  );
}
