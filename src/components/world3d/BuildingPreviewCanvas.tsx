import { OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useMemo, useState } from 'react';
import * as THREE from 'three';
import type { BiomeId } from '../../types';
import { getTimeAtmosphere, useWorldTime } from '../environment/WorldTimeProvider';
import { BuildingModelMesh } from './Buildings';
import { isSoftwareWebGL, isWebGLAvailable } from './islandMath';

interface BuildingPreviewCanvasProps {
  blueprintId: string;
  biomeId: BiomeId;
}

/**
 * Single shared 3D miniature spotlight stage for Actions & Building screen.
 * Uses the exact same BuildingModelMesh geometry & biome materials as the island.
 */
export function BuildingPreviewCanvas({
  blueprintId,
  biomeId,
}: BuildingPreviewCanvasProps) {
  const { worldTime } = useWorldTime();
  const atmosphere = useMemo(
    () => getTimeAtmosphere(worldTime, biomeId),
    [worldTime, biomeId]
  );
  const [webglOk] = useState(() => isWebGLAvailable());
  const isSoftGl = useMemo(() => isSoftwareWebGL(), []);

  const plinthColor =
    biomeId === 'arid' ? '#EAAB6F' : biomeId === 'frost' ? '#F5F2E9' : '#2E8B57';
  const skirtColor =
    biomeId === 'arid' ? '#704214' : biomeId === 'frost' ? '#52796F' : '#7F5933';

  if (!webglOk) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#E2DFD2]/60 rounded-[12px] text-xs text-[#5E574C]">
        3D Structure Preview
      </div>
    );
  }

  return (
    <div
      className="w-full h-full rounded-[12px] overflow-hidden border border-[rgba(112,66,20,0.16)]"
      style={{
        background: `linear-gradient(180deg, ${atmosphere.skyTop} 0%, ${atmosphere.skyBottom} 100%)`,
      }}
    >
      <Canvas
        shadows={!isSoftGl}
        dpr={isSoftGl ? 1 : [1, 2]}
        camera={{ position: [2.2, 1.85, 2.2], fov: 34 }}
        gl={{
          antialias: !isSoftGl,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
        }}
      >
        <ambientLight intensity={atmosphere.ambientIntensity + 0.2} />
        <hemisphereLight
          args={[atmosphere.hemiSky, atmosphere.hemiGround, atmosphere.hemiIntensity]}
        />
        <directionalLight
          position={[4, 6, 4]}
          intensity={atmosphere.sunIntensity}
          color={atmosphere.sunColor}
          castShadow={!isSoftGl}
        />

        <group position={[0, -0.35, 0]}>
          {/* Miniature Biome Terrain Plinth */}
          <mesh position={[0, -0.08, 0]} receiveShadow>
            <cylinderGeometry args={[1.05, 0.98, 0.16, 24]} />
            <meshStandardMaterial color={plinthColor} roughness={0.86} />
          </mesh>
          <mesh position={[0, -0.26, 0]}>
            <cylinderGeometry args={[0.96, 0.65, 0.22, 24]} />
            <meshStandardMaterial color={skirtColor} roughness={0.94} />
          </mesh>

          <BuildingModelMesh
            blueprintId={blueprintId}
            biomeId={biomeId}
            windowGlow={atmosphere.windowGlow}
            scale={1.18}
          />
        </group>

        <OrbitControls
          enablePan={false}
          enableZoom={false}
          autoRotate={!isSoftGl}
          autoRotateSpeed={1.2}
          minPolarAngle={0.5}
          maxPolarAngle={Math.PI / 2.2}
        />
      </Canvas>
    </div>
  );
}
