import { useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { TimeAtmosphereSpec } from '../environment/WorldTimeProvider';
import { FullMoon } from './FullMoon';

interface WorldLightingProps {
  atmosphere: TimeAtmosphereSpec;
  enableShadows: boolean;
}

export function WorldLighting({ atmosphere, enableShadows }: WorldLightingProps) {
  const { scene, gl } = useThree();
  const dirLightRef = useRef<THREE.DirectionalLight>(null);

  // Initialize studio RoomEnvironment once for PBR water and surface reflections
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    return () => {
      scene.environment = null;
      envTex.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  // Keep fog synced with current time-of-day & biome horizon
  useEffect(() => {
    scene.fog = new THREE.Fog(
      atmosphere.fogColor,
      atmosphere.fogNear,
      atmosphere.fogFar
    );
    return () => {
      scene.fog = null;
    };
  }, [scene, atmosphere.fogColor, atmosphere.fogNear, atmosphere.fogFar]);

  return (
    <>
      <ambientLight intensity={atmosphere.ambientIntensity} color={atmosphere.hemiSky} />
      <hemisphereLight
        args={[atmosphere.hemiSky, atmosphere.hemiGround, atmosphere.hemiIntensity]}
      />
      <directionalLight
        ref={dirLightRef}
        position={atmosphere.sunPosition}
        intensity={atmosphere.sunIntensity}
        color={atmosphere.sunColor}
        castShadow={enableShadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={42}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      {/* Gentle cool rim light from opposite side */}
      <directionalLight
        position={[-10, 6, -12]}
        intensity={atmosphere.isDarkTheme ? 0.38 : 0.28}
        color="#A9C7D8"
      />

      {/* Realistic Full Moon with Craters & Soft Lunar Halo */}
      <FullMoon targetOpacity={atmosphere.moonOpacity} />
    </>
  );
}
