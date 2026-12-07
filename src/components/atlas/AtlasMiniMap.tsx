import type { PointerEvent } from 'react';
import { ARCHIPELAGO_ISLANDS } from '../../data';

interface AtlasMiniMapProps {
  mapWidth: number;
  mapHeight: number;
  viewportRect: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  selectedIslandId: string;
  onJumpToMapPoint: (mapX: number, mapY: number) => void;
}

export function AtlasMiniMap({
  mapWidth,
  mapHeight,
  viewportRect,
  selectedIslandId,
  onJumpToMapPoint,
}: AtlasMiniMapProps) {
  const handlePointerDown = (e: PointerEvent<SVGSVGElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    onJumpToMapPoint(nx * mapWidth, ny * mapHeight);
  };

  return (
    <div
      className="rounded-[10px] border border-[rgba(112,66,20,0.34)] bg-[#F5F2E9]/94 shadow-[0_4px_14px_rgba(3,0,1,0.16)] p-1.5 w-[132px] sm:w-[156px]"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <p className="text-[10px] font-semibold text-[#704214] px-1 pb-1 flex items-center justify-between gap-1">
        <span>Mini-Map</span>
        <span className="text-[#52796F]">Tap to pan</span>
      </p>
      <svg
        viewBox={`0 0 ${mapWidth} ${mapHeight}`}
        onPointerDown={handlePointerDown}
        className="w-full h-auto rounded-[6px] bg-[#3A6D74] cursor-crosshair block border border-[rgba(112,66,20,0.2)]"
        role="img"
        aria-label="Archipelago mini-map showing island positions and current viewport"
      >
        {ARCHIPELAGO_ISLANDS.map((island) => {
          const isSelected = island.id === selectedIslandId;
          const isHome = island.kind === 'home';
          return (
            <circle
              key={island.id}
              cx={island.x}
              cy={island.y}
              r={isSelected ? 34 : 26}
              fill={isHome ? '#E1DE33' : island.accentHex}
              stroke="#F5F2E9"
              strokeWidth={isSelected ? 10 : 6}
            />
          );
        })}

        {/* Current Camera Viewport Box */}
        <rect
          x={Math.max(4, viewportRect.x)}
          y={Math.max(4, viewportRect.y)}
          width={Math.min(mapWidth - 8, viewportRect.width)}
          height={Math.min(mapHeight - 8, viewportRect.height)}
          fill="#E1DE33"
          fillOpacity="0.12"
          stroke="#F5F2E9"
          strokeWidth="12"
          rx="10"
        />
      </svg>
    </div>
  );
}
