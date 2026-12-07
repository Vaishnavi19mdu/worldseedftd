import {
  getIslandCoastRadius,
  getIslandSurfaceHeight,
  TILE_WORLD_SIZE,
} from '../../engine';
import type { BiomeId, IslandTile } from '../../types';
import { hashSeed } from '../../utilities';

let cachedSoftwareGl: boolean | null = null;

export function isSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') {
    cachedSoftwareGl = false;
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function getCoastRadiusAtAngle(
  angle: number,
  seedPhrase: string,
  expansionProgress = 0
): number {
  return getIslandCoastRadius(angle, seedPhrase, expansionProgress);
}

export function getStreamCenterX(z: number, seedPhrase: string): number {
  const seedNum = hashSeed(seedPhrase);
  const phase = ((seedNum % 180) * Math.PI) / 180;
  return Math.sin(z * 0.45 + phase * 0.2) * 1.1 + 0.35;
}

export function getStreamProximity(x: number, z: number, seedPhrase: string): number {
  const cx = getStreamCenterX(z, seedPhrase);
  return Math.abs(x - cx);
}

export function getTileFromWorldPoint(
  x: number,
  z: number,
  tiles: IslandTile[]
): IslandTile | null {
  const halfTile = TILE_WORLD_SIZE * 0.52;
  const originOffset = 2; // Central tile (col 2, row 2) sits at world (0, 0)
  let bestTile: IslandTile | null = null;
  let bestDistSq = Number.POSITIVE_INFINITY;

  for (const tile of tiles) {
    const cx = (tile.col - originOffset) * TILE_WORLD_SIZE;
    const cz = (tile.row - originOffset) * TILE_WORLD_SIZE;
    if (Math.abs(x - cx) <= halfTile && Math.abs(z - cz) <= halfTile) {
      const dSq = (x - cx) * (x - cx) + (z - cz) * (z - cz);
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestTile = tile;
      }
    }
  }

  return bestTile;
}

export function getGroundedHeight(
  x: number,
  z: number,
  seedPhrase: string,
  biomeId: BiomeId,
  expansionProgress = 0
): number {
  return getIslandSurfaceHeight(x, z, seedPhrase, biomeId, expansionProgress);
}
