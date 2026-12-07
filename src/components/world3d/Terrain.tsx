import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getIslandSurfaceHeight, tileGridToWorldXZ, TILE_WORLD_SIZE } from '../../engine';
import type { BiomeId, IslandTile } from '../../types';
import {
  getCoastRadiusAtAngle,
  getStreamCenterX,
  getStreamProximity,
  getTileFromWorldPoint,
} from './islandMath';

interface TerrainProps {
  seedPhrase: string;
  biomeId: BiomeId;
  tiles: IslandTile[];
  isExpanded?: boolean;
  expansionCinematicActive?: boolean;
  expansionGlowActive?: boolean;
  selectedTileId?: string | null;
  hoveredTileId?: string | null;
  onSelectTile?: (tile: IslandTile) => void;
  onHoverTile?: (tile: IslandTile | null) => void;
  interactive?: boolean;
}

interface BiomeColorScheme {
  grassPrimary: THREE.Color;
  grassSecondary: THREE.Color;
  shore: THREE.Color;
  ridge: THREE.Color;
  cliffUpper: THREE.Color;
  cliffLower: THREE.Color;
  streamBed: THREE.Color;
}

function getBiomeColors(biomeId: BiomeId): BiomeColorScheme {
  switch (biomeId) {
    case 'arid':
      return {
        grassPrimary: new THREE.Color('#EAAB6F'),
        grassSecondary: new THREE.Color('#D9795B'),
        shore: new THREE.Color('#F7D9BC'),
        ridge: new THREE.Color('#7F5933'),
        cliffUpper: new THREE.Color('#D9795B'),
        cliffLower: new THREE.Color('#704214'),
        streamBed: new THREE.Color('#52796F'),
      };
    case 'frost':
      return {
        grassPrimary: new THREE.Color('#F5F2E9'),
        grassSecondary: new THREE.Color('#C8D5B9'),
        shore: new THREE.Color('#E2DFD2'),
        ridge: new THREE.Color('#8F9779'),
        cliffUpper: new THREE.Color('#52796F'),
        cliffLower: new THREE.Color('#01411C'),
        streamBed: new THREE.Color('#A9C7D8'),
      };
    case 'verdant':
    default:
      return {
        grassPrimary: new THREE.Color('#2E8B57'),
        grassSecondary: new THREE.Color('#8F9779'),
        shore: new THREE.Color('#F7D9BC'),
        ridge: new THREE.Color('#7F5933'),
        cliffUpper: new THREE.Color('#7F5933'),
        cliffLower: new THREE.Color('#704214'),
        streamBed: new THREE.Color('#52796F'),
      };
  }
}

function buildTopTerrainState(
  seedPhrase: string,
  biomeId: BiomeId,
  colors: BiomeColorScheme,
  expansionProgress: number,
  rings: number,
  segments: number
): { positions: Float32Array; colors: Float32Array } {
  const vertCount = 1 + rings * segments;
  const positions = new Float32Array(vertCount * 3);
  const vertexColors = new Float32Array(vertCount * 3);
  const tempColor = new THREE.Color();

  const centerH = getIslandSurfaceHeight(0, 0, seedPhrase, biomeId, expansionProgress);
  positions[0] = 0;
  positions[1] = centerH;
  positions[2] = 0;
  vertexColors[0] = colors.grassPrimary.r;
  vertexColors[1] = colors.grassPrimary.g;
  vertexColors[2] = colors.grassPrimary.b;

  let idx = 1;
  for (let r = 1; r <= rings; r += 1) {
    const t = r / rings;
    for (let s = 0; s < segments; s += 1) {
      const angle = (s / segments) * Math.PI * 2;
      const coastR = getCoastRadiusAtAngle(angle, seedPhrase, expansionProgress);
      const radius = coastR * (t <= 0.94 ? t / 0.94 : 1 + (t - 0.94) * 1.15);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      let y = getIslandSurfaceHeight(x, z, seedPhrase, biomeId, expansionProgress);
      if (t > 0.94) {
        y = THREE.MathUtils.lerp(y, -0.35, (t - 0.94) / 0.06);
      }

      const pOff = idx * 3;
      positions[pOff] = x;
      positions[pOff + 1] = y;
      positions[pOff + 2] = z;

      const streamDist = getStreamProximity(x, z, seedPhrase);
      if (t > 0.87) {
        tempColor.copy(colors.shore);
      } else if (biomeId === 'verdant' && streamDist < 0.48 && y > 0.22) {
        tempColor.copy(colors.streamBed).lerp(colors.grassSecondary, streamDist / 0.48);
      } else if (biomeId === 'arid' && streamDist < 0.52 && z > -1.4 && z < 1.8) {
        tempColor.copy(colors.streamBed).lerp(colors.shore, 0.35);
      } else if (y > 1.52) {
        tempColor.copy(colors.ridge).lerp(colors.grassSecondary, 0.35);
      } else {
        const blend = (Math.sin(x * 0.7 + z * 0.5) + 1) * 0.5;
        tempColor.copy(colors.grassPrimary).lerp(colors.grassSecondary, blend * 0.65);
      }

      vertexColors[pOff] = tempColor.r;
      vertexColors[pOff + 1] = tempColor.g;
      vertexColors[pOff + 2] = tempColor.b;
      idx += 1;
    }
  }

  return { positions, colors: vertexColors };
}

function buildCliffPositions(
  seedPhrase: string,
  expansionProgress: number,
  cliffRings: number,
  segments: number
): Float32Array {
  const totalVerts = cliffRings * segments + 1;
  const positions = new Float32Array(totalVerts * 3);

  let idx = 0;
  for (let cr = 0; cr < cliffRings; cr += 1) {
    const ct = cr / (cliffRings - 1);
    const depth = -0.15 - ct * 3.1;
    const shrink = 1.0 - Math.pow(ct, 1.35) * 0.86;
    for (let s = 0; s < segments; s += 1) {
      const angle = (s / segments) * Math.PI * 2;
      const coastR = getCoastRadiusAtAngle(angle, seedPhrase, expansionProgress);
      const craggy = 1 + Math.sin(angle * 7 + cr * 1.4) * 0.06 * (1 - ct * 0.6);
      const rad = coastR * shrink * craggy;
      const off = idx * 3;
      positions[off] = Math.cos(angle) * rad;
      positions[off + 1] = depth;
      positions[off + 2] = Math.sin(angle) * rad;
      idx += 1;
    }
  }

  const capOff = idx * 3;
  positions[capOff] = 0;
  positions[capOff + 1] = -3.55;
  positions[capOff + 2] = 0;

  return positions;
}

export function Terrain({
  seedPhrase,
  biomeId,
  tiles,
  isExpanded = false,
  expansionCinematicActive = false,
  expansionGlowActive = false,
  selectedTileId,
  hoveredTileId,
  onSelectTile,
  onHoverTile,
  interactive = false,
}: TerrainProps) {
  const waterfallRef = useRef<THREE.Mesh>(null);
  const glowRingRef = useRef<THREE.Mesh>(null);
  const glowDiscRef = useRef<THREE.Mesh>(null);
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);

  const animProgressRef = useRef<number>(isExpanded && !expansionCinematicActive ? 1 : 0);
  const wasCinematicRef = useRef<boolean>(expansionCinematicActive);
  const needsNormalRecomputeRef = useRef<boolean>(false);

  // Precompute paired base (0%) and expanded (+15%) terrain meshes for zero-allocation morphing
  const {
    topGeometry,
    cliffGeometry,
    streamGeometry,
    waterfallPos,
    baseTopPos,
    expTopPos,
    baseTopCol,
    expTopCol,
    baseCliffPos,
    expCliffPos,
  } = useMemo(() => {
    const colors = getBiomeColors(biomeId);
    const rings = 34;
    const segments = 72;
    const cliffRings = 6;

    const baseTop = buildTopTerrainState(seedPhrase, biomeId, colors, 0, rings, segments);
    const expTop = buildTopTerrainState(seedPhrase, biomeId, colors, 1, rings, segments);

    const indices: number[] = [];
    for (let s = 0; s < segments; s += 1) {
      const nextS = (s + 1) % segments;
      indices.push(0, 1 + nextS, 1 + s);
    }
    for (let r = 1; r < rings; r += 1) {
      const ringStart = 1 + (r - 1) * segments;
      const nextRingStart = 1 + r * segments;
      for (let s = 0; s < segments; s += 1) {
        const nextS = (s + 1) % segments;
        const a = ringStart + s;
        const b = ringStart + nextS;
        const c = nextRingStart + s;
        const d = nextRingStart + nextS;
        indices.push(a, b, d);
        indices.push(a, d, c);
      }
    }

    const initialRatio = isExpanded && !expansionCinematicActive ? 1 : 0;
    const initPos = new Float32Array(baseTop.positions.length);
    const initCol = new Float32Array(baseTop.colors.length);
    for (let i = 0; i < initPos.length; i += 1) {
      initPos[i] = baseTop.positions[i] + (expTop.positions[i] - baseTop.positions[i]) * initialRatio;
      initCol[i] = baseTop.colors[i] + (expTop.colors[i] - baseTop.colors[i]) * initialRatio;
    }

    const topGeo = new THREE.BufferGeometry();
    topGeo.setAttribute('position', new THREE.BufferAttribute(initPos, 3));
    topGeo.setAttribute('color', new THREE.BufferAttribute(initCol, 3));
    topGeo.setIndex(indices);
    topGeo.computeVertexNormals();

    const baseCliff = buildCliffPositions(seedPhrase, 0, cliffRings, segments);
    const expCliff = buildCliffPositions(seedPhrase, 1, cliffRings, segments);
    const initCliff = new Float32Array(baseCliff.length);
    for (let i = 0; i < initCliff.length; i += 1) {
      initCliff[i] = baseCliff[i] + (expCliff[i] - baseCliff[i]) * initialRatio;
    }

    const cliffColors: number[] = [];
    const cliffIndices: number[] = [];
    const tempColor = new THREE.Color();
    for (let cr = 0; cr < cliffRings; cr += 1) {
      const ct = cr / (cliffRings - 1);
      for (let s = 0; s < segments; s += 1) {
        tempColor.copy(colors.cliffUpper).lerp(colors.cliffLower, ct);
        cliffColors.push(tempColor.r, tempColor.g, tempColor.b);
      }
    }
    cliffColors.push(colors.cliffLower.r, colors.cliffLower.g, colors.cliffLower.b);

    for (let cr = 0; cr < cliffRings - 1; cr += 1) {
      const r0 = cr * segments;
      const r1 = (cr + 1) * segments;
      for (let s = 0; s < segments; s += 1) {
        const nextS = (s + 1) % segments;
        cliffIndices.push(r0 + s, r0 + nextS, r1 + nextS);
        cliffIndices.push(r0 + s, r1 + nextS, r1 + s);
      }
    }
    const bottomCapIdx = cliffRings * segments;
    const lastRing = (cliffRings - 1) * segments;
    for (let s = 0; s < segments; s += 1) {
      const nextS = (s + 1) % segments;
      cliffIndices.push(lastRing + s, lastRing + nextS, bottomCapIdx);
    }

    const cliffGeo = new THREE.BufferGeometry();
    cliffGeo.setAttribute('position', new THREE.BufferAttribute(initCliff, 3));
    cliffGeo.setAttribute('color', new THREE.Float32BufferAttribute(cliffColors, 3));
    cliffGeo.setIndex(cliffIndices);
    cliffGeo.computeVertexNormals();

    // Flowing stream / oasis ribbon sitting gently in the terrain channel
    const streamPoints: THREE.Vector3[] = [];
    const steps = 18;
    for (let i = 0; i <= steps; i += 1) {
      const z = THREE.MathUtils.lerp(-3.8, 5.2, i / steps);
      const x = getStreamCenterX(z, seedPhrase);
      const y = getIslandSurfaceHeight(x, z, seedPhrase, biomeId, 0) + 0.04;
      streamPoints.push(new THREE.Vector3(x, Math.max(0.06, y), z));
    }
    const streamCurve = new THREE.CatmullRomCurve3(streamPoints);
    const streamGeo = new THREE.TubeGeometry(streamCurve, 36, 0.24, 6, false);
    streamGeo.scale(1.6, 0.25, 1);

    const endPt = streamPoints[streamPoints.length - 1];

    return {
      topGeometry: topGeo,
      cliffGeometry: cliffGeo,
      streamGeometry: streamGeo,
      waterfallPos: [endPt.x, endPt.y - 0.55, endPt.z + 0.25] as [number, number, number],
      baseTopPos: baseTop.positions,
      expTopPos: expTop.positions,
      baseTopCol: baseTop.colors,
      expTopCol: expTop.colors,
      baseCliffPos: baseCliff,
      expCliffPos: expCliff,
    };
    // Intentionally omit expansionCinematicActive/isExpanded from geometry rebuild deps
    // so morphing updates vertices smoothly in-place without regenerating BufferGeometries.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedPhrase, biomeId]);

  useEffect(() => {
    if (expansionCinematicActive && !wasCinematicRef.current) {
      animProgressRef.current = 0;
      needsNormalRecomputeRef.current = true;
    } else if (!isExpanded) {
      animProgressRef.current = 0;
      needsNormalRecomputeRef.current = true;
    } else if (isExpanded && !expansionCinematicActive) {
      animProgressRef.current = 1;
      needsNormalRecomputeRef.current = true;
    }
    wasCinematicRef.current = expansionCinematicActive;
  }, [isExpanded, expansionCinematicActive]);

  useEffect(() => {
    return () => {
      topGeometry.dispose();
      cliffGeometry.dispose();
      streamGeometry.dispose();
    };
  }, [topGeometry, cliffGeometry, streamGeometry]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (waterfallRef.current && biomeId === 'verdant') {
      waterfallRef.current.scale.y = 1 + Math.sin(t * 7) * 0.05;
    }

    const target = isExpanded ? 1 : 0;
    const prev = animProgressRef.current;

    if (Math.abs(target - prev) > 0.0005 || needsNormalRecomputeRef.current) {
      let next = prev;
      if (expansionCinematicActive && target === 1) {
        // Gradual emergence over ~1.8s
        next = Math.min(1, prev + delta / 1.8);
      } else {
        next = target;
      }
      animProgressRef.current = next;

      // Cubic ease-out for organic coastal rise
      const eased = 1 - Math.pow(1 - next, 3);

      const topPosAttr = topGeometry.attributes.position as THREE.BufferAttribute;
      const topPosArr = topPosAttr.array as Float32Array;
      const topColAttr = topGeometry.attributes.color as THREE.BufferAttribute;
      const topColArr = topColAttr.array as Float32Array;

      for (let i = 0; i < topPosArr.length; i += 1) {
        topPosArr[i] = baseTopPos[i] + (expTopPos[i] - baseTopPos[i]) * eased;
        topColArr[i] = baseTopCol[i] + (expTopCol[i] - baseTopCol[i]) * eased;
      }
      topPosAttr.needsUpdate = true;
      topColAttr.needsUpdate = true;
      topGeometry.computeVertexNormals();

      const cliffPosAttr = cliffGeometry.attributes.position as THREE.BufferAttribute;
      const cliffPosArr = cliffPosAttr.array as Float32Array;
      for (let i = 0; i < cliffPosArr.length; i += 1) {
        cliffPosArr[i] = baseCliffPos[i] + (expCliffPos[i] - baseCliffPos[i]) * eased;
      }
      cliffPosAttr.needsUpdate = true;
      cliffGeometry.computeVertexNormals();

      if (Math.abs(target - next) <= 0.0005) {
        animProgressRef.current = target;
        topGeometry.computeBoundingSphere();
        cliffGeometry.computeBoundingSphere();
        needsNormalRecomputeRef.current = false;
      }
    }

    if (expansionGlowActive) {
      if (glowRingRef.current) {
        const s = 1 + Math.sin(t * 2.4) * 0.05;
        glowRingRef.current.scale.set(s, s, 1);
      }
      if (glowDiscRef.current) {
        const mat = glowDiscRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.14 + Math.sin(t * 2.2) * 0.06;
      }
    }
  });

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (!interactive) return;
    pointerDownPos.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: ThreeEvent<PointerEvent>) => {
    if (!interactive || !onSelectTile) return;
    if (pointerDownPos.current) {
      const dx = event.clientX - pointerDownPos.current.x;
      const dy = event.clientY - pointerDownPos.current.y;
      if (Math.hypot(dx, dy) > 6) return;
    }
    event.stopPropagation();
    const hitTile = getTileFromWorldPoint(event.point.x, event.point.z, tiles);
    if (hitTile) {
      onSelectTile(hitTile);
    }
  };

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    if (!interactive || !onHoverTile) return;
    const hitTile = getTileFromWorldPoint(event.point.x, event.point.z, tiles);
    onHoverTile(hitTile);
  };

  const selectedTile = tiles.find((t) => t.id === selectedTileId) ?? null;
  const hoveredTile =
    tiles.find((t) => t.id === hoveredTileId && t.id !== selectedTileId) ?? null;
  const expansionTiles = useMemo(
    () => (expansionGlowActive ? tiles.filter((t) => t.isExpansion) : []),
    [tiles, expansionGlowActive]
  );

  const expansionProgress = isExpanded ? 1 : 0;
  const easternGlowY = useMemo(
    () => getIslandSurfaceHeight(6.15, 0, seedPhrase, biomeId, 1) + 0.06,
    [seedPhrase, biomeId]
  );

  return (
    <group>
      {/* Continuous Organic Terrain Top */}
      <mesh
        geometry={topGeometry}
        receiveShadow
        castShadow
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerMove={handlePointerMove}
        onPointerOut={() => interactive && onHoverTile?.(null)}
      >
        <meshStandardMaterial
          vertexColors
          roughness={biomeId === 'frost' ? 0.72 : 0.88}
          metalness={0.02}
        />
      </mesh>

      {/* Cliff Underside Strata */}
      <mesh geometry={cliffGeometry} receiveShadow castShadow>
        <meshStandardMaterial vertexColors roughness={0.94} metalness={0.04} flatShading />
      </mesh>

      {/* Stream / Oasis / Glacial Creek */}
      {biomeId !== 'arid' ? (
        <mesh geometry={streamGeometry} receiveShadow>
          <meshStandardMaterial
            color={biomeId === 'frost' ? '#D6EAF5' : '#6FAAC4'}
            roughness={biomeId === 'frost' ? 0.25 : 0.14}
            metalness={0.08}
            transparent
            opacity={biomeId === 'frost' ? 0.86 : 0.9}
          />
        </mesh>
      ) : (
        <group position={[0.45, getIslandSurfaceHeight(0.45, 0.9, seedPhrase, biomeId) + 0.03, 0.9]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[0.92, 24]} />
            <meshStandardMaterial color="#5FA3B8" roughness={0.14} metalness={0.1} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.015, 0]}>
            <ringGeometry args={[0.88, 1.18, 24]} />
            <meshStandardMaterial color="#2E8B57" roughness={0.85} />
          </mesh>
        </group>
      )}

      {/* Verdant Waterfall Cascading off the Front Edge */}
      {biomeId === 'verdant' && (
        <group position={waterfallPos}>
          <mesh ref={waterfallRef}>
            <cylinderGeometry args={[0.28, 0.36, 1.3, 12]} />
            <meshStandardMaterial
              color="#A9C7D8"
              emissive="#52796F"
              emissiveIntensity={0.22}
              roughness={0.2}
              transparent
              opacity={0.82}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.52, 0]}>
            <ringGeometry args={[0.25, 0.62, 20]} />
            <meshStandardMaterial color="#F5F2E9" transparent opacity={0.68} roughness={0.5} />
          </mesh>
        </group>
      )}

      {/* Golden Discovery Glow Illuminating Newly Available Eastern Land */}
      {isExpanded && expansionGlowActive && (
        <group position={[6.15, easternGlowY, 0]}>
          <mesh ref={glowDiscRef} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[2.95, 36]} />
            <meshBasicMaterial
              color="#E1DE33"
              transparent
              opacity={0.18}
              depthWrite={false}
            />
          </mesh>
          <mesh ref={glowRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
            <ringGeometry args={[2.55, 2.95, 36]} />
            <meshBasicMaterial
              color="#F7B552"
              transparent
              opacity={0.42}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Subtle Golden Outlines on Newly Unlocked Eastern Plots During Discovery */}
      {expansionTiles.map((tile) => (
        <TileSelectionContour
          key={`exp-glow-${tile.id}`}
          tile={tile}
          seedPhrase={seedPhrase}
          biomeId={biomeId}
          expansionProgress={1}
          color="#F7B552"
          opacity={0.65}
        />
      ))}

      {/* Tasteful Ground-Hugging Tile Highlight for Interactive Regions */}
      {interactive && selectedTile && (
        <TileSelectionContour
          tile={selectedTile}
          seedPhrase={seedPhrase}
          biomeId={biomeId}
          expansionProgress={expansionProgress}
          color="#E1DE33"
          opacity={0.95}
        />
      )}
      {interactive && hoveredTile && (
        <TileSelectionContour
          tile={hoveredTile}
          seedPhrase={seedPhrase}
          biomeId={biomeId}
          expansionProgress={expansionProgress}
          color="#F5F2E9"
          opacity={0.55}
        />
      )}
    </group>
  );
}

function TileSelectionContour({
  tile,
  seedPhrase,
  biomeId,
  expansionProgress,
  color,
  opacity,
}: {
  tile: IslandTile;
  seedPhrase: string;
  biomeId: BiomeId;
  expansionProgress: number;
  color: string;
  opacity: number;
}) {
  const { x, z } = tileGridToWorldXZ(tile.col, tile.row);
  const half = TILE_WORLD_SIZE * 0.44;

  const lineGeometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const corners: [number, number][] = [
      [x - half, z - half],
      [x + half, z - half],
      [x + half, z + half],
      [x - half, z + half],
      [x - half, z - half],
    ];
    for (let i = 0; i < corners.length - 1; i += 1) {
      const [ax, az] = corners[i];
      const [bx, bz] = corners[i + 1];
      for (let s = 0; s < 6; s += 1) {
        const px = THREE.MathUtils.lerp(ax, bx, s / 6);
        const pz = THREE.MathUtils.lerp(az, bz, s / 6);
        const py =
          Math.max(0.06, getIslandSurfaceHeight(px, pz, seedPhrase, biomeId, expansionProgress)) +
          0.08;
        pts.push(new THREE.Vector3(px, py, pz));
      }
    }
    pts.push(pts[0].clone());
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [x, z, half, seedPhrase, biomeId, expansionProgress]);

  useEffect(() => {
    return () => lineGeometry.dispose();
  }, [lineGeometry]);

  return (
    <lineLoop geometry={lineGeometry}>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </lineLoop>
  );
}
