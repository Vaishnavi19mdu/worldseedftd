import {
  BIOME_CATALOG,
  DEFAULT_ARCHITECT_APPEARANCE,
  getWorldEmblem,
  getWorldModeSpec,
  SEED_NEIGHBORS,
} from '../data';
import type {
  ArchitectAppearance,
  BiomeId,
  IslandTile,
  PlacedBuilding,
  ResourcePool,
  TerrainKind,
  WorldCreationInput,
  WorldState,
} from '../types';
import { createSeededRng, hashSeed } from '../utilities';
import { createInitialGoldState } from './gold';
import { createInitialLeadershipState } from './leadership';
import { createInitialProgressionState } from './progression';
import { createInitialReport } from './reportGenerator';

export const ISLAND_GRID_COLS = 5;
export const ISLAND_GRID_ROWS = 5;
export const TILE_WORLD_SIZE = 2.05;

export function tileGridToWorldXZ(col: number, row: number): { x: number; z: number } {
  const halfCols = (ISLAND_GRID_COLS - 1) / 2;
  const halfRows = (ISLAND_GRID_ROWS - 1) / 2;
  return {
    x: (col - halfCols) * TILE_WORLD_SIZE,
    z: (row - halfRows) * TILE_WORLD_SIZE,
  };
}

function getBaseCoastRadius(angle: number, seedPhrase: string): number {
  const seedNum = hashSeed(seedPhrase);
  const phaseA = ((seedNum % 360) * Math.PI) / 180;
  const phaseB = (((seedNum >> 8) % 360) * Math.PI) / 180;
  const offset =
    0.72 * Math.sin(angle * 3 + phaseA) +
    0.48 * Math.cos(angle * 5 - phaseB) +
    0.25 * Math.sin(angle * 2 + 0.9);
  return 6.35 + offset;
}

interface CalibratedExpansionSpec {
  peakDelta: number;
  halfWidthRad: number;
  phaseA: number;
  phaseB: number;
}

const expansionCalibrationCache = new Map<string, CalibratedExpansionSpec>();

function evalExpansionLobe(
  angle: number,
  spec: CalibratedExpansionSpec
): number {
  // Shortest signed angular distance from east (+X axis, angle = 0)
  const rel = Math.atan2(Math.sin(angle), Math.cos(angle));
  if (Math.abs(rel) >= spec.halfWidthRad) return 0;

  const t = rel / spec.halfWidthRad;
  const envelope = Math.pow(Math.cos((Math.PI * t) / 2), 2);
  const organicCoast =
    1 +
    0.09 * Math.sin(angle * 7 + spec.phaseA) +
    0.055 * Math.cos(angle * 11 - spec.phaseB);
  return Math.max(0, spec.peakDelta * envelope * organicCoast);
}

function getCalibratedExpansionSpec(seedPhrase: string): CalibratedExpansionSpec {
  const cached = expansionCalibrationCache.get(seedPhrase);
  if (cached) return cached;

  const seedNum = hashSeed(seedPhrase);
  const phaseA = ((seedNum % 360) * Math.PI) / 180;
  const phaseB = (((seedNum >> 8) % 360) * Math.PI) / 180;

  const eastBase = getBaseCoastRadius(0, seedPhrase);
  // Ensure the eastern headland tip (tile 6,2 at x = 8.20) is comfortably inland on every seed
  const peakDelta = Math.max(2.35, 9.05 - eastBase);

  const sampleCount = 96;
  const baseRadii: number[] = [];
  let baseAreaSum = 0;
  for (let i = 0; i < sampleCount; i += 1) {
    const ang = (i / sampleCount) * Math.PI * 2 - Math.PI;
    const r = getBaseCoastRadius(ang, seedPhrase);
    baseRadii.push(r);
    baseAreaSum += r * r;
  }

  // Binary search half-width so total 2D island surface area increases by exact 15%
  let lo = 0.62;
  let hi = 1.38;
  for (let iter = 0; iter < 18; iter += 1) {
    const mid = (lo + hi) * 0.5;
    const probe: CalibratedExpansionSpec = {
      peakDelta,
      halfWidthRad: mid,
      phaseA,
      phaseB,
    };
    let expAreaSum = 0;
    for (let i = 0; i < sampleCount; i += 1) {
      const ang = (i / sampleCount) * Math.PI * 2 - Math.PI;
      const r = baseRadii[i] + evalExpansionLobe(ang, probe);
      expAreaSum += r * r;
    }
    if (expAreaSum / baseAreaSum < 1.15) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const finalSpec: CalibratedExpansionSpec = {
    peakDelta,
    halfWidthRad: (lo + hi) * 0.5,
    phaseA,
    phaseB,
  };
  expansionCalibrationCache.set(seedPhrase, finalSpec);
  return finalSpec;
}

export function getIslandCoastRadius(
  angle: number,
  seedPhrase: string,
  expansionProgress = 0
): number {
  const baseR = getBaseCoastRadius(angle, seedPhrase);
  if (expansionProgress <= 0.0001) return baseR;
  const clamped = Math.max(0, Math.min(1, expansionProgress));
  const spec = getCalibratedExpansionSpec(seedPhrase);
  return baseR + evalExpansionLobe(angle, spec) * clamped;
}

function getPlayableCoastRadius(angle: number, seedPhrase: string): number {
  return getBaseCoastRadius(angle, seedPhrase);
}

/**
 * Computes a deterministic, solid-ground anchor beside the Architect's first established
 * home building (outside building walls and well inside coastline bounds).
 */
export function resolveArchitectHomeAnchor(params: {
  seedPhrase: string;
  tiles: IslandTile[];
  buildings: PlacedBuilding[];
  preferredHomeBuildingId?: string | null;
}): { homeBuildingId: string | null; homeAnchorXZ: { x: number; z: number } } {
  const { seedPhrase, tiles, buildings, preferredHomeBuildingId } = params;

  const homeBuilding =
    (preferredHomeBuildingId
      ? buildings.find((b) => b.instanceId === preferredHomeBuildingId)
      : undefined) ??
    buildings.find((b) => b.blueprintId === 'timber_hearth') ??
    buildings[0] ??
    null;

  const homeTile =
    (homeBuilding ? tiles.find((t) => t.id === homeBuilding.tileId) : undefined) ??
    tiles.find((t) => t.col === 2 && t.row === 2) ??
    tiles[0];

  const baseXZ = homeTile ? tileGridToWorldXZ(homeTile.col, homeTile.row) : { x: 0, z: 0 };
  const rotY = homeTile ? ((homeTile.col * 7 + homeTile.row * 13) % 4) * (Math.PI / 2) : 0;

  const buildingCenters = buildings
    .map((b) => {
      const t = tiles.find((tile) => tile.id === b.tileId);
      return t ? tileGridToWorldXZ(t.col, t.row) : null;
    })
    .filter((pt): pt is { x: number; z: number } => pt !== null);

  const localOffsets = [
    { dx: 0.68, dz: 0.66 },
    { dx: -0.68, dz: 0.66 },
    { dx: 0.82, dz: 0.1 },
    { dx: 0.1, dz: 0.84 },
    { dx: -0.82, dz: -0.1 },
  ];

  const cosR = Math.cos(rotY);
  const sinR = Math.sin(rotY);

  for (const off of localOffsets) {
    const cx = Number((baseXZ.x + off.dx * cosR + off.dz * sinR).toFixed(3));
    const cz = Number((baseXZ.z - off.dx * sinR + off.dz * cosR).toFixed(3));
    const angle = Math.atan2(cz, cx);
    const maxSafeR = getPlayableCoastRadius(angle, seedPhrase) * 0.72;
    if (Math.hypot(cx, cz) > maxSafeR) continue;

    const clearsBuildings = buildingCenters.every(
      (bc) => Math.hypot(cx - bc.x, cz - bc.z) >= 0.74
    );
    if (clearsBuildings) {
      return {
        homeBuildingId: homeBuilding?.instanceId ?? null,
        homeAnchorXZ: { x: cx, z: cz },
      };
    }
  }

  return {
    homeBuildingId: homeBuilding?.instanceId ?? null,
    homeAnchorXZ: {
      x: Number((baseXZ.x * 0.8 + 0.68).toFixed(3)),
      z: Number((baseXZ.z * 0.8 + 0.64).toFixed(3)),
    },
  };
}

function evalTerrainHeightAtNorm(
  x: number,
  z: number,
  radialNorm: number,
  phaseA: number,
  phaseB: number,
  biomeId: BiomeId
): number {
  if (radialNorm >= 1.0) {
    return -0.55 - Math.min(0.85, (radialNorm - 1.0) * 1.8);
  }

  const edgeFalloff = Math.pow(Math.max(0, 1 - radialNorm * radialNorm), 0.72);
  let baseHeight = 0.25 + edgeFalloff * 1.42;

  const undulation =
    Math.sin(x * 0.55 + phaseA) * Math.cos(z * 0.52 + phaseB) * 0.26 +
    Math.sin((x + z) * 0.38) * 0.14;

  if (biomeId === 'arid') {
    const terrace = Math.round((baseHeight + undulation * 0.5) * 3.2) / 3.2;
    baseHeight = baseHeight * 0.45 + terrace * 0.55;
  } else if (biomeId === 'frost') {
    baseHeight += Math.max(0, 1 - radialNorm * 1.15) * 0.48 + undulation * 0.85;
  } else {
    const creekDip = Math.exp(-Math.pow(x - Math.sin(z * 0.45) * 1.1, 2) * 1.6) * 0.32;
    baseHeight += undulation - creekDip * (1 - radialNorm * 0.4);
  }

  return Math.max(0.08, baseHeight);
}

/**
 * Deterministic continuous heightfield shared by the 3D terrain mesh, trees,
 * rocks, buildings, inhabitants, and tile selection rings so everything sits
 * flush on the organic island surface. Supports gradual +15% coastal expansion
 * while preserving the interior island elevation untouched.
 */
export function getIslandSurfaceHeight(
  x: number,
  z: number,
  seedPhrase: string,
  biomeId: BiomeId,
  expansionProgress = 0
): number {
  const seedNum = hashSeed(seedPhrase);
  const phaseA = ((seedNum % 360) * Math.PI) / 180;
  const phaseB = (((seedNum >> 8) % 360) * Math.PI) / 180;

  const angle = Math.atan2(z, x);
  const dist = Math.sqrt(x * x + z * z);
  const baseRadius = getBaseCoastRadius(angle, seedPhrase);
  const baseNorm = dist / baseRadius;
  const baseH = evalTerrainHeightAtNorm(x, z, baseNorm, phaseA, phaseB, biomeId);

  if (expansionProgress <= 0.0001) {
    return baseH;
  }

  const expandedRadius = getIslandCoastRadius(angle, seedPhrase, expansionProgress);
  if (expandedRadius <= baseRadius + 0.0005 || dist <= baseRadius * 0.68) {
    return baseH;
  }

  const expNorm = dist / expandedRadius;
  const expH = evalTerrainHeightAtNorm(x, z, expNorm, phaseA, phaseB, biomeId);
  const blendT = Math.min(1, Math.max(0, (dist - baseRadius * 0.68) / (baseRadius * 0.32)));
  const smoothBlend = blendT * blendT * (3 - 2 * blendT);
  return baseH + (expH - baseH) * smoothBlend;
}

function resolveTileTerrain(
  col: number,
  row: number,
  jitter: number,
  seedPhrase: string,
  biomeId: BiomeId
): { terrain: TerrainKind; elevation: number } {
  const { x, z } = tileGridToWorldXZ(col, row);
  const h = getIslandSurfaceHeight(x, z, seedPhrase, biomeId);
  const distFromCenter = Math.hypot(col - 2, row - 2);

  if (distFromCenter >= 2.6 && jitter < -0.15) {
    return { terrain: 'shore', elevation: 1 };
  }
  if (distFromCenter >= 2.15) {
    return { terrain: 'shore', elevation: 1 };
  }
  if (h > 1.48 || (distFromCenter <= 1.15 && jitter > 0.35)) {
    return { terrain: 'ridge', elevation: 4 };
  }
  if (jitter < -0.05 || (col === 1 && row === 1) || (col === 3 && row === 2)) {
    return { terrain: 'forest', elevation: 3 };
  }
  return { terrain: 'meadow', elevation: 2 };
}

export function generateIslandTiles(
  seedPhrase: string,
  biomeId: BiomeId = 'verdant'
): IslandTile[] {
  const rng = createSeededRng(seedPhrase);
  const tiles: IslandTile[] = [];

  for (let row = 0; row < ISLAND_GRID_ROWS; row += 1) {
    for (let col = 0; col < ISLAND_GRID_COLS; col += 1) {
      const jitter = rng() * 2 - 1;
      const { terrain, elevation } = resolveTileTerrain(
        col,
        row,
        jitter,
        seedPhrase,
        biomeId
      );
      tiles.push({
        id: `tile-${col}-${row}`,
        col,
        row,
        terrain,
        elevation,
        buildingId: null,
      });
    }
  }

  return tiles;
}

export function createNewWorld(input: WorldCreationInput): WorldState {
  const cleanCivName = input.name.trim() || 'Fernhollow';
  const cleanIslandName = input.islandName?.trim() || cleanCivName;
  const cleanSeed = input.seedPhrase.trim() || 'clover-tide-01';
  const biome = BIOME_CATALOG[input.biomeId] ?? BIOME_CATALOG.verdant;
  const modeSpec = getWorldModeSpec(input.worldMode);
  const emblem = getWorldEmblem(input.emblemId);

  const baseResources: ResourcePool = {
    timber: Math.max(
      4,
      14 + (biome.startingBonus.timber ?? 0) + (modeSpec.startingResourceOffset.timber ?? 0)
    ),
    stone: Math.max(
      3,
      10 + (biome.startingBonus.stone ?? 0) + (modeSpec.startingResourceOffset.stone ?? 0)
    ),
    grain: Math.max(
      4,
      12 + (biome.startingBonus.grain ?? 0) + (modeSpec.startingResourceOffset.grain ?? 0)
    ),
    harmony: Math.max(
      4,
      10 + (biome.startingBonus.harmony ?? 0) + (modeSpec.startingResourceOffset.harmony ?? 0)
    ),
    gold: 0,
  };

  const tiles = generateIslandTiles(cleanSeed, biome.id);
  // Seed one starting Timber Hearth on the central meadow tile so the island immediately has a lived-in anchor
  const centerTile = tiles.find((t) => t.col === 2 && t.row === 2) ?? tiles[12];
  if (centerTile) {
    centerTile.terrain = 'meadow';
    centerTile.buildingId = 'timber_hearth';
  }

  const initialBuildings: PlacedBuilding[] = centerTile
    ? [
        {
          instanceId: 'bld-initial-hearth',
          blueprintId: 'timber_hearth',
          tileId: centerTile.id,
          builtOnDay: 1,
        },
      ]
    : [];

  const anchor = resolveArchitectHomeAnchor({
    seedPhrase: cleanSeed,
    tiles,
    buildings: initialBuildings,
  });

  const architect: ArchitectAppearance = {
    ...DEFAULT_ARCHITECT_APPEARANCE,
    homeBuildingId: anchor.homeBuildingId,
    homeAnchorXZ: anchor.homeAnchorXZ,
  };

  const nowIso = new Date().toISOString();

  return {
    id: `world-${Date.now()}`,
    name: cleanCivName,
    islandName: cleanIslandName,
    seedPhrase: cleanSeed,
    biomeId: biome.id,
    worldMode: modeSpec.id,
    emblemId: emblem.id,
    era: 'Sprout',
    day: 1,
    population: 7,
    energy: 3,
    maxEnergy: 3,
    resources: baseResources,
    tiles,
    buildings: initialBuildings,
    actionLog: [],
    reports: [createInitialReport(cleanCivName, biome.name)],
    neighbors: SEED_NEIGHBORS,
    clothingColorId: input.clothingColorId || 'forest_green',
    architect,
    completedActionsToday: [],
    unlockedResearchIds: [],
    environmentEffects: {
      forageCount: 0,
      quarryCount: 0,
      commonsCount: 0,
      voyageCount: 0,
      exploredNeighborIds: ['neighbor-oakhaven', 'neighbor-alder'],
      newlyDiscoveredIslandId: null,
    },
    landExpansion: {
      unlockedOnDay: null,
      expanded: false,
      expandedOnDay: null,
      areaIncreasePercent: 15,
      addedTileIds: [],
      discoveryNotified: false,
    },
    goldState: createInitialGoldState(cleanSeed, biome.id, tiles),
    progression: createInitialProgressionState(),
    leadership: createInitialLeadershipState(7),
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
  };
}


