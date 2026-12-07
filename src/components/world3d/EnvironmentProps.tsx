import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  ENVIRONMENT_ANCHORS,
  getHighlightWorldPosition,
  getIslandSurfaceHeight,
  tileGridToWorldXZ,
} from '../../engine';
import type {
  ActionFeedbackNotice,
  BiomeId,
  IslandEnvironmentState,
  IslandTile,
} from '../../types';

interface EnvironmentProps {
  seedPhrase: string;
  biomeId: BiomeId;
  tiles: IslandTile[];
  environmentEffects: IslandEnvironmentState;
  windowGlow: number;
  mapHighlight?: ActionFeedbackNotice | null;
  isExpanded?: boolean;
}

export function EnvironmentProps({
  seedPhrase,
  biomeId,
  tiles,
  environmentEffects,
  windowGlow,
  mapHighlight,
  isExpanded = false,
}: EnvironmentProps) {
  const skiffRef = useRef<THREE.Group>(null);
  const highlightRingRef = useRef<THREE.Mesh>(null);
  const expansionProgress = isExpanded ? 1 : 0;

  const heights = useMemo(() => {
    const f = ENVIRONMENT_ANCHORS.forest;
    const h = ENVIRONMENT_ANCHORS.headland;
    const c = ENVIRONMENT_ANCHORS.commons;

    return {
      forestY: getIslandSurfaceHeight(f.x, f.z, seedPhrase, biomeId, expansionProgress),
      headlandY: getIslandSurfaceHeight(h.x, h.z, seedPhrase, biomeId, expansionProgress),
      commonsY: getIslandSurfaceHeight(c.x, c.z, seedPhrase, biomeId, expansionProgress),
    };
  }, [seedPhrase, biomeId, expansionProgress]);

  const pathStones = useMemo(() => {
    const built = tiles.filter((t) => t.buildingId !== null);
    if (built.length < 2) return [];
    const origin = tileGridToWorldXZ(2, 2);
    const stones: Array<{ x: number; y: number; z: number; rot: number }> = [];

    built.slice(1, 5).forEach((tile) => {
      const dest = tileGridToWorldXZ(tile.col, tile.row);
      for (let s = 1; s <= 3; s += 1) {
        const frac = s / 4;
        const px = THREE.MathUtils.lerp(origin.x, dest.x, frac);
        const pz = THREE.MathUtils.lerp(origin.z, dest.z, frac);
        const py = getIslandSurfaceHeight(px, pz, seedPhrase, biomeId, expansionProgress);
        stones.push({ x: px, y: py + 0.015, z: pz, rot: (s * 0.7 + tile.col) % Math.PI });
      }
    });
    return stones;
  }, [tiles, seedPhrase, biomeId, expansionProgress]);

  const highlightCoords = useMemo(() => {
    if (!mapHighlight) return null;
    return getHighlightWorldPosition(
      mapHighlight.highlightZone,
      tiles,
      seedPhrase,
      biomeId,
      mapHighlight.tileId
    );
  }, [mapHighlight, tiles, seedPhrase, biomeId]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (skiffRef.current) {
      skiffRef.current.position.y = 0.06 + Math.sin(t * 1.4) * 0.03;
      skiffRef.current.rotation.z = Math.sin(t * 1.1) * 0.04;
    }
    if (highlightRingRef.current) {
      const s = 1 + Math.sin(t * 3.2) * 0.1;
      highlightRingRef.current.scale.set(s, s, 1);
    }
  });

  const stoneTint =
    biomeId === 'arid' ? '#D9795B' : biomeId === 'frost' ? '#E2DFD2' : '#8F9779';

  return (
    <group>
      {/* 1. Forest-Edge Foraging Baskets & Cedar Bundles */}
      {environmentEffects.forageCount > 0 && (
        <group
          position={[
            ENVIRONMENT_ANCHORS.forest.x,
            heights.forestY,
            ENVIRONMENT_ANCHORS.forest.z,
          ]}
        >
          {/* Woven Basket */}
          <mesh position={[0, 0.11, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.16, 0.12, 0.22, 10]} />
            <meshStandardMaterial color="#EAAB6F" roughness={0.88} />
          </mesh>
          {/* Wild Berries Inside */}
          <mesh position={[0, 0.22, 0]}>
            <sphereGeometry args={[0.11, 8, 6]} />
            <meshStandardMaterial color="#D9795B" roughness={0.75} />
          </mesh>
          {/* Cedar Log Stack */}
          <mesh position={[0.26, 0.08, 0.14]} rotation={[0, 0.4, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 0.36, 7]} />
            <meshStandardMaterial color="#704214" roughness={0.92} />
          </mesh>
          {environmentEffects.forageCount >= 2 && (
            <mesh position={[-0.24, 0.1, 0.18]} castShadow>
              <cylinderGeometry args={[0.13, 0.1, 0.18, 10]} />
              <meshStandardMaterial color="#7F5933" roughness={0.88} />
            </mesh>
          )}
        </group>
      )}

      {/* 2. Outer Headland Shorestone Boulder Storage */}
      {environmentEffects.quarryCount > 0 && (
        <group
          position={[
            ENVIRONMENT_ANCHORS.headland.x,
            heights.headlandY,
            ENVIRONMENT_ANCHORS.headland.z,
          ]}
        >
          <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial color={stoneTint} roughness={0.92} flatShading />
          </mesh>
          <mesh position={[0.24, 0.1, 0.14]} castShadow receiveShadow>
            <dodecahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color="#7F5933" roughness={0.92} flatShading />
          </mesh>
          <mesh position={[-0.18, 0.08, 0.18]} castShadow receiveShadow>
            <boxGeometry args={[0.28, 0.12, 0.2]} />
            <meshStandardMaterial color={stoneTint} roughness={0.88} />
          </mesh>
        </group>
      )}

      {/* 3. Village Commons Hearth Seating & Tea Table */}
      {environmentEffects.commonsCount > 0 && (
        <group
          position={[
            ENVIRONMENT_ANCHORS.commons.x,
            heights.commonsY,
            ENVIRONMENT_ANCHORS.commons.z,
          ]}
        >
          {/* Low Tea Table */}
          <mesh position={[0, 0.11, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.22, 0.2, 0.06, 10]} />
            <meshStandardMaterial color="#7F5933" roughness={0.85} />
          </mesh>
          {/* Ceramic Kettle */}
          <mesh position={[0, 0.18, 0]} castShadow>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color="#D9795B" roughness={0.5} />
          </mesh>
          {/* Wooden Log Benches */}
          <mesh position={[-0.32, 0.06, 0]} rotation={[0, 0.2, 0]} castShadow>
            <boxGeometry args={[0.12, 0.1, 0.34]} />
            <meshStandardMaterial color="#704214" roughness={0.9} />
          </mesh>
          <mesh position={[0.32, 0.06, 0.04]} rotation={[0, -0.25, 0]} castShadow>
            <boxGeometry args={[0.12, 0.1, 0.34]} />
            <meshStandardMaterial color="#704214" roughness={0.9} />
          </mesh>
          {/* Post Lantern */}
          <mesh position={[0.18, 0.22, -0.24]} castShadow>
            <cylinderGeometry args={[0.025, 0.03, 0.42, 6]} />
            <meshStandardMaterial color="#704214" roughness={0.9} />
          </mesh>
          <mesh position={[0.18, 0.44, -0.24]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial
              color="#FFE599"
              emissive="#F7B552"
              emissiveIntensity={Math.max(0.45, windowGlow)}
            />
          </mesh>
          {environmentEffects.commonsCount >= 2 && (
            <group position={[-0.24, 0.24, -0.2]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.022, 0.026, 0.46, 6]} />
                <meshStandardMaterial color="#704214" roughness={0.9} />
              </mesh>
              <mesh position={[0.08, 0.14, 0]} castShadow>
                <boxGeometry args={[0.16, 0.12, 0.02]} />
                <meshStandardMaterial color="#2E8B57" roughness={0.82} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* 4. Moored Lantern Skiff After Neighbor Strait Voyage */}
      {environmentEffects.voyageCount > 0 && (
        <group
          ref={skiffRef}
          position={[ENVIRONMENT_ANCHORS.cove.x, 0.06, ENVIRONMENT_ANCHORS.cove.z]}
          rotation={[0, 0.45, 0]}
        >
          {/* Wooden Hull */}
          <mesh position={[0, 0.05, 0]} castShadow>
            <boxGeometry args={[0.34, 0.12, 0.72]} />
            <meshStandardMaterial color="#7F5933" roughness={0.84} />
          </mesh>
          {/* Mast */}
          <mesh position={[0, 0.34, -0.05]} castShadow>
            <cylinderGeometry args={[0.02, 0.025, 0.56, 6]} />
            <meshStandardMaterial color="#704214" roughness={0.9} />
          </mesh>
          {/* Cream Sail */}
          <mesh position={[0.08, 0.38, -0.02]} rotation={[0, 0.3, 0]} castShadow>
            <boxGeometry args={[0.02, 0.38, 0.28]} />
            <meshStandardMaterial color="#F5F2E9" roughness={0.78} />
          </mesh>
          {/* Bow Lantern */}
          <mesh position={[0, 0.18, 0.32]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial
              color="#E1DE33"
              emissive="#F7B552"
              emissiveIntensity={Math.max(0.7, windowGlow)}
            />
          </mesh>
        </group>
      )}

      {/* 5. Settlement Growth Stepping-Stone Paths */}
      {pathStones.map((stone, idx) => (
        <mesh
          key={idx}
          position={[stone.x, stone.y, stone.z]}
          rotation={[0, stone.rot, 0]}
          receiveShadow
        >
          <cylinderGeometry args={[0.14, 0.16, 0.04, 7]} />
          <meshStandardMaterial color="#E2DFD2" roughness={0.92} />
        </mesh>
      ))}

      {/* 6. Temporary View Your Map Action Highlight */}
      {highlightCoords && (
        <group position={[highlightCoords.x, highlightCoords.y + 0.08, highlightCoords.z]}>
          <mesh ref={highlightRingRef} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.56, 0.78, 32]} />
            <meshBasicMaterial color="#E1DE33" transparent opacity={0.92} />
          </mesh>
          <mesh position={[0, 0.65, 0]}>
            <cylinderGeometry args={[0.04, 0.18, 1.25, 16, 1, true]} />
            <meshBasicMaterial color="#E1DE33" transparent opacity={0.28} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
}
