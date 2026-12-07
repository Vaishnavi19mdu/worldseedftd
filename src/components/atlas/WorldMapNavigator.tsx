import type { PointerEvent } from 'react';
import { projectLandscapeCoord } from '../../engine/milestones';
import type { AtlasMilestone, BiomeId, WorldState } from '../../types';

interface WorldMapNavigatorProps {
  world: WorldState;
  milestones: AtlasMilestone[];
  selectedMilestoneId: string;
  isVertical: boolean;
  mapWidth: number;
  mapHeight: number;
  viewportRect: { x: number; y: number; width: number; height: number };
  onJumpToMapPoint: (mapX: number, mapY: number) => void;
}

function getNavigatorColors(biomeId: BiomeId) {
  switch (biomeId) {
    case 'arid':
      return { sea: '#4D7B87', land: '#D99466', meadow: '#E7B98A', fog: '#F7E9D7' };
    case 'frost':
      return { sea: '#3D657A', land: '#CBD8DF', meadow: '#EEF2EC', fog: '#F5F2E9' };
    case 'verdant':
    default:
      return { sea: '#3B6D73', land: '#8F9779', meadow: '#C8D5B9', fog: '#F5F2E9' };
  }
}

export function WorldMapNavigator({
  world,
  milestones,
  selectedMilestoneId,
  isVertical,
  mapWidth,
  mapHeight,
  viewportRect,
  onJumpToMapPoint,
}: WorldMapNavigatorProps) {
  const pal = getNavigatorColors(world.biomeId);

  const navWidth = isVertical ? 220 : 480;
  const navHeight = isVertical ? 320 : 208;
  const scaleX = navWidth / mapWidth;
  const scaleY = navHeight / mapHeight;

  const rx = Math.max(2, viewportRect.x * scaleX);
  const ry = Math.max(2, viewportRect.y * scaleY);
  const rw = Math.max(18, Math.min(navWidth - rx - 2, viewportRect.width * scaleX));
  const rh = Math.max(16, Math.min(navHeight - ry - 2, viewportRect.height * scaleY));

  const p = (u: number, v: number) => {
    const pt = projectLandscapeCoord(u, v, isVertical);
    return { x: pt.x * scaleX, y: pt.y * scaleY };
  };

  const handleClick = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const ratioX = (e.clientX - rect.left) / rect.width;
    const ratioY = (e.clientY - rect.top) / rect.height;
    onJumpToMapPoint(ratioX * mapWidth, ratioY * mapHeight);
  };

  const cove = p(0.14, -0.34);
  const hearth = p(0.22, 0.08);
  const mid = p(0.5, 0);
  const ridge = p(0.84, 0.02);
  const arch = p(0.25, 0.24);
  const eastShelf = p(0.56, 0.78);
  const isExpanded = Boolean(world.landExpansion?.expanded);

  return (
    <div className="rounded-[14px] border border-[rgba(112,66,20,0.2)] bg-[#FAF8F2] p-3.5 sm:p-4 space-y-2.5 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-sm sm:text-base font-semibold text-[#030001]">
            Illustrated Map Navigator
          </h3>
          <p className="text-[11px] text-[#5E574C]">
            Click or tap anywhere on this overview to pan the world map directly to that region
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#5E574C]">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E1DE33] border border-[#704214]" />
            <span>Architect &amp; Hearth</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-2 border border-[#F5F2E9] bg-[#E1DE33]/30" />
            <span>Viewport</span>
          </span>
        </div>
      </div>

      <div className="flex justify-center rounded-[10px] border border-[rgba(112,66,20,0.2)] bg-[#2F5B61] p-2 overflow-hidden">
        <svg
          viewBox={`0 0 ${navWidth} ${navHeight}`}
          onPointerDown={handleClick}
          role="button"
          tabIndex={0}
          aria-label="Interactive island map navigator — click to jump to a region"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onJumpToMapPoint(mapWidth / 2, mapHeight / 2);
            }
          }}
          className={
            isVertical
              ? 'w-[220px] max-w-full h-auto cursor-pointer block'
              : 'w-full max-w-[520px] h-auto cursor-pointer block'
          }
        >
          <rect width={navWidth} height={navHeight} rx="6" fill={pal.sea} />

          {/* Simplified Geographic Island Silhouette */}
          <ellipse
            cx={(cove.x + ridge.x) / 2}
            cy={(cove.y + ridge.y) / 2}
            rx={isVertical ? 76 : 196}
            ry={isVertical ? 128 : 74}
            fill={pal.land}
            fillOpacity="0.88"
            stroke="#704214"
            strokeWidth="1.2"
          />

          {/* Connected +15% Eastern Expansion Shelf */}
          {isExpanded && (
            <ellipse
              cx={eastShelf.x}
              cy={eastShelf.y}
              rx={isVertical ? 32 : 76}
              ry={isVertical ? 54 : 26}
              fill={pal.meadow}
              fillOpacity="0.94"
              stroke="#E1DE33"
              strokeWidth="1.1"
            />
          )}

          {/* Explored Fertile Settlement Meadow */}
          <ellipse
            cx={(cove.x + mid.x) / 2}
            cy={(cove.y + mid.y) / 2}
            rx={isVertical ? 56 : 106}
            ry={isVertical ? 68 : 54}
            fill={pal.meadow}
            fillOpacity="0.92"
          />

          {/* Unexplored Northern Frontier Mist */}
          <ellipse
            cx={ridge.x}
            cy={ridge.y}
            rx={isVertical ? 54 : 52}
            ry={isVertical ? 38 : 60}
            fill={pal.fog}
            fillOpacity="0.62"
          />

          {/* Settlement Center & Architect Marker */}
          <circle
            cx={hearth.x}
            cy={hearth.y}
            r="4.5"
            fill="#01411C"
            stroke="#F5F2E9"
            strokeWidth="1.2"
          />
          <circle
            cx={arch.x}
            cy={arch.y}
            r="3.2"
            fill="#E1DE33"
            stroke="#704214"
            strokeWidth="1"
          />

          {/* Milestones */}
          {milestones.map((ms) => {
            const pt = p(ms.u, ms.v);
            const isSel = ms.id === selectedMilestoneId;
            return (
              <circle
                key={ms.id}
                cx={pt.x}
                cy={pt.y}
                r={isSel ? 4.4 : 2.8}
                fill={
                  isSel
                    ? '#E1DE33'
                    : ms.status === 'achieved'
                      ? '#2E8B57'
                      : '#FAF8F2'
                }
                stroke="#030001"
                strokeWidth={isSel ? 1.2 : 0.7}
              />
            );
          })}

          {/* Live Viewport Tracking Frame */}
          <rect
            x={rx}
            y={ry}
            width={rw}
            height={rh}
            rx="2.5"
            fill="#E1DE33"
            fillOpacity="0.16"
            stroke="#F5F2E9"
            strokeWidth="1.6"
          />
        </svg>
      </div>
    </div>
  );
}
