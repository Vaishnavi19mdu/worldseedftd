import { BIOME_CATALOG } from '../../data';
import type { BiomeId, IslandTile, TerrainKind } from '../../types';
import { WORLDSEED_PALETTE } from '../../utilities';

interface IslandCanvasPreviewProps {
  tiles: IslandTile[];
  biomeId: BiomeId;
  selectedTileId?: string | null;
  onSelectTile?: (tile: IslandTile) => void;
}

function getTileFill(terrain: TerrainKind, biomeId: BiomeId): string {
  const biome = BIOME_CATALOG[biomeId];
  switch (terrain) {
    case 'water':
      return biome.waterColor;
    case 'shore':
      return biome.shoreColor;
    case 'meadow':
      return WORLDSEED_PALETTE.sageMist;
    case 'forest':
      return biome.canopyColor;
    case 'ridge':
      return WORLDSEED_PALETTE.stoneLinen;
  }
}

export function IslandCanvasPreview({
  tiles,
  biomeId,
  selectedTileId,
  onSelectTile,
}: IslandCanvasPreviewProps) {
  const tileSize = 54;
  const gap = 8;
  const cols = 7;
  const rows = 5;
  const padding = 20;
  const width = padding * 2 + cols * tileSize + (cols - 1) * gap;
  const height = padding * 2 + rows * tileSize + (rows - 1) * gap;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Illustrated island terrain grid"
      className="w-full h-auto rounded-[14px] border border-[rgba(112,66,20,0.14)] bg-[#A9C7D8]/35"
    >
      {tiles.map((tile) => {
        const x = padding + tile.col * (tileSize + gap);
        const y = padding + tile.row * (tileSize + gap);
        const isSelected = selectedTileId === tile.id;
        const fill = getTileFill(tile.terrain, biomeId);

        return (
          <g
            key={tile.id}
            onClick={() => onSelectTile?.(tile)}
            className={onSelectTile ? 'cursor-pointer' : undefined}
          >
            <rect
              x={x}
              y={y}
              width={tileSize}
              height={tileSize}
              rx={tile.terrain === 'water' ? 14 : 10}
              fill={fill}
              fillOpacity={tile.terrain === 'water' ? 0.45 : 0.95}
              stroke={
                isSelected
                  ? WORLDSEED_PALETTE.obsidianInk
                  : tile.terrain === 'water'
                    ? 'rgba(82, 121, 111, 0.25)'
                    : 'rgba(112, 66, 20, 0.35)'
              }
              strokeWidth={isSelected ? 2.5 : 1.25}
            />

            {tile.terrain === 'forest' && !tile.buildingId && (
              <g pointerEvents="none">
                <path
                  d={`M${x + 27} ${y + 12}L${x + 37} ${y + 34}H${x + 17}L${x + 27} ${y + 12}Z`}
                  fill={WORLDSEED_PALETTE.deepPine}
                />
                <rect
                  x={x + 25}
                  y={y + 34}
                  width="4"
                  height="7"
                  fill={WORLDSEED_PALETTE.umberEarth}
                />
              </g>
            )}

            {tile.terrain === 'ridge' && !tile.buildingId && (
              <path
                d={`M${x + 13} ${y + 37}L${x + 24} ${y + 18}L${x + 32} ${y + 28}L${x + 41} ${y + 37}H${x + 13}Z`}
                fill={WORLDSEED_PALETTE.cedarBark}
                fillOpacity="0.65"
                pointerEvents="none"
              />
            )}

            {tile.buildingId && (
              <g pointerEvents="none">
                <rect
                  x={x + 16}
                  y={y + 24}
                  width="22"
                  height="16"
                  rx="2"
                  fill={WORLDSEED_PALETTE.parchment}
                  stroke={WORLDSEED_PALETTE.umberEarth}
                  strokeWidth="1.5"
                />
                <path
                  d={`M${x + 13} ${y + 25}L${x + 27} ${y + 13}L${x + 41} ${y + 25}H${x + 13}Z`}
                  fill={WORLDSEED_PALETTE.clayCoral}
                  stroke={WORLDSEED_PALETTE.umberEarth}
                  strokeWidth="1.5"
                />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
