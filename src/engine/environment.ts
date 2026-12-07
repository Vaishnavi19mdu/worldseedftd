import type { BiomeId, IslandTile, MapHighlightZone } from '../types';
import { getIslandSurfaceHeight, tileGridToWorldXZ } from './worldGenerator';

export const ENVIRONMENT_ANCHORS = {
  forest: { x: -2.45, z: -1.85 },
  headland: { x: 2.95, z: 2.25 },
  commons: { x: 0.72, z: 0.75 },
  cove: { x: -1.65, z: 5.35 },
} as const;

export function getHighlightWorldPosition(
  zone: MapHighlightZone,
  tiles: IslandTile[],
  seedPhrase: string,
  biomeId: BiomeId,
  tileId?: string
): { x: number; y: number; z: number } {
  if (zone === 'building' && tileId) {
    const tile = tiles.find((t) => t.id === tileId);
    if (tile) {
      const xz = tileGridToWorldXZ(tile.col, tile.row);
      return {
        x: xz.x,
        y: Math.max(0.18, getIslandSurfaceHeight(xz.x, xz.z, seedPhrase, biomeId)),
        z: xz.z,
      };
    }
  }

  if (zone === 'cove') {
    const pt = ENVIRONMENT_ANCHORS.cove;
    return { x: pt.x, y: 0.16, z: pt.z };
  }

  const anchor =
    zone === 'forest'
      ? ENVIRONMENT_ANCHORS.forest
      : zone === 'headland'
        ? ENVIRONMENT_ANCHORS.headland
        : ENVIRONMENT_ANCHORS.commons;

  return {
    x: anchor.x,
    y: Math.max(0.22, getIslandSurfaceHeight(anchor.x, anchor.z, seedPhrase, biomeId)),
    z: anchor.z,
  };
}
