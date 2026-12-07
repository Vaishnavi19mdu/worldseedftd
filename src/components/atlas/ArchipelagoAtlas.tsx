import { Compass, MapPin, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ARCHIPELAGO_ISLANDS, ARCHIPELAGO_ROUTES, BIOME_CATALOG } from '../../data';
import {
  computeSmartAtlasLabels,
  getActiveSailingVessels,
  type CameraTransform,
} from '../../engine';
import type { AtlasIslandSpec, WorldState, WorldTimeOfDay } from '../../types';
import { cn } from '../../utilities';
import { useWorldTime, WORLD_TIME_LABELS } from '../environment/WorldTimeProvider';
import { AtlasIsland } from './AtlasIsland';
import { AtlasViewport, type AtlasViewportHandle } from './AtlasViewport';
import { SailingRoute } from './SailingRoute';
import { SailingShip } from './SailingShip';

interface ArchipelagoAtlasProps {
  world: WorldState | null;
  selectedIslandId: string;
  onSelectIsland: (island: AtlasIslandSpec) => void;
}

const ATLAS_WIDTH = 1240;
const ATLAS_HEIGHT = 540;

function getOceanPalette(worldTime: WorldTimeOfDay) {
  switch (worldTime) {
    case 'dawn':
      return {
        top: '#4F7E89',
        mid: '#688F8B',
        deep: '#375F6B',
        glint: '#F7D9BC',
        glintOpacity: 0.34,
        cloudColor: '#FAF0E2',
        cloudOpacity: 0.56,
        frameWash: '#F4DFCA',
      };
    case 'sunset':
      return {
        top: '#4C566E',
        mid: '#6E5D70',
        deep: '#2B3A4D',
        glint: '#EAAB6F',
        glintOpacity: 0.42,
        cloudColor: '#F7C9B4',
        cloudOpacity: 0.5,
        frameWash: '#EAAB6F',
      };
    case 'night':
      return {
        top: '#182D42',
        mid: '#203E4E',
        deep: '#0E1F30',
        glint: '#A9C7D8',
        glintOpacity: 0.22,
        cloudColor: '#6D839C',
        cloudOpacity: 0.35,
        frameWash: '#1E344A',
      };
    case 'day':
    default:
      return {
        top: '#43797E',
        mid: '#52796F',
        deep: '#2D5A62',
        glint: '#A9C7D8',
        glintOpacity: 0.42,
        cloudColor: '#F5F2E9',
        cloudOpacity: 0.58,
        frameWash: '#F5F2E9',
      };
  }
}

export function ArchipelagoAtlas({
  world,
  selectedIslandId,
  onSelectIsland,
}: ArchipelagoAtlasProps) {
  const viewportRef = useRef<AtlasViewportHandle>(null);
  const { worldTime } = useWorldTime();
  const [zoomScale, setZoomScale] = useState(1);
  const [cameraState, setCameraState] = useState<CameraTransform>({
    tx: 0,
    ty: 0,
    scale: 0.9,
  });
  const [viewportSize, setViewportSize] = useState({ width: 960, height: 470 });
  const [animTime, setAnimTime] = useState(0);

  const exploredIds = world?.environmentEffects.exploredNeighborIds ?? [
    'neighbor-oakhaven',
    'neighbor-alder',
  ];
  const newlyDiscoveredId = world?.environmentEffects.newlyDiscoveredIslandId ?? null;

  const activeVessels = useMemo(() => getActiveSailingVessels(world), [world]);
  const ocean = useMemo(() => getOceanPalette(worldTime), [worldTime]);

  const handleCameraChange = useCallback(
    (cam: CameraTransform, size: { width: number; height: number }) => {
      setCameraState(cam);
      setViewportSize(size);
    },
    []
  );

  const smartLabels = useMemo(
    () =>
      computeSmartAtlasLabels({
        islands: ARCHIPELAGO_ISLANDS,
        homeName: world?.name ?? 'Fernhollow',
        selectedIslandId,
        exploredIds,
        newlyDiscoveredId,
        camera: cameraState,
        viewportWidth: viewportSize.width,
        viewportHeight: viewportSize.height,
      }),
    [
      world?.name,
      selectedIslandId,
      exploredIds,
      newlyDiscoveredId,
      cameraState,
      viewportSize.width,
      viewportSize.height,
    ]
  );

  const selectedIsland =
    ARCHIPELAGO_ISLANDS.find((isl) => isl.id === selectedIslandId) ??
    ARCHIPELAGO_ISLANDS[0];
  const selectedIslandTitle =
    selectedIsland.kind === 'home' && world ? world.name : selectedIsland.name;
  const selectedIslandBiome =
    BIOME_CATALOG[
      selectedIsland.kind === 'home' && world ? world.biomeId : selectedIsland.biomeId
    ];
  const selectedIsCharted =
    selectedIsland.kind === 'home' || exploredIds.includes(selectedIsland.id);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const startMs = performance.now();

    const tick = (nowMs: number) => {
      const elapsedSec = (nowMs - startMs) / 1000;
      setAnimTime(elapsedSec);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const focusIslandOnMap = (island: AtlasIslandSpec) => {
    onSelectIsland(island);
    viewportRef.current?.focusPoint(island.x, island.y, Math.max(zoomScale, 1.05));
  };

  const newlyDiscoveredIsland = newlyDiscoveredId
    ? ARCHIPELAGO_ISLANDS.find((i) => i.id === newlyDiscoveredId)
    : null;

  const viewportOverlays = (
    <>
      {/* Top-Left Dedicated Island Identity & Current Location Overlay */}
      <div
        data-atlas-control="true"
        className="absolute top-3 left-3 z-20 max-w-[min(275px,calc(100%-24px))] rounded-[12px] border border-[rgba(112,66,20,0.3)] bg-[#F5F2E9]/94 px-3.5 py-2.5 shadow-[0_6px_18px_rgba(3,0,1,0.16)] pointer-events-auto"
      >
        <div className="flex items-start gap-2 min-w-0">
          <MapPin className="w-4 h-4 text-[#01411C] mt-0.5 shrink-0" aria-hidden="true" />
          <div className="min-w-0 space-y-0.5">
            <p className="text-[10px] font-semibold text-[#52796F] font-ui truncate">
              {selectedIsland.kind === 'home'
                ? 'Home Civilization'
                : selectedIsCharted
                  ? `${selectedIsland.relation} Harbor`
                  : 'Uncharted Waters'}
              {' · '}
              {selectedIslandBiome.name}
            </p>
            <p className="font-display text-sm sm:text-base font-semibold text-[#030001] truncate">
              {selectedIslandTitle}
              {selectedIsland.kind === 'home' ? ' — You' : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Collision-Free Viewport-Space Island Labels & Leader Lines */}
      <svg
        width={viewportSize.width}
        height={viewportSize.height}
        viewBox={`0 0 ${Math.max(1, viewportSize.width)} ${Math.max(1, viewportSize.height)}`}
        className="absolute inset-0 z-10 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        {smartLabels.map((lbl) => {
          const islandObj = ARCHIPELAGO_ISLANDS.find((i) => i.id === lbl.islandId);
          return (
            <g key={lbl.islandId}>
              {lbl.needsLeaderLine && (
                <g>
                  <line
                    x1={lbl.leaderStartX}
                    y1={lbl.leaderStartY}
                    x2={lbl.leaderEndX}
                    y2={lbl.leaderEndY}
                    stroke={lbl.isSelected ? '#E1DE33' : '#F5F2E9'}
                    strokeOpacity="0.92"
                    strokeWidth="1.4"
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={lbl.leaderStartX}
                    cy={lbl.leaderStartY}
                    r="2.4"
                    fill={lbl.isSelected ? '#E1DE33' : '#F5F2E9'}
                  />
                </g>
              )}

              {lbl.mode === 'compact' ? (
                <g
                  transform={`translate(${lbl.anchorX}, ${lbl.anchorY})`}
                  className="pointer-events-auto cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (islandObj) onSelectIsland(islandObj);
                  }}
                >
                  <circle
                    cx="0"
                    cy="0"
                    r="7"
                    fill={lbl.isNewlyDiscovered ? '#E1DE33' : '#F5F2E9'}
                    stroke="#704214"
                    strokeWidth="1.6"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="2.6"
                    fill={lbl.isCharted ? '#01411C' : '#704214'}
                  />
                </g>
              ) : (
                <g
                  transform={`translate(${lbl.box.x}, ${lbl.box.y})`}
                  className="pointer-events-auto cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (islandObj) onSelectIsland(islandObj);
                  }}
                >
                  <rect
                    x="0"
                    y="0"
                    width={lbl.box.width}
                    height={lbl.box.height}
                    rx="7"
                    fill={lbl.isSelected ? '#01411C' : '#F5F2E9'}
                    fillOpacity="0.96"
                    stroke={
                      lbl.isNewlyDiscovered
                        ? '#E1DE33'
                        : lbl.isSelected
                          ? '#E1DE33'
                          : '#704214'
                    }
                    strokeWidth={lbl.isSelected || lbl.isNewlyDiscovered ? 2 : 1.25}
                  />
                  {lbl.isHome && (
                    <circle
                      cx="12"
                      cy={lbl.box.height / 2}
                      r="3.2"
                      fill="#E1DE33"
                    />
                  )}
                  <text
                    x={lbl.isHome ? lbl.box.width / 2 + 5 : lbl.box.width / 2}
                    y={lbl.box.height / 2 + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill={lbl.isSelected ? '#F5F2E9' : '#030001'}
                    fontFamily="DM Sans, sans-serif"
                  >
                    {lbl.text}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </>
  );

  return (
    <div className="rounded-[16px] border-2 border-[rgba(112,66,20,0.28)] bg-[#F5F2E9] shadow-[0_10px_28px_rgba(3,0,1,0.1)] overflow-hidden">
      {/* Cartographic Parchment Header Banner (Free of Overlapping Controls) */}
      <div className="px-4 sm:px-5 py-3 border-b border-[rgba(112,66,20,0.18)] bg-[#F5F2E9] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Compass className="w-5 h-5 text-[#01411C] shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold text-[#030001] truncate">
              Archipelago Parchment Atlas
            </h2>
            <p className="text-xs text-[#5E574C] truncate">
              Drag to pan, scroll or pinch to zoom, tap any island or mini-map to inspect
            </p>
          </div>
        </div>

        <span className="text-xs font-medium text-[#52796F] tabular-nums shrink-0">
          {WORLD_TIME_LABELS[worldTime]} Sky · {Math.round(zoomScale * 100)}%
        </span>
      </div>

      {/* Discovery Banner when Chart Neighbor Strait reveals a new island */}
      {newlyDiscoveredIsland && (
        <div className="px-4 py-2 bg-[#F7D9BC]/70 border-b border-[rgba(112,66,20,0.2)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#01411C] font-semibold">
            <Sparkles className="w-4 h-4 text-[#704214] shrink-0" aria-hidden="true" />
            <span>
              New Shoreline Charted: {newlyDiscoveredIsland.name} is now glowing on the atlas!
            </span>
          </div>
          <button
            type="button"
            onClick={() => focusIslandOnMap(newlyDiscoveredIsland)}
            className="font-semibold text-[#704214] underline hover:text-[#01411C] cursor-pointer"
          >
            Center on {newlyDiscoveredIsland.name}
          </button>
        </div>
      )}

      {/* Interactive Pannable & Zoomable Parchment Atlas Viewport */}
      <AtlasViewport
        ref={viewportRef}
        mapWidth={ATLAS_WIDTH}
        mapHeight={ATLAS_HEIGHT}
        selectedIslandId={selectedIslandId}
        onZoomChange={setZoomScale}
        onCameraChange={handleCameraChange}
        overlayChildren={viewportOverlays}
      >
        <svg
          width={ATLAS_WIDTH}
          height={ATLAS_HEIGHT}
          viewBox={`0 0 ${ATLAS_WIDTH} ${ATLAS_HEIGHT}`}
          className="block select-none"
          role="img"
          aria-label="Hand-painted parchment fantasy archipelago atlas showing five islands and sailing routes"
        >
          <defs>
            <linearGradient id="ws-atlas-ocean" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={ocean.top} />
              <stop offset="52%" stopColor={ocean.mid} />
              <stop offset="100%" stopColor={ocean.deep} />
            </linearGradient>
            <radialGradient id="ws-atlas-glint" cx="32%" cy="24%" r="68%">
              <stop offset="0%" stopColor={ocean.glint} stopOpacity={ocean.glintOpacity} />
              <stop offset="100%" stopColor={ocean.glint} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="ws-parchment-vignette" cx="50%" cy="50%" r="72%">
              <stop offset="68%" stopColor="#704214" stopOpacity="0" />
              <stop offset="100%" stopColor="#3B230B" stopOpacity="0.34" />
            </radialGradient>
          </defs>

          {/* Watercolor Ocean Base & Time-of-Day Sunlight/Moonlight */}
          <rect width={ATLAS_WIDTH} height={ATLAS_HEIGHT} fill="url(#ws-atlas-ocean)" />
          <rect width={ATLAS_WIDTH} height={ATLAS_HEIGHT} fill="url(#ws-atlas-glint)" />

          {/* Night Sky Starlight Reflections on Water */}
          {worldTime === 'night' && (
            <g fill="#F5F2E9" opacity="0.55" pointerEvents="none">
              <circle cx="142" cy="78" r="1.5" />
              <circle cx="320" cy="54" r="1.2" />
              <circle cx="628" cy="84" r="1.6" />
              <circle cx="812" cy="64" r="1.2" />
              <circle cx="1115" cy="88" r="1.5" />
              <circle cx="486" cy="462" r="1.3" />
              <circle cx="964" cy="472" r="1.4" />
            </g>
          )}

          {/* Cartographic Latitude & Rhumb Lines */}
          {[118, 270, 422].map((yPos) => (
            <line
              key={yPos}
              x1="22"
              y1={yPos}
              x2={ATLAS_WIDTH - 22}
              y2={yPos}
              stroke="#F5F2E9"
              strokeOpacity="0.12"
              strokeDasharray="7 9"
            />
          ))}
          {[248, 520, 795, 1065].map((xPos) => (
            <line
              key={xPos}
              x1={xPos}
              y1="22"
              x2={xPos}
              y2={ATLAS_HEIGHT - 22}
              stroke="#F5F2E9"
              strokeOpacity="0.1"
              strokeDasharray="5 11"
            />
          ))}

          {/* Radiating Rhumb Navigation Lines from Compass */}
          <g stroke="#F5F2E9" strokeOpacity="0.08" strokeWidth="1" pointerEvents="none">
            <line x1="92" y1="452" x2="620" y2="95" />
            <line x1="92" y1="452" x2="980" y2="220" />
            <line x1="92" y1="452" x2="1180" y2="420" />
          </g>

          {/* Animated Ocean Wave Swells & Drifting Sea Glints */}
          <g
            className="ws-atlas-waves"
            opacity={worldTime === 'night' ? '0.24' : '0.38'}
            stroke="#F5F2E9"
            fill="none"
            strokeLinecap="round"
            pointerEvents="none"
          >
            <path d="M84 126 Q130 115 176 126 T268 126" strokeWidth="2" />
            <path d="M350 438 Q408 424 466 438 T572 438" strokeWidth="2" />
            <path d="M645 104 Q702 94 758 104 T865 104" strokeWidth="1.8" />
            <path d="M840 462 Q900 448 962 462 T1084 462" strokeWidth="2" />
            <path d="M1080 120 Q1125 110 1170 120" strokeWidth="1.8" />
          </g>

          <g pointerEvents="none" opacity={worldTime === 'night' ? 0.3 : 0.55}>
            {[
              { x: 215, y: 192, phase: 0.4 },
              { x: 472, y: 318, phase: 1.5 },
              { x: 742, y: 274, phase: 2.3 },
              { x: 968, y: 392, phase: 3.1 },
            ].map((glint, idx) => (
              <circle
                key={idx}
                cx={glint.x + Math.sin(animTime * 0.65 + glint.phase) * 8}
                cy={glint.y + Math.cos(animTime * 0.5 + glint.phase) * 3}
                r="2"
                fill={ocean.glint}
              />
            ))}
          </g>

          {/* Offshore Sea Stacks, Shoals & Illustrated Cartographic Motifs */}
          {[
            [348, 405],
            [582, 260],
            [792, 114],
            [1155, 226],
          ].map(([rx, ry], idx) => (
            <g key={idx} transform={`translate(${rx}, ${ry})`} opacity="0.74" pointerEvents="none">
              <ellipse cx="0" cy="4" rx="19" ry="8" fill="#A9C7D8" fillOpacity="0.34" />
              <polygon
                points="-9,4 -2,-7 6,-3 11,4"
                fill="#7F5933"
                stroke="#704214"
                strokeWidth="1"
              />
              <circle cx="-11" cy="2" r="3" fill="#8F9779" />
            </g>
          ))}

          {/* Illustrated Compass Rose (Bottom-Left) */}
          <g transform="translate(92, 452)" opacity="0.92" pointerEvents="none">
            <circle
              cx="0"
              cy="0"
              r="34"
              fill="#F5F2E9"
              fillOpacity="0.16"
              stroke="#F5F2E9"
              strokeOpacity="0.52"
              strokeWidth="1.4"
            />
            <circle
              cx="0"
              cy="0"
              r="24"
              fill="none"
              stroke="#F7D9BC"
              strokeOpacity="0.4"
              strokeDasharray="2 4"
            />
            <path d="M0 -30 L6.5 -6.5 L0 -11 L-6.5 -6.5 Z" fill="#E1DE33" />
            <path d="M0 30 L5.5 6.5 L0 11 L-5.5 6.5 Z" fill="#F5F2E9" />
            <path d="M-30 0 L-6.5 -5.5 L-11 0 L-6.5 5.5 Z" fill="#F5F2E9" />
            <path d="M30 0 L6.5 -5.5 L11 0 L6.5 5.5 Z" fill="#F5F2E9" />
            <text
              x="0"
              y="-38"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#F5F2E9"
              fontFamily="Fraunces, Georgia, serif"
            >
              N
            </text>
          </g>

          {/* Connected Maritime Sailing Routes */}
          {ARCHIPELAGO_ROUTES.map((route) => {
            const isHighlighted =
              route.fromId === selectedIslandId || route.toId === selectedIslandId;
            const isActive =
              (route.fromId === 'home-fernhollow' || exploredIds.includes(route.fromId)) &&
              (route.toId === 'home-fernhollow' || exploredIds.includes(route.toId));
            return (
              <SailingRoute
                key={route.id}
                route={route}
                isHighlighted={isHighlighted}
                isActive={isActive}
              />
            );
          })}

          {/* Five Hand-Painted Organic Islands */}
          {ARCHIPELAGO_ISLANDS.map((island) => {
            const isHome = island.kind === 'home';
            const isSelected = island.id === selectedIslandId;
            const isCharted = isHome || exploredIds.includes(island.id);
            const displayName =
              isHome && world
                ? `${world.name} — You`
                : `${island.name}${isHome ? ' — You' : ''}`;

            return (
              <AtlasIsland
                key={island.id}
                island={island}
                displayName={displayName}
                isHome={isHome}
                isSelected={isSelected}
                isCharted={isCharted}
                isNewlyDiscovered={newlyDiscoveredId === island.id}
                worldTime={worldTime}
                onSelect={onSelectIsland}
              />
            );
          })}

          {/* Real-Time requestAnimationFrame Sailing Vessels */}
          {activeVessels.map((vessel) => (
            <SailingShip
              key={vessel.id}
              vessel={vessel}
              progress={animTime}
              worldTime={worldTime}
            />
          ))}

          {/* Seabirds Wheeling Gently Across the Strait */}
          <g
            transform={`translate(${((animTime * 11) % (ATLAS_WIDTH + 120)) - 60}, ${142 + Math.sin(animTime * 0.8) * 10})`}
            stroke={worldTime === 'night' ? '#A9C7D8' : '#F5F2E9'}
            strokeWidth="1.6"
            fill="none"
            opacity="0.72"
            pointerEvents="none"
          >
            <path d="M-12 0 Q-6 -6 0 0 Q6 -6 12 0" />
            <path d="M18 10 Q23 5 28 10 Q33 5 38 10" />
            <path d="M-28 14 Q-24 10 -20 14 Q-16 10 -12 14" />
          </g>

          {/* Drifting Atmospheric Clouds */}
          <g pointerEvents="none" opacity={ocean.cloudOpacity}>
            {[
              { baseX: 160, y: 76, scale: 1.0, speed: 6.5 },
              { baseX: 590, y: 66, scale: 0.85, speed: 5.0 },
              { baseX: 980, y: 82, scale: 1.05, speed: 5.8 },
              { baseX: 390, y: 472, scale: 0.78, speed: 4.5 },
            ].map((cloud, idx) => {
              const cx =
                ((cloud.baseX + animTime * cloud.speed) % (ATLAS_WIDTH + 220)) - 110;
              return (
                <g
                  key={idx}
                  transform={`translate(${cx.toFixed(1)}, ${cloud.y}) scale(${cloud.scale})`}
                  fill={ocean.cloudColor}
                >
                  <ellipse cx="0" cy="4" rx="34" ry="12" />
                  <circle cx="-12" cy="-2" r="13" />
                  <circle cx="8" cy="-5" r="15" />
                  <circle cx="22" cy="1" r="10" />
                </g>
              );
            })}
          </g>

          {/* Parchment Vignette & Double Inked Cartographic Border */}
          <rect
            width={ATLAS_WIDTH}
            height={ATLAS_HEIGHT}
            fill="url(#ws-parchment-vignette)"
            pointerEvents="none"
          />
          <rect
            x="10"
            y="10"
            width={ATLAS_WIDTH - 20}
            height={ATLAS_HEIGHT - 20}
            fill="none"
            stroke="#F5F2E9"
            strokeOpacity="0.45"
            strokeWidth="2"
            rx="6"
            pointerEvents="none"
          />
          <rect
            x="16"
            y="16"
            width={ATLAS_WIDTH - 32}
            height={ATLAS_HEIGHT - 32}
            fill="none"
            stroke="#704214"
            strokeOpacity="0.42"
            strokeWidth="1.2"
            rx="4"
            pointerEvents="none"
          />
        </svg>
      </AtlasViewport>

      {/* Responsive Quick-Jump Island Selector Strip */}
      <div className="px-4 py-3 border-t border-[rgba(112,66,20,0.16)] bg-[#F5F2E9] flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-[#5E574C] mr-1">Jump to island:</span>
        {ARCHIPELAGO_ISLANDS.map((island) => {
          const isSelected = island.id === selectedIslandId;
          const isCharted =
            island.kind === 'home' || exploredIds.includes(island.id);
          const label =
            island.kind === 'home'
              ? `${world?.name ?? island.name} (You)`
              : island.name;
          return (
            <button
              key={island.id}
              type="button"
              onClick={() => focusIslandOnMap(island)}
              className={cn(
                'px-3 py-1.5 rounded-[8px] text-xs font-medium border transition-colors cursor-pointer min-h-[36px] whitespace-nowrap inline-flex items-center gap-1.5',
                isSelected
                  ? 'bg-[#01411C] text-[#F5F2E9] border-[#01411C]'
                  : 'bg-[#FAF8F2] text-[#030001] border-[rgba(112,66,20,0.2)] hover:border-[#7F5933]'
              )}
            >
              <span>{label}</span>
              {!isCharted && (
                <span className="text-[10px] opacity-75">· Uncharted</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

