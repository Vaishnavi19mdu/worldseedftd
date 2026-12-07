import { MapPin } from 'lucide-react';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BIOME_CATALOG,
  getArchitectMetallicSpec,
  getClothingPalette,
} from '../../data';
import type { CameraTransform } from '../../engine';
import { projectLandscapeCoord } from '../../engine/milestones';
import type {
  AtlasMilestone,
  BiomeId,
  WorldState,
  WorldTimeOfDay,
} from '../../types';
import { useWorldTime, WORLD_TIME_LABELS } from '../environment/WorldTimeProvider';
import { ArchitectIcon } from '../world/ArchitectIcon';
import {
  WorldReportViewport,
  type WorldReportViewportHandle,
} from './WorldReportViewport';

interface WorldReportMapProps {
  world: WorldState;
  milestones: AtlasMilestone[];
  selectedMilestoneId: string;
  onSelectMilestone: (milestone: AtlasMilestone) => void;
  onViewportSync?: (info: {
    isVertical: boolean;
    mapWidth: number;
    mapHeight: number;
    viewportRect: { x: number; y: number; width: number; height: number };
  }) => void;
}

export interface WorldReportMapHandle {
  focusPoint: (mapX: number, mapY: number, nextScale?: number) => void;
  focusMilestone: (ms: AtlasMilestone) => void;
}

function getBiomeColors(biomeId: BiomeId) {
  switch (biomeId) {
    case 'arid':
      return {
        shore: '#F7D9BC',
        landLower: '#E8B884',
        landMid: '#D98E62',
        landUpper: '#BA6D4D',
        river: '#6FAAC4',
        treePrimary: '#8F9779',
        treeDeep: '#694726',
        fog: '#F7E9D7',
      };
    case 'frost':
      return {
        shore: '#E2DFD2',
        landLower: '#ECECE2',
        landMid: '#CEDAD4',
        landUpper: '#A7BFB7',
        river: '#93BED3',
        treePrimary: '#52796F',
        treeDeep: '#01411C',
        fog: '#F5F2E9',
      };
    case 'verdant':
    default:
      return {
        shore: '#F7D9BC',
        landLower: '#C8D5B9',
        landMid: '#8F9779',
        landUpper: '#52796F',
        river: '#7EB2C9',
        treePrimary: '#2E8B57',
        treeDeep: '#01411C',
        fog: '#F5F2E9',
      };
  }
}

function getSkySeaPalette(worldTime: WorldTimeOfDay) {
  switch (worldTime) {
    case 'dawn':
      return {
        seaTop: '#4F7E89',
        seaMid: '#688F8B',
        seaDeep: '#375F6B',
        glint: '#F7D9BC',
        glintOp: 0.36,
        cloud: '#FAF0E2',
        cloudOp: 0.6,
        nightTint: 0,
      };
    case 'sunset':
      return {
        seaTop: '#4C566E',
        seaMid: '#6E5D70',
        seaDeep: '#2B3A4D',
        glint: '#EAAB6F',
        glintOp: 0.42,
        cloud: '#F7C9B4',
        cloudOp: 0.54,
        nightTint: 0.14,
      };
    case 'night':
      return {
        seaTop: '#182D42',
        seaMid: '#203E4E',
        seaDeep: '#0E1F30',
        glint: '#A9C7D8',
        glintOp: 0.24,
        cloud: '#6D839C',
        cloudOp: 0.36,
        nightTint: 0.34,
      };
    case 'day':
    default:
      return {
        seaTop: '#43797E',
        seaMid: '#52796F',
        seaDeep: '#2D5A62',
        glint: '#A9C7D8',
        glintOp: 0.4,
        cloud: '#F5F2E9',
        cloudOp: 0.62,
        nightTint: 0,
      };
  }
}

function buildSmoothClosedLoop(points: Array<{ x: number; y: number }>): string {
  if (points.length < 3) return '';
  const n = points.length;
  const startMidX = (points[n - 1].x + points[0].x) / 2;
  const startMidY = (points[n - 1].y + points[0].y) / 2;
  let d = `M ${startMidX.toFixed(1)} ${startMidY.toFixed(1)}`;
  for (let i = 0; i < n; i += 1) {
    const p = points[i];
    const next = points[(i + 1) % n];
    const midX = (p.x + next.x) / 2;
    const midY = (p.y + next.y) / 2;
    d += ` Q ${p.x.toFixed(1)} ${p.y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  return `${d} Z`;
}

function buildSmoothOpenPath(points: Array<{ x: number; y: number }>): string {
  if (points.length < 2) return '';
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  return `${d} L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
}

interface PlacedScreenLabel {
  id: string;
  milestone: AtlasMilestone;
  anchorX: number;
  anchorY: number;
  x: number;
  y: number;
  width: number;
  height: number;
  compact: boolean;
}

function rectsOverlap(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
  pad = 6
) {
  return !(
    a.x + a.width + pad < b.x ||
    b.x + b.width + pad < a.x ||
    a.y + a.height + pad < b.y ||
    b.y + b.height + pad < a.y
  );
}

export const WorldReportMap = forwardRef<WorldReportMapHandle, WorldReportMapProps>(
  function WorldReportMap(
    { world, milestones, selectedMilestoneId, onSelectMilestone, onViewportSync },
    ref
  ) {
    const viewportRef = useRef<WorldReportViewportHandle>(null);
    const { worldTime } = useWorldTime();

    const [isVertical, setIsVertical] = useState(() =>
      typeof window !== 'undefined' ? window.innerWidth < 768 : false
    );
    const [camera, setCamera] = useState<CameraTransform>({
      tx: 0,
      ty: 0,
      scale: 0.9,
    });
    const [viewportSize, setViewportSize] = useState({ width: 880, height: 460 });
    const [animTime, setAnimTime] = useState(0);

    useEffect(() => {
      const checkOrientation = () => {
        setIsVertical(window.innerWidth < 768);
      };
      checkOrientation();
      window.addEventListener('resize', checkOrientation);
      return () => window.removeEventListener('resize', checkOrientation);
    }, []);

    useEffect(() => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      let rafId = 0;
      const start = performance.now();
      const tick = (now: number) => {
        setAnimTime((now - start) / 1000);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
      return () => window.cancelAnimationFrame(rafId);
    }, []);

    const mapWidth = isVertical ? 560 : 1200;
    const mapHeight = isVertical ? 820 : 520;

    const handleCameraChange = useCallback(
      (cam: CameraTransform, size: { width: number; height: number }) => {
        setCamera(cam);
        setViewportSize(size);
        onViewportSync?.({
          isVertical,
          mapWidth,
          mapHeight,
          viewportRect: {
            x: Math.max(0, -cam.tx / cam.scale),
            y: Math.max(0, -cam.ty / cam.scale),
            width: Math.min(mapWidth, size.width / cam.scale),
            height: Math.min(mapHeight, size.height / cam.scale),
          },
        });
      },
      [isVertical, mapHeight, mapWidth, onViewportSync]
    );

    useImperativeHandle(
      ref,
      () => ({
        focusPoint: (mx, my, nextScale) => {
          viewportRef.current?.focusPoint(mx, my, nextScale);
        },
        focusMilestone: (ms) => {
          const pt = projectLandscapeCoord(ms.u, ms.v, isVertical);
          viewportRef.current?.focusPoint(pt.x, pt.y, Math.max(camera.scale, 1.06));
        },
      }),
      [camera.scale, isVertical]
    );

    const p = useCallback(
      (u: number, v: number) => projectLandscapeCoord(u, v, isVertical),
      [isVertical]
    );

    const biome = BIOME_CATALOG[world.biomeId];
    const pal = useMemo(() => getBiomeColors(world.biomeId), [world.biomeId]);
    const sky = useMemo(() => getSkySeaPalette(worldTime), [worldTime]);
    const cloth = useMemo(
      () => getClothingPalette(world.clothingColorId),
      [world.clothingColorId]
    );
    const metal = useMemo(
      () => getArchitectMetallicSpec(world.architect?.metallicDetail),
      [world.architect?.metallicDetail]
    );

    const hasHearth = world.buildings.some((b) => b.blueprintId === 'timber_hearth');
    const hasFarm = world.buildings.some(
      (b) => b.blueprintId === 'small_farm' || b.blueprintId === 'terraced_garden'
    );
    const hasTerrace = world.buildings.some((b) => b.blueprintId === 'terraced_garden');
    const hasBoathouse = world.buildings.some((b) => b.blueprintId === 'reed_boathouse');
    const hasQuarry = world.buildings.some((b) => b.blueprintId === 'quarry_cairn');
    const hasBeacon = world.buildings.some((b) => b.blueprintId === 'watch_lantern');

    const initialNeighbors = new Set(['neighbor-oakhaven', 'neighbor-alder']);
    const extraDiscoveries = world.environmentEffects.exploredNeighborIds.filter(
      (id) => !initialNeighbors.has(id)
    ).length;
    const ridgeSurveyed = extraDiscoveries > 0 || world.buildings.length >= 4;
    const isExpanded = Boolean(world.landExpansion?.expanded);

    // Landscape geometry paths projected consistently for Horizontal & Vertical modes
    const paths = useMemo(() => {
      const outerShore = buildSmoothClosedLoop(
        isExpanded
          ? [
              p(0.03, 0.08),
              p(0.08, -0.52),
              p(0.24, -0.82),
              p(0.46, -0.78),
              p(0.7, -0.68),
              p(0.92, -0.44),
              p(0.97, 0.04),
              p(0.89, 0.56),
              p(0.75, 0.88),
              p(0.56, 0.96),
              p(0.36, 0.9),
              p(0.18, 0.72),
              p(0.04, 0.45),
            ]
          : [
              p(0.03, 0.08),
              p(0.08, -0.52),
              p(0.24, -0.82),
              p(0.46, -0.78),
              p(0.7, -0.68),
              p(0.92, -0.44),
              p(0.97, 0.04),
              p(0.89, 0.56),
              p(0.68, 0.78),
              p(0.42, 0.74),
              p(0.18, 0.72),
              p(0.04, 0.45),
            ]
      );

      const lowerMeadow = buildSmoothClosedLoop([
        p(0.11, -0.1),
        p(0.19, -0.58),
        p(0.4, -0.54),
        p(0.47, 0.1),
        p(0.38, 0.55),
        p(0.16, 0.48),
      ]);

      const midPlateau = buildSmoothClosedLoop([
        p(0.4, -0.52),
        p(0.68, -0.5),
        p(0.76, 0.08),
        p(0.66, 0.58),
        p(0.42, 0.52),
      ]);

      const upperCrest = buildSmoothClosedLoop([
        p(0.69, -0.34),
        p(0.88, -0.26),
        p(0.92, 0.14),
        p(0.82, 0.44),
        p(0.66, 0.34),
      ]);

      const river = buildSmoothOpenPath([
        p(0.76, -0.36),
        p(0.64, -0.12),
        p(0.51, 0.04),
        p(0.42, 0.24),
        p(0.26, 0.48),
        p(0.09, 0.64),
      ]);

      const roadExplored = buildSmoothOpenPath([
        p(0.14, -0.34),
        p(0.22, 0.08),
        p(0.36, -0.44),
        p(0.47, -0.02),
        p(0.54, 0.36),
        p(0.64, -0.14),
      ]);

      const roadFrontier = buildSmoothOpenPath([
        p(0.64, -0.14),
        p(0.77, 0.28),
        p(0.91, -0.1),
      ]);

      const expansionMeadow = isExpanded
        ? buildSmoothClosedLoop([
            p(0.38, 0.55),
            p(0.48, 0.85),
            p(0.68, 0.86),
            p(0.77, 0.64),
            p(0.64, 0.5),
          ])
        : '';

      const roadExpansion = isExpanded
        ? buildSmoothOpenPath([
            p(0.54, 0.36),
            p(0.56, 0.62),
            p(0.56, 0.84),
          ])
        : '';

      return {
        outerShore,
        lowerMeadow,
        midPlateau,
        upperCrest,
        river,
        roadExplored,
        roadFrontier,
        expansionMeadow,
        roadExpansion,
      };
    }, [p, isExpanded]);

    // Collision-free viewport-space milestone labels
    const smartLabels = useMemo<PlacedScreenLabel[]>(() => {
      const vw = viewportSize.width;
      const vh = viewportSize.height;
      const occupied: Array<{ x: number; y: number; width: number; height: number }> = [
        // Top-Left Island Identity Card Safe Zone
        { x: 8, y: 8, width: Math.min(285, vw * 0.65), height: 84 },
        // Bottom-Right Zoom & Reset Controls Safe Zone
        { x: Math.max(0, vw - 178), y: Math.max(0, vh - 62), width: 172, height: 56 },
      ];

      // Prioritize selected milestone first, then achieved, then uncharted
      const ordered = [...milestones].sort((a, b) => {
        if (a.id === selectedMilestoneId) return -1;
        if (b.id === selectedMilestoneId) return 1;
        if (a.status !== b.status) return a.status === 'achieved' ? -1 : 1;
        return 0;
      });

      const out: PlacedScreenLabel[] = [];

      for (const ms of ordered) {
        const pt = p(ms.u, ms.v);
        const sx = camera.tx + pt.x * camera.scale;
        const sy = camera.ty + pt.y * camera.scale;

        if (sx < -40 || sy < -40 || sx > vw + 40 || sy > vh + 40) {
          continue;
        }

        const labelW = Math.min(168, Math.max(92, ms.title.length * 6.9 + 20));
        const labelH = 22;

        const candidates = [
          { x: sx - labelW / 2, y: sy + 16 },
          { x: sx - labelW / 2, y: sy - 38 },
          { x: sx + 16, y: sy - labelH / 2 },
          { x: sx - labelW - 16, y: sy - labelH / 2 },
        ];

        let placedBox: { x: number; y: number; width: number; height: number } | null = null;
        for (const c of candidates) {
          const box = {
            x: Math.max(8, Math.min(vw - labelW - 8, c.x)),
            y: Math.max(8, Math.min(vh - labelH - 8, c.y)),
            width: labelW,
            height: labelH,
          };
          if (!occupied.some((occ) => rectsOverlap(box, occ, 5))) {
            placedBox = box;
            break;
          }
        }

        if (placedBox) {
          occupied.push(placedBox);
          out.push({
            id: ms.id,
            milestone: ms,
            anchorX: sx,
            anchorY: sy,
            x: placedBox.x,
            y: placedBox.y,
            width: placedBox.width,
            height: placedBox.height,
            compact: false,
          });
        } else {
          out.push({
            id: ms.id,
            milestone: ms,
            anchorX: sx,
            anchorY: sy,
            x: sx,
            y: sy,
            width: 14,
            height: 14,
            compact: true,
          });
        }
      }

      return out;
    }, [camera.scale, camera.tx, camera.ty, milestones, p, selectedMilestoneId, viewportSize.height, viewportSize.width]);

    const selectedMilestone =
      milestones.find((m) => m.id === selectedMilestoneId) ?? milestones[0];

    const covePt = p(0.14, -0.34);
    const hearthPt = p(0.22, 0.08);
    const architectPt = p(0.25, 0.24);
    const farmPt = p(0.36, -0.44);
    const boathousePt = p(0.08, 0.42);
    const bridgePt = p(0.47, 0.12);
    const quarryPt = p(0.54, 0.36);
    const beaconPt = p(0.64, -0.14);
    const ridgePt = p(0.77, 0.28);
    const ruinsPt = p(0.91, -0.1);

    // Gathering marks locations
    const foragePt = p(0.32, 0.42);
    const quarryMarkPt = p(0.58, 0.46);
    const commonsMarkPt = p(0.27, -0.08);
    const voyageMarkPt = p(0.04, 0.24);

    // Subtle living trees (including emerging trees on the expanded eastern shelf)
    const treePositions = [
      p(0.18, -0.52),
      p(0.22, -0.45),
      p(0.26, 0.48),
      p(0.31, 0.52),
      p(0.45, -0.54),
      p(0.49, -0.48),
      p(0.58, -0.44),
      p(0.62, 0.48),
      p(0.72, -0.22),
      p(0.78, 0.4),
      ...(isExpanded ? [p(0.46, 0.78), p(0.67, 0.76)] : []),
    ];

    const expansionBuildings = useMemo(() => {
      if (!isExpanded) return [];
      const spotByTileId: Record<string, { u: number; v: number }> = {
        'tile-5-1': { u: 0.66, v: 0.68 },
        'tile-5-2': { u: 0.54, v: 0.72 },
        'tile-5-3': { u: 0.44, v: 0.68 },
        'tile-6-2': { u: 0.56, v: 0.87 },
      };
      return world.tiles
        .filter((t) => t.isExpansion && t.buildingId)
        .map((t) => {
          const uv = spotByTileId[t.id] ?? { u: 0.56, v: 0.78 };
          return {
            tileId: t.id,
            blueprintId: t.buildingId!,
            pt: p(uv.u, uv.v),
          };
        });
    }, [isExpanded, p, world.tiles]);

    const overlayChildren = (
      <>
        {/* Top-Left Dedicated Island Name & Sky Card */}
        <div
          data-report-control="true"
          className="absolute top-3 left-3 z-20 max-w-[min(280px,calc(100%-24px))] rounded-[12px] border border-[rgba(112,66,20,0.3)] bg-[#F5F2E9]/94 px-3.5 py-2.5 shadow-[0_6px_18px_rgba(3,0,1,0.16)] pointer-events-auto"
        >
          <div className="flex items-start gap-2 min-w-0">
            <MapPin className="w-4 h-4 text-[#01411C] mt-0.5 shrink-0" aria-hidden="true" />
            <div className="min-w-0 space-y-0.5">
              <p className="text-[10px] font-semibold text-[#52796F] font-ui truncate">
                {biome.name} · {world.era} Era · {WORLD_TIME_LABELS[worldTime]}
              </p>
              <p className="font-display text-sm sm:text-base font-semibold text-[#030001] truncate">
                {world.islandName || world.name}
              </p>
            </div>
          </div>
        </div>

        {/* Collision-Free Viewport Labels */}
        <svg
          width={viewportSize.width}
          height={viewportSize.height}
          viewBox={`0 0 ${Math.max(1, viewportSize.width)} ${Math.max(1, viewportSize.height)}`}
          className="absolute inset-0 z-10 pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          {smartLabels.map((lbl) => {
            const isSel = lbl.milestone.id === selectedMilestoneId;
            const isAchieved = lbl.milestone.status === 'achieved';
            if (lbl.compact) return null;

            return (
              <g
                key={lbl.id}
                transform={`translate(${lbl.x}, ${lbl.y})`}
                className="pointer-events-auto cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectMilestone(lbl.milestone);
                }}
              >
                <rect
                  x="0"
                  y="0"
                  width={lbl.width}
                  height={lbl.height}
                  rx="6"
                  fill={isSel ? '#01411C' : '#FAF8F2'}
                  fillOpacity="0.95"
                  stroke={isSel ? '#E1DE33' : isAchieved ? '#01411C' : '#704214'}
                  strokeWidth={isSel ? 1.8 : 1.1}
                />
                <text
                  x={lbl.width / 2}
                  y={lbl.height / 2 + 3.8}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill={isSel ? '#F5F2E9' : '#030001'}
                  fontFamily="DM Sans, sans-serif"
                >
                  {lbl.milestone.title}
                </text>
              </g>
            );
          })}
        </svg>
      </>
    );

    const isZoomedOut = camera.scale < 0.85;
    const smokeOffset = (animTime * 9) % 18;
    const settlerBob = Math.sin(animTime * 2.2) * 3.5;

    return (
      <div className="rounded-[16px] border-2 border-[rgba(112,66,20,0.25)] bg-[#F5F2E9] shadow-[0_8px_24px_rgba(3,0,1,0.08)] overflow-hidden min-w-0">
        {/* Clean Map Frame Header */}
        <div className="px-4 sm:px-5 py-3 border-b border-[rgba(112,66,20,0.16)] bg-[#FAF8F2] flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#52796F] font-ui">
              Living Island Landscape · {isVertical ? 'South-to-North Mobile View' : 'Wide Horizon Atlas View'}
            </p>
            <h2 className="font-display text-base sm:text-lg font-semibold text-[#030001] truncate">
              {world.name} — Living Chronicle Map
            </h2>
          </div>

          <span className="text-xs font-medium text-[#704214] tabular-nums shrink-0">
            {Math.round(camera.scale * 100)}% · Drag &amp; Scroll
          </span>
        </div>

        <WorldReportViewport
          ref={viewportRef}
          mapWidth={mapWidth}
          mapHeight={mapHeight}
          onCameraChange={handleCameraChange}
          overlayChildren={overlayChildren}
        >
          <svg
            width={mapWidth}
            height={mapHeight}
            viewBox={`0 0 ${mapWidth} ${mapHeight}`}
            className="block select-none"
            role="img"
            aria-label={`Illustrated 2D landscape map of ${world.islandName || world.name}`}
          >
            <defs>
              <linearGradient id="ws-rep-sea" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={sky.seaTop} />
                <stop offset="52%" stopColor={sky.seaMid} />
                <stop offset="100%" stopColor={sky.seaDeep} />
              </linearGradient>
              <radialGradient id="ws-rep-glint" cx="28%" cy="22%" r="72%">
                <stop offset="0%" stopColor={sky.glint} stopOpacity={sky.glintOp} />
                <stop offset="100%" stopColor={sky.glint} stopOpacity="0" />
              </radialGradient>
              <radialGradient id="ws-rep-vignette" cx="50%" cy="50%" r="72%">
                <stop offset="68%" stopColor="#704214" stopOpacity="0" />
                <stop offset="100%" stopColor="#3B230B" stopOpacity="0.28" />
              </radialGradient>
            </defs>

            {/* Ocean & Sky Lighting Backdrop */}
            <rect width={mapWidth} height={mapHeight} fill="url(#ws-rep-sea)" />
            <rect width={mapWidth} height={mapHeight} fill="url(#ws-rep-glint)" />

            {/* Night Sky Reflections on Water */}
            {worldTime === 'night' && (
              <g fill="#F5F2E9" opacity="0.55" pointerEvents="none">
                {[0.08, 0.25, 0.55, 0.78, 0.94].map((rx, i) => (
                  <circle
                    key={i}
                    cx={mapWidth * rx}
                    cy={mapHeight * (0.1 + ((i * 19) % 75) / 100)}
                    r="1.6"
                  />
                ))}
              </g>
            )}

            {/* Animated Ocean Wave Swells */}
            <g
              className="ws-atlas-waves"
              stroke="#F5F2E9"
              strokeOpacity={worldTime === 'night' ? 0.2 : 0.36}
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              pointerEvents="none"
            >
              <path d={`M ${mapWidth * 0.06} ${mapHeight * 0.16} Q ${mapWidth * 0.12} ${mapHeight * 0.14} ${mapWidth * 0.18} ${mapHeight * 0.16}`} />
              <path d={`M ${mapWidth * 0.74} ${mapHeight * 0.84} Q ${mapWidth * 0.8} ${mapHeight * 0.82} ${mapWidth * 0.86} ${mapHeight * 0.84}`} />
              <path d={`M ${mapWidth * 0.14} ${mapHeight * 0.86} Q ${mapWidth * 0.2} ${mapHeight * 0.84} ${mapWidth * 0.26} ${mapHeight * 0.86}`} />
            </g>

            {/* Organic Island Coastline + Coastal Reef Wash */}
            <path
              d={paths.outerShore}
              fill="none"
              stroke="#F5F2E9"
              strokeOpacity="0.48"
              strokeWidth="14"
              className="ws-coastal-foam"
            />
            <path
              d={paths.outerShore}
              fill={pal.shore}
              stroke="#704214"
              strokeWidth="2.4"
            />

            {/* Elevated Plateau, Fertile Meadow & Northern Ridge */}
            <path
              d={paths.midPlateau}
              fill={pal.landMid}
              fillOpacity="0.88"
              stroke="#704214"
              strokeOpacity="0.28"
              strokeWidth="1.5"
            />
            <path
              d={paths.lowerMeadow}
              fill={pal.landLower}
              stroke="#01411C"
              strokeOpacity="0.25"
              strokeWidth="1.4"
            />
            <path
              d={paths.upperCrest}
              fill={pal.landUpper}
              fillOpacity={ridgeSurveyed ? 0.85 : 0.55}
              stroke="#704214"
              strokeOpacity="0.32"
              strokeWidth="1.4"
            />
            {isExpanded && paths.expansionMeadow && (
              <path
                d={paths.expansionMeadow}
                fill={pal.landLower}
                fillOpacity="0.92"
                stroke="#E1DE33"
                strokeOpacity="0.58"
                strokeWidth="1.8"
              />
            )}

            {/* Winding River + Flowing Shimmer */}
            <path
              d={paths.river}
              fill="none"
              stroke={pal.river}
              strokeWidth="18"
              strokeLinecap="round"
              opacity="0.88"
            />
            <path
              d={paths.river}
              fill="none"
              stroke="#F5F2E9"
              strokeWidth="2"
              strokeDasharray="10 14"
              strokeLinecap="round"
              className="ws-water-shimmer"
            />

            {/* Evolving Settlement Road / Footpath Network */}
            <path
              d={paths.roadExplored}
              fill="none"
              stroke={world.era === 'Sprout' ? '#8B633A' : '#E2DFD2'}
              strokeWidth={world.era === 'Sprout' ? 5 : 7}
              strokeLinecap="round"
              strokeOpacity="0.72"
            />
            {world.era !== 'Sprout' && (
              <path
                d={paths.roadExplored}
                fill="none"
                stroke="#704214"
                strokeWidth="1.4"
                strokeDasharray="4 6"
                strokeOpacity="0.48"
              />
            )}
            <path
              d={paths.roadFrontier}
              fill="none"
              stroke="#704214"
              strokeWidth="3"
              strokeDasharray={ridgeSurveyed ? undefined : '6 8'}
              strokeLinecap="round"
              strokeOpacity="0.55"
            />
            {isExpanded && paths.roadExpansion && (
              <path
                d={paths.roadExpansion}
                fill="none"
                stroke="#E2DFD2"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeOpacity="0.78"
              />
            )}

            {/* Timber Bridge Across River */}
            <g transform={`translate(${bridgePt.x}, ${bridgePt.y}) rotate(${isVertical ? -22 : 18})`}>
              <rect
                x="-20"
                y="-8"
                width="40"
                height="16"
                rx="3"
                fill="#7F5933"
                stroke="#704214"
                strokeWidth="1.4"
              />
              <line x1="-11" y1="-8" x2="-11" y2="8" stroke="#F7D9BC" strokeWidth="1.1" />
              <line x1="0" y1="-8" x2="0" y2="8" stroke="#F7D9BC" strokeWidth="1.1" />
              <line x1="11" y1="-8" x2="11" y2="8" stroke="#F7D9BC" strokeWidth="1.1" />
            </g>

            {/* Swaying Illustrated Groves */}
            {treePositions.map((tp, idx) => (
              <g
                key={idx}
                transform={`translate(${tp.x}, ${tp.y})`}
                className="ws-animate-sway"
              >
                <rect x="-2.2" y="0" width="4.4" height="8" fill="#704214" />
                <path
                  d="M0 -21 L11 2 H-11 Z"
                  fill={idx % 2 === 0 ? pal.treeDeep : pal.treePrimary}
                />
                <path d="M0 -30 L8.5 -10 H-8.5 Z" fill={pal.treePrimary} />
              </g>
            ))}

            {/* Gathering & Activity Marks Reflecting Real Actions */}
            {world.environmentEffects.forageCount > 0 && (
              <g transform={`translate(${foragePt.x}, ${foragePt.y})`} pointerEvents="none">
                <rect x="-12" y="0" width="16" height="5" rx="2" fill="#7F5933" stroke="#704214" strokeWidth="1" />
                <rect x="-9" y="-5" width="14" height="5" rx="2" fill="#9E7348" stroke="#704214" strokeWidth="1" />
                <circle cx="10" cy="1" r="4.5" fill="#EAAB6F" stroke="#704214" strokeWidth="1" />
              </g>
            )}
            {world.environmentEffects.quarryCount > 0 && (
              <g transform={`translate(${quarryMarkPt.x}, ${quarryMarkPt.y})`} pointerEvents="none">
                <polygon points="-10,5 -5,-5 5,-6 10,5" fill="#E2DFD2" stroke="#704214" strokeWidth="1" />
                <rect x="6" y="-1" width="9" height="6" rx="1" fill="#C8D5B9" stroke="#52796F" strokeWidth="0.9" />
              </g>
            )}
            {world.environmentEffects.commonsCount > 0 && (
              <g transform={`translate(${commonsMarkPt.x}, ${commonsMarkPt.y})`} pointerEvents="none">
                <line x1="-10" y1="6" x2="-10" y2="-10" stroke="#704214" strokeWidth="1.5" />
                <circle cx="-10" cy="-11" r="3" fill="#E1DE33" />
                <line x1="10" y1="6" x2="10" y2="-10" stroke="#704214" strokeWidth="1.5" />
                <circle cx="10" cy="-11" r="3" fill="#E1DE33" />
                <path d="M-10 -8 Q0 -3 10 -8" stroke="#D9795B" strokeWidth="1.4" fill="none" />
              </g>
            )}

            {/* Landing Skiff on the Starting Cove */}
            <g
              transform={`translate(${covePt.x - 16}, ${covePt.y + 12}) rotate(-10)`}
              pointerEvents="none"
            >
              <path
                d="M-14 0 Q0 9 14 0 L10 -4 H-10 Z"
                fill="#7F5933"
                stroke="#704214"
                strokeWidth="1.2"
              />
              <line x1="0" y1="-4" x2="0" y2="-16" stroke="#704214" strokeWidth="1.4" />
              <path d="M0 -16 L10 -9 L0 -7 Z" fill="#F5F2E9" stroke="#704214" strokeWidth="0.9" />
            </g>
            {world.environmentEffects.voyageCount > 0 && (
              <circle
                cx={voyageMarkPt.x}
                cy={voyageMarkPt.y}
                r="4"
                fill="#E1DE33"
                stroke="#704214"
                strokeWidth="1.2"
              />
            )}

            {/* REAL BUILDINGS + ANIMATED SMOKE */}
            {hasHearth ? (
              <g transform={`translate(${hearthPt.x}, ${hearthPt.y})`}>
                {/* Animated Rising Hearth Chimney Smoke */}
                <circle
                  cx="10"
                  cy={-26 - smokeOffset}
                  r="4"
                  fill="#F5F2E9"
                  fillOpacity={Math.max(0.08, 0.52 - smokeOffset * 0.025)}
                />
                <circle
                  cx="14"
                  cy={-34 - ((smokeOffset + 8) % 18)}
                  r="5.2"
                  fill="#F5F2E9"
                  fillOpacity={Math.max(0.05, 0.38 - ((smokeOffset + 8) % 18) * 0.02)}
                />
                <rect
                  x="-17"
                  y="-11"
                  width="34"
                  height="22"
                  rx="2.5"
                  fill="#F5F2E9"
                  stroke="#704214"
                  strokeWidth="1.6"
                />
                <path
                  d="M-21 -10 L0 -28 L21 -10 Z"
                  fill="#D9795B"
                  stroke="#704214"
                  strokeWidth="1.6"
                />
                <rect x="7" y="-26" width="6" height="12" fill="#704214" />
                <rect x="-5" y="0" width="10" height="11" fill="#7F5933" />
                <rect
                  x="-13"
                  y="-5"
                  width="6"
                  height="6"
                  fill={worldTime === 'night' || worldTime === 'sunset' ? '#FFE599' : '#E1DE33'}
                />
              </g>
            ) : (
              <g transform={`translate(${hearthPt.x}, ${hearthPt.y})`}>
                <path d="M-15 10 L0 -14 L15 10 Z" fill="#F5F2E9" stroke="#704214" strokeWidth="1.4" />
                <path d="M-5 10 L0 -1 L5 10 Z" fill="#7F5933" />
                <circle cx="14" cy="7" r="4" fill="#D9795B" />
                <circle cx="14" cy="6" r="2.2" fill="#E1DE33" />
              </g>
            )}

            {hasFarm && (
              <g transform={`translate(${farmPt.x}, ${farmPt.y})`}>
                <rect
                  x="-22"
                  y="-12"
                  width="44"
                  height="24"
                  rx="3"
                  fill={hasTerrace ? '#52796F' : '#8F9779'}
                  stroke="#01411C"
                  strokeWidth="1.4"
                />
                <line
                  x1="-15"
                  y1="-5"
                  x2={15 + Math.sin(animTime * 1.8) * 1.2}
                  y2="-5"
                  stroke="#C8D5B9"
                  strokeWidth="3.2"
                />
                <line
                  x1="-15"
                  y1="2"
                  x2={15 - Math.sin(animTime * 1.8) * 1.2}
                  y2="2"
                  stroke="#E1DE33"
                  strokeWidth="3"
                />
                <line x1="-15" y1="8" x2="15" y2="8" stroke="#2E8B57" strokeWidth="2.8" />
              </g>
            )}

            {hasBoathouse && (
              <g transform={`translate(${boathousePt.x}, ${boathousePt.y})`}>
                <rect x="-18" y="-3" width="36" height="15" rx="2" fill="#7F5933" stroke="#704214" strokeWidth="1.3" />
                <path d="M-16 -3 L0 -19 L16 -3 Z" fill="#EAAB6F" stroke="#704214" strokeWidth="1.3" />
              </g>
            )}

            {hasQuarry && (
              <g transform={`translate(${quarryPt.x}, ${quarryPt.y})`}>
                <polygon points="-18,9 -9,-12 9,-14 18,9" fill="#E2DFD2" stroke="#704214" strokeWidth="1.5" />
                <rect x="-6" y="-4" width="11" height="9" fill="#7F5933" />
              </g>
            )}

            {hasBeacon && (
              <g transform={`translate(${beaconPt.x}, ${beaconPt.y})`}>
                <rect x="-8" y="-22" width="16" height="26" rx="2" fill="#F5F2E9" stroke="#704214" strokeWidth="1.5" />
                <circle cx="0" cy="-25" r="6" fill="#E1DE33" stroke="#704214" strokeWidth="1.2" />
              </g>
            )}

            {/* Buildings Constructed on Expanded Eastern Plots */}
            {expansionBuildings.map((eb) => (
              <g key={eb.tileId} transform={`translate(${eb.pt.x}, ${eb.pt.y})`}>
                <rect
                  x="-13"
                  y="-9"
                  width="26"
                  height="18"
                  rx="2.5"
                  fill={eb.blueprintId === 'small_farm' || eb.blueprintId === 'terraced_garden' ? '#8F9779' : '#F5F2E9'}
                  stroke="#704214"
                  strokeWidth="1.4"
                />
                <path d="M-15 -8 L0 -20 L15 -8 Z" fill="#D9795B" stroke="#704214" strokeWidth="1.2" />
              </g>
            ))}

            {/* Distant Ridge & Ruins Landmarks */}
            <g transform={`translate(${ridgePt.x}, ${ridgePt.y})`} opacity={ridgeSurveyed ? 0.92 : 0.58}>
              <path
                d="M-24 14 L-6 -18 L8 2 L20 -10 L30 14 Z"
                fill="#52796F"
                stroke="#01411C"
                strokeWidth="1.2"
              />
            </g>
            <g transform={`translate(${ruinsPt.x}, ${ruinsPt.y})`} opacity="0.58">
              <rect x="-15" y="-11" width="6" height="19" rx="1" fill="#7F5933" />
              <rect x="-3" y="-17" width="6" height="25" rx="1" fill="#7F5933" />
              <rect x="9" y="-9" width="6" height="17" rx="1" fill="#7F5933" />
            </g>

            {/* Subtle Living Settlers Tending the Island */}
            {[
              { x: hearthPt.x - 24 + settlerBob, y: hearthPt.y + 18 },
              { x: farmPt.x + 24 - settlerBob * 0.6, y: farmPt.y + 14 },
            ].map((sp, i) => (
              <g key={i} transform={`translate(${sp.x}, ${sp.y})`} pointerEvents="none">
                <path d="M-4.5 9 L-2.5 0 H2.5 L4.5 9 Z" fill={cloth.hex} stroke="#704214" strokeWidth="0.9" />
                <circle cx="0" cy="-2.8" r="3" fill="#F7D9BC" stroke="#704214" strokeWidth="0.9" />
              </g>
            ))}

            {/* THE ARCHITECT — Anchored Beside First Home Building With Exact Coat, Metal & Headgear */}
            <g
              transform={`translate(${architectPt.x}, ${architectPt.y})`}
              onClick={() => {
                const hearthMs = milestones.find((m) => m.kind === 'hearth');
                if (hearthMs) onSelectMilestone(hearthMs);
              }}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label="The Architect standing by your home hearth"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  const hearthMs = milestones.find((m) => m.kind === 'hearth');
                  if (hearthMs) onSelectMilestone(hearthMs);
                }
              }}
            >
              {isZoomedOut ? (
                <g>
                  <circle
                    cx="0"
                    cy="0"
                    r="14"
                    fill="#F5F2E9"
                    stroke={metal.primaryHex}
                    strokeWidth="2.4"
                  />
                  <circle cx="0" cy="0" r="8" fill={cloth.hex} />
                  <polygon points="0,-6 4.5,0 0,6 -4.5,0" fill={metal.highlightHex} />
                </g>
              ) : (
                <g transform="translate(-22, -40)">
                  <ellipse cx="22" cy="48" rx="14" ry="5" fill="#030001" fillOpacity="0.2" />
                  <svg width="44" height="52" viewBox="0 0 64 76">
                    <ArchitectIcon
                      clothingColorId={world.clothingColorId}
                      metallicDetail={world.architect?.metallicDetail}
                      headgearId={world.architect?.headgearId}
                      size="md"
                      className="w-full h-full"
                      showAura={false}
                    />
                  </svg>
                </g>
              )}
            </g>

            {/* Unexplored Frontier Mist Veil */}
            <g pointerEvents="none" opacity={ridgeSurveyed ? 0.36 : 0.68}>
              <ellipse cx={ruinsPt.x - 18} cy={ruinsPt.y - 8} rx="78" ry="26" fill={pal.fog} />
              <ellipse cx={ruinsPt.x + 18} cy={ruinsPt.y + 18} rx="86" ry="28" fill={pal.fog} />
              {!ridgeSurveyed && (
                <ellipse cx={ridgePt.x} cy={ridgePt.y - 6} rx="84" ry="28" fill={pal.fog} />
              )}
            </g>

            {/* Drifting Atmospheric Clouds */}
            <g pointerEvents="none" opacity={sky.cloudOp}>
              {[
                { baseX: 160, y: 78, sc: 0.92, spd: 6.2 },
                { baseX: 520, y: 120, sc: 0.8, spd: 4.8 },
              ].map((cl, i) => {
                const cx = ((cl.baseX + animTime * cl.spd) % (mapWidth + 180)) - 90;
                return (
                  <g
                    key={i}
                    transform={`translate(${cx.toFixed(1)}, ${cl.y}) scale(${cl.sc})`}
                    fill={sky.cloud}
                  >
                    <ellipse cx="0" cy="4" rx="30" ry="10" />
                    <circle cx="-10" cy="-2" r="11" />
                    <circle cx="8" cy="-4" r="13" />
                  </g>
                );
              })}
            </g>

            {/* Clickable Milestone Pins */}
            {milestones.map((ms) => {
              const pt = p(ms.u, ms.v);
              const isSelected = ms.id === selectedMilestoneId;
              const isAchieved = ms.status === 'achieved';

              return (
                <g
                  key={ms.id}
                  transform={`translate(${pt.x}, ${pt.y})`}
                  onClick={() => onSelectMilestone(ms)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${ms.title} (${isAchieved ? `Day ${ms.dayAchieved}` : 'Uncharted'})`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectMilestone(ms);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  <circle r="22" fill="transparent" />
                  {isSelected && (
                    <circle
                      r="16"
                      fill="none"
                      stroke="#E1DE33"
                      strokeWidth="3"
                    />
                  )}
                  <circle
                    r="10"
                    fill={isAchieved ? '#01411C' : '#FAF8F2'}
                    stroke={isAchieved ? '#F5F2E9' : '#704214'}
                    strokeDasharray={isAchieved ? undefined : '3 2'}
                    strokeWidth="2"
                  />
                  {isAchieved ? (
                    <circle r="3.6" fill="#E1DE33" />
                  ) : (
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#704214"
                    >
                      ?
                    </text>
                  )}
                </g>
              );
            })}

            {/* Time-of-day Night Wash + Cartographic Vignette */}
            {sky.nightTint > 0 && (
              <rect
                width={mapWidth}
                height={mapHeight}
                fill="#0D1E30"
                fillOpacity={sky.nightTint}
                pointerEvents="none"
              />
            )}
            <rect
              width={mapWidth}
              height={mapHeight}
              fill="url(#ws-rep-vignette)"
              pointerEvents="none"
            />
          </svg>
        </WorldReportViewport>

        {/* Bottom Legend Strip */}
        <div className="px-4 py-2.5 border-t border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E574C]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#01411C] inline-block" />
              <span>Achieved Milestone</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full border border-dashed border-[#704214] bg-[#FAF8F2] inline-block" />
              <span>Uncharted Horizon</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full border inline-block"
                style={{ backgroundColor: cloth.hex, borderColor: metal.primaryHex }}
              />
              <span>The Architect at Hearth</span>
            </span>
          </div>
          {selectedMilestone && (
            <span className="font-medium text-[#01411C] truncate">
              Focused: {selectedMilestone.title}
            </span>
          )}
        </div>
      </div>
    );
  }
);
