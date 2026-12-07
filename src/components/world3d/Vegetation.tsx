import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getIslandSurfaceHeight, tileGridToWorldXZ, TILE_WORLD_SIZE } from '../../engine';
import type { BiomeId, IslandTile } from '../../types';
import { createSeededRng } from '../../utilities';
import { getCoastRadiusAtAngle, getStreamProximity } from './islandMath';

interface VegetationProps {
  seedPhrase: string;
  biomeId: BiomeId;
  tiles: IslandTile[];
  isExpanded?: boolean;
  expansionCinematicActive?: boolean;
}

interface PropPlacement {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotY: number;
  tintMix: number;
  kind: 'primaryTree' | 'secondaryPlant' | 'rock' | 'accent';
  isExpansion: boolean;
}

const _dummyPos = new THREE.Vector3();
const _dummyQuat = new THREE.Quaternion();
const _dummyEuler = new THREE.Euler();
const _dummyScale = new THREE.Vector3();
const _dummyMat = new THREE.Matrix4();

function setInstanceTransform(
  mesh: THREE.InstancedMesh | null,
  idx: number,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  sx: number,
  sy: number,
  sz: number
) {
  if (!mesh) return;
  _dummyPos.set(x, y, z);
  _dummyEuler.set(rx, ry, 0);
  _dummyQuat.setFromEuler(_dummyEuler);
  _dummyScale.set(sx, sy, sz);
  _dummyMat.compose(_dummyPos, _dummyQuat, _dummyScale);
  mesh.setMatrixAt(idx, _dummyMat);
}

export function Vegetation({
  seedPhrase,
  biomeId,
  tiles,
  isExpanded = false,
  expansionCinematicActive = false,
}: VegetationProps) {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const canopyLowerRef = useRef<THREE.InstancedMesh>(null);
  const canopyUpperRef = useRef<THREE.InstancedMesh>(null);
  const secondaryRef = useRef<THREE.InstancedMesh>(null);
  const rockRef = useRef<THREE.InstancedMesh>(null);
  const accentRef = useRef<THREE.InstancedMesh>(null);
  const swayGroupRef = useRef<THREE.Group>(null);

  const vegAnimRef = useRef<number>(isExpanded && !expansionCinematicActive ? 1 : 0);
  const wasCinematicRef = useRef<boolean>(expansionCinematicActive);
  const expansionProgress = isExpanded ? 1 : 0;

  const placements = useMemo(() => {
    const rng = createSeededRng(`${seedPhrase}-${biomeId}-veg`);
    const primaryTrees: PropPlacement[] = [];
    const secondaryPlants: PropPlacement[] = [];
    const rocks: PropPlacement[] = [];
    const accents: PropPlacement[] = [];

    const builtCenters = tiles
      .filter((t) => t.buildingId !== null)
      .map((t) => tileGridToWorldXZ(t.col, t.row));

    const isNearBuilding = (x: number, z: number) =>
      builtCenters.some((c) => Math.hypot(x - c.x, z - c.z) < TILE_WORLD_SIZE * 0.56);

    for (const tile of tiles) {
      if (tile.buildingId !== null) continue;
      const center = tileGridToWorldXZ(tile.col, tile.row);
      const isTileExpanded = Boolean(tile.isExpansion);

      const density =
        tile.terrain === 'forest'
          ? biomeId === 'arid'
            ? 3
            : 5
          : tile.terrain === 'meadow'
            ? isTileExpanded
              ? 3
              : 2
            : tile.terrain === 'ridge'
              ? 2
              : isTileExpanded
                ? 2
                : 1;

      for (let i = 0; i < density; i += 1) {
        const px = center.x + (rng() - 0.5) * TILE_WORLD_SIZE * 0.85;
        const pz = center.z + (rng() - 0.5) * TILE_WORLD_SIZE * 0.85;
        const angle = Math.atan2(pz, px);
        const coastR = getCoastRadiusAtAngle(angle, seedPhrase, expansionProgress);
        if (Math.hypot(px, pz) > coastR * 0.9) continue;
        if (getStreamProximity(px, pz, seedPhrase) < 0.55) continue;
        if (isNearBuilding(px, pz)) continue;

        const py = getIslandSurfaceHeight(px, pz, seedPhrase, biomeId, expansionProgress);
        if (py < 0.2) continue;

        const scale = 0.78 + rng() * 0.48;
        const rotY = rng() * Math.PI * 2;
        const tintMix = rng();

        if (tile.terrain === 'ridge') {
          if (i === 0) {
            rocks.push({
              x: px,
              y: py,
              z: pz,
              scale: scale * 1.1,
              rotY,
              tintMix,
              kind: 'rock',
              isExpansion: isTileExpanded,
            });
          } else {
            primaryTrees.push({
              x: px,
              y: py,
              z: pz,
              scale: scale * 0.82,
              rotY,
              tintMix,
              kind: 'primaryTree',
              isExpansion: isTileExpanded,
            });
          }
        } else if (tile.terrain === 'shore') {
          rocks.push({
            x: px,
            y: py,
            z: pz,
            scale: scale * 0.78,
            rotY,
            tintMix,
            kind: 'rock',
            isExpansion: isTileExpanded,
          });
        } else if (tile.terrain === 'forest') {
          if (i % 3 === 2) {
            secondaryPlants.push({
              x: px,
              y: py,
              z: pz,
              scale,
              rotY,
              tintMix,
              kind: 'secondaryPlant',
              isExpansion: isTileExpanded,
            });
          } else {
            primaryTrees.push({
              x: px,
              y: py,
              z: pz,
              scale,
              rotY,
              tintMix,
              kind: 'primaryTree',
              isExpansion: isTileExpanded,
            });
          }
        } else {
          if (i === 0 && rng() > 0.3) {
            secondaryPlants.push({
              x: px,
              y: py,
              z: pz,
              scale: scale * 0.9,
              rotY,
              tintMix,
              kind: 'secondaryPlant',
              isExpansion: isTileExpanded,
            });
          } else {
            accents.push({
              x: px,
              y: py,
              z: pz,
              scale: 0.7 + rng() * 0.5,
              rotY,
              tintMix,
              kind: 'accent',
              isExpansion: isTileExpanded,
            });
          }
        }
      }
    }

    // Extra shoreline rocks & coastal details (including new eastern headland when expanded)
    const shoreSteps = isExpanded ? 18 : 14;
    for (let s = 0; s < shoreSteps; s += 1) {
      const angle = (s / shoreSteps) * Math.PI * 2 + rng() * 0.25;
      const baseR = getCoastRadiusAtAngle(angle, seedPhrase, 0);
      const currR = getCoastRadiusAtAngle(angle, seedPhrase, expansionProgress);
      const isEastNew = isExpanded && currR > baseR + 0.45;
      const r = currR * (0.83 + rng() * 0.08);
      const px = Math.cos(angle) * r;
      const pz = Math.sin(angle) * r;
      if (isNearBuilding(px, pz)) continue;
      const py = getIslandSurfaceHeight(px, pz, seedPhrase, biomeId, expansionProgress);
      if (py > 0.14) {
        rocks.push({
          x: px,
          y: py,
          z: pz,
          scale: 0.65 + rng() * 0.6,
          rotY: rng() * Math.PI * 2,
          tintMix: rng(),
          kind: 'rock',
          isExpansion: isEastNew,
        });
      }
    }

    return { primaryTrees, secondaryPlants, rocks, accents };
  }, [seedPhrase, biomeId, tiles, isExpanded, expansionProgress]);

  const geometries = useMemo(() => {
    const trunk = new THREE.CylinderGeometry(0.06, 0.1, 0.45, 7);
    trunk.translate(0, 0.22, 0);

    const lowerCanopy =
      biomeId === 'arid'
        ? new THREE.CylinderGeometry(0.11, 0.13, 0.78, 8)
        : new THREE.ConeGeometry(0.36, 0.62, 8);
    lowerCanopy.translate(0, biomeId === 'arid' ? 0.39 : 0.62, 0);

    const upperCanopy =
      biomeId === 'arid'
        ? new THREE.SphereGeometry(0.14, 8, 6)
        : new THREE.ConeGeometry(0.26, 0.52, 8);
    upperCanopy.translate(0, biomeId === 'arid' ? 0.82 : 0.96, 0);

    const secondary =
      biomeId === 'arid'
        ? new THREE.DodecahedronGeometry(0.22, 0)
        : new THREE.IcosahedronGeometry(0.26, 1);
    secondary.translate(0, 0.24, 0);

    const rock = new THREE.DodecahedronGeometry(0.28, 0);
    rock.scale(1.2, 0.75, 1.0);
    rock.translate(0, 0.11, 0);

    const accent =
      biomeId === 'frost'
        ? new THREE.OctahedronGeometry(0.18, 0)
        : new THREE.SphereGeometry(0.13, 7, 5);
    accent.translate(0, 0.12, 0);

    return { trunk, lowerCanopy, upperCanopy, secondary, rock, accent };
  }, [biomeId]);

  useEffect(() => {
    return () => {
      geometries.trunk.dispose();
      geometries.lowerCanopy.dispose();
      geometries.upperCanopy.dispose();
      geometries.secondary.dispose();
      geometries.rock.dispose();
      geometries.accent.dispose();
    };
  }, [geometries]);

  useEffect(() => {
    if (expansionCinematicActive && !wasCinematicRef.current) {
      vegAnimRef.current = 0;
    } else if (!expansionCinematicActive && isExpanded) {
      vegAnimRef.current = 1;
    }
    wasCinematicRef.current = expansionCinematicActive;
  }, [expansionCinematicActive, isExpanded]);

  useEffect(() => {
    const color = new THREE.Color();

    const applyTreePalette = (mix: number, isUpper: boolean) => {
      if (biomeId === 'frost') {
        if (isUpper) {
          return color.set('#F5F2E9').lerp(new THREE.Color('#C8D5B9'), mix * 0.35);
        }
        return color.set('#01411C').lerp(new THREE.Color('#52796F'), mix * 0.65);
      }
      if (biomeId === 'arid') {
        return color.set('#8F9779').lerp(new THREE.Color('#2E8B57'), mix * 0.45);
      }
      if (isUpper) {
        return color.set('#2E8B57').lerp(new THREE.Color('#8F9779'), mix * 0.55);
      }
      return color.set('#01411C').lerp(new THREE.Color('#2E8B57'), mix * 0.6);
    };

    const { primaryTrees, secondaryPlants, rocks, accents } = placements;
    const initGrowth = expansionCinematicActive ? 0.001 : 1;

    primaryTrees.forEach((p, idx) => {
      const s = p.isExpansion ? p.scale * initGrowth : p.scale;
      if (trunkRef.current && biomeId !== 'arid') {
        setInstanceTransform(trunkRef.current, idx, p.x, p.y - 0.04, p.z, 0, p.rotY, s, s, s);
      }
      if (canopyLowerRef.current) {
        setInstanceTransform(canopyLowerRef.current, idx, p.x, p.y - 0.04, p.z, 0, p.rotY, s, s, s);
        canopyLowerRef.current.setColorAt(idx, applyTreePalette(p.tintMix, false));
      }
      if (canopyUpperRef.current) {
        setInstanceTransform(canopyUpperRef.current, idx, p.x, p.y - 0.04, p.z, 0, p.rotY, s, s, s);
        canopyUpperRef.current.setColorAt(idx, applyTreePalette(p.tintMix, true));
      }
    });

    secondaryPlants.forEach((p, idx) => {
      const s = p.isExpansion ? p.scale * initGrowth : p.scale;
      if (secondaryRef.current) {
        setInstanceTransform(
          secondaryRef.current,
          idx,
          p.x,
          p.y - 0.03,
          p.z,
          0,
          p.rotY,
          s * 1.05,
          s * 0.88,
          s
        );
        const col =
          biomeId === 'arid'
            ? color.set('#7F5933').lerp(new THREE.Color('#8F9779'), p.tintMix)
            : biomeId === 'frost'
              ? color.set('#C8D5B9').lerp(new THREE.Color('#F5F2E9'), p.tintMix * 0.6)
              : color.set('#8F9779').lerp(new THREE.Color('#2E8B57'), p.tintMix);
        secondaryRef.current.setColorAt(idx, col);
      }
    });

    rocks.forEach((p, idx) => {
      const s = p.isExpansion ? p.scale * initGrowth : p.scale;
      if (rockRef.current) {
        setInstanceTransform(
          rockRef.current,
          idx,
          p.x,
          p.y - 0.05,
          p.z,
          p.tintMix * 0.2,
          p.rotY,
          s,
          s,
          s
        );
        const col =
          biomeId === 'arid'
            ? color.set('#D9795B').lerp(new THREE.Color('#704214'), p.tintMix * 0.55)
            : biomeId === 'frost'
              ? color.set('#E2DFD2').lerp(new THREE.Color('#A9C7D8'), p.tintMix * 0.45)
              : color.set('#8F9779').lerp(new THREE.Color('#52796F'), p.tintMix * 0.5);
        rockRef.current.setColorAt(idx, col);
      }
    });

    accents.forEach((p, idx) => {
      const s = p.isExpansion ? p.scale * initGrowth : p.scale;
      if (accentRef.current) {
        setInstanceTransform(accentRef.current, idx, p.x, p.y - 0.02, p.z, 0, p.rotY, s, s, s);
        const col =
          biomeId === 'frost'
            ? color.set('#A9C7D8').lerp(new THREE.Color('#F5F2E9'), p.tintMix * 0.5)
            : biomeId === 'arid'
              ? color.set('#EAAB6F').lerp(new THREE.Color('#D9795B'), p.tintMix)
              : color.set('#E1DE33').lerp(new THREE.Color('#F7D9BC'), p.tintMix);
        accentRef.current.setColorAt(idx, col);
      }
    });

    [trunkRef, canopyLowerRef, canopyUpperRef, secondaryRef, rockRef, accentRef].forEach(
      (ref) => {
        if (ref.current) {
          ref.current.instanceMatrix.needsUpdate = true;
          if (ref.current.instanceColor) {
            ref.current.instanceColor.needsUpdate = true;
          }
          ref.current.computeBoundingSphere();
        }
      }
    );
  }, [placements, biomeId, expansionCinematicActive]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (swayGroupRef.current) {
      swayGroupRef.current.rotation.z = Math.sin(t * 0.9) * 0.012;
      swayGroupRef.current.rotation.x = Math.cos(t * 0.7) * 0.008;
    }

    // Animate vegetation & coastal rock emergence on newly expanded eastern land
    if (expansionCinematicActive && vegAnimRef.current < 1) {
      vegAnimRef.current = Math.min(1, vegAnimRef.current + delta / 2.3);
      // Emerge gently between progress 0.35 and 1.0 (after shoreline rises)
      const raw = Math.max(0, Math.min(1, (vegAnimRef.current - 0.35) / 0.65));
      const growth = raw <= 0 ? 0.001 : 1 - Math.pow(1 - raw, 3);

      const { primaryTrees, secondaryPlants, rocks, accents } = placements;
      let updatedTrees = false;
      let updatedShrubs = false;
      let updatedRocks = false;
      let updatedAccents = false;

      primaryTrees.forEach((p, idx) => {
        if (!p.isExpansion) return;
        updatedTrees = true;
        const s = p.scale * growth;
        if (trunkRef.current && biomeId !== 'arid') {
          setInstanceTransform(trunkRef.current, idx, p.x, p.y - 0.04, p.z, 0, p.rotY, s, s, s);
        }
        setInstanceTransform(canopyLowerRef.current, idx, p.x, p.y - 0.04, p.z, 0, p.rotY, s, s, s);
        setInstanceTransform(canopyUpperRef.current, idx, p.x, p.y - 0.04, p.z, 0, p.rotY, s, s, s);
      });

      secondaryPlants.forEach((p, idx) => {
        if (!p.isExpansion) return;
        updatedShrubs = true;
        const s = p.scale * growth;
        setInstanceTransform(
          secondaryRef.current,
          idx,
          p.x,
          p.y - 0.03,
          p.z,
          0,
          p.rotY,
          s * 1.05,
          s * 0.88,
          s
        );
      });

      rocks.forEach((p, idx) => {
        if (!p.isExpansion) return;
        updatedRocks = true;
        const s = p.scale * growth;
        setInstanceTransform(
          rockRef.current,
          idx,
          p.x,
          p.y - 0.05,
          p.z,
          p.tintMix * 0.2,
          p.rotY,
          s,
          s,
          s
        );
      });

      accents.forEach((p, idx) => {
        if (!p.isExpansion) return;
        updatedAccents = true;
        const s = p.scale * growth;
        setInstanceTransform(accentRef.current, idx, p.x, p.y - 0.02, p.z, 0, p.rotY, s, s, s);
      });

      if (updatedTrees) {
        if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
        if (canopyLowerRef.current) canopyLowerRef.current.instanceMatrix.needsUpdate = true;
        if (canopyUpperRef.current) canopyUpperRef.current.instanceMatrix.needsUpdate = true;
      }
      if (updatedShrubs && secondaryRef.current) {
        secondaryRef.current.instanceMatrix.needsUpdate = true;
      }
      if (updatedRocks && rockRef.current) {
        rockRef.current.instanceMatrix.needsUpdate = true;
      }
      if (updatedAccents && accentRef.current) {
        accentRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  const treeCount = placements.primaryTrees.length;
  const shrubCount = placements.secondaryPlants.length;
  const rockCount = placements.rocks.length;
  const accentCount = placements.accents.length;

  return (
    <group>
      <group ref={swayGroupRef}>
        {treeCount > 0 && biomeId !== 'arid' && (
          <instancedMesh
            ref={trunkRef}
            args={[geometries.trunk, undefined, treeCount]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#704214" roughness={0.92} />
          </instancedMesh>
        )}
        {treeCount > 0 && (
          <instancedMesh
            ref={canopyLowerRef}
            args={[geometries.lowerCanopy, undefined, treeCount]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial roughness={0.84} />
          </instancedMesh>
        )}
        {treeCount > 0 && (
          <instancedMesh
            ref={canopyUpperRef}
            args={[geometries.upperCanopy, undefined, treeCount]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial roughness={biomeId === 'frost' ? 0.65 : 0.82} />
          </instancedMesh>
        )}
        {shrubCount > 0 && (
          <instancedMesh
            ref={secondaryRef}
            args={[geometries.secondary, undefined, shrubCount]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial roughness={0.86} />
          </instancedMesh>
        )}
      </group>

      {rockCount > 0 && (
        <instancedMesh
          ref={rockRef}
          args={[geometries.rock, undefined, rockCount]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial roughness={0.92} flatShading />
        </instancedMesh>
      )}

      {accentCount > 0 && (
        <instancedMesh
          ref={accentRef}
          args={[geometries.accent, undefined, accentCount]}
          receiveShadow
        >
          <meshStandardMaterial
            roughness={biomeId === 'frost' ? 0.25 : 0.78}
            metalness={biomeId === 'frost' ? 0.15 : 0}
          />
        </instancedMesh>
      )}
    </group>
  );
}
