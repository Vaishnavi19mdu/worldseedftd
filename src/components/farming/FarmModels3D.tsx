import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import type { BiomeId } from '../../types';

interface FarmModelProps {
  biomeId: BiomeId;
  scale?: number;
}

export function SmallFarmModel({ biomeId, scale = 1 }: FarmModelProps) {
  const cropsGroupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (cropsGroupRef.current) {
      const t = clock.getElapsedTime();
      cropsGroupRef.current.rotation.z = Math.sin(t * 1.9) * 0.035;
    }
  });

  const soilColor = biomeId === 'arid' ? '#8B5E3C' : '#5B3E24';
  const cropPrimary = biomeId === 'frost' ? '#7FA88A' : '#2E8B57';
  const cropSecondary = biomeId === 'frost' ? '#C8D5B9' : '#8F9779';
  const berryColor = biomeId === 'arid' ? '#EAAB6F' : '#D9795B';

  return (
    <group scale={scale}>
      {/* Tilled Earth Bed */}
      <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
        <boxGeometry args={[1.18, 0.12, 1.06]} />
        <meshStandardMaterial color={soilColor} roughness={0.95} />
      </mesh>

      {/* Wooden Fence Posts & Rails */}
      {[
        [-0.56, -0.5],
        [0, -0.5],
        [0.56, -0.5],
        [-0.56, 0.5],
        [0.56, 0.5],
        [-0.56, 0],
        [0.56, 0],
      ].map(([px, pz], idx) => (
        <mesh key={idx} position={[px, 0.18, pz]} castShadow>
          <cylinderGeometry args={[0.025, 0.03, 0.22, 6]} />
          <meshStandardMaterial color="#704214" roughness={0.92} />
        </mesh>
      ))}
      <mesh position={[0, 0.22, -0.5]} castShadow>
        <boxGeometry args={[1.14, 0.03, 0.03]} />
        <meshStandardMaterial color="#7F5933" roughness={0.9} />
      </mesh>
      <mesh position={[-0.56, 0.22, 0]} castShadow>
        <boxGeometry args={[0.03, 0.03, 1.02]} />
        <meshStandardMaterial color="#7F5933" roughness={0.9} />
      </mesh>
      <mesh position={[0.56, 0.22, 0]} castShadow>
        <boxGeometry args={[0.03, 0.03, 1.02]} />
        <meshStandardMaterial color="#7F5933" roughness={0.9} />
      </mesh>

      {/* Tilled Soil Furrows */}
      {[-0.28, -0.06, 0.16].map((zPos, rowIdx) => (
        <mesh key={rowIdx} position={[-0.08, 0.13, zPos]} receiveShadow>
          <boxGeometry args={[0.82, 0.05, 0.13]} />
          <meshStandardMaterial color="#4A321C" roughness={0.96} />
        </mesh>
      ))}

      {/* Swaying Crops & Vegetables */}
      <group ref={cropsGroupRef}>
        {[-0.28, -0.06, 0.16].map((zPos, rowIdx) =>
          [-0.36, -0.18, 0, 0.18].map((xPos, colIdx) => (
            <group key={`${rowIdx}-${colIdx}`} position={[xPos, 0.16, zPos]}>
              <mesh position={[0, 0.07, 0]} castShadow>
                <coneGeometry args={[0.055, 0.16, 6]} />
                <meshStandardMaterial
                  color={(rowIdx + colIdx) % 2 === 0 ? cropPrimary : cropSecondary}
                  roughness={0.82}
                />
              </mesh>
              {rowIdx === 2 && colIdx % 2 === 0 && (
                <mesh position={[0.03, 0.09, 0.02]}>
                  <sphereGeometry args={[0.03, 6, 6]} />
                  <meshStandardMaterial color={berryColor} roughness={0.65} />
                </mesh>
              )}
            </group>
          ))
        )}
      </group>

      {/* Small Wooden Tool Crate & Harvest Basket */}
      <mesh position={[0.38, 0.19, 0.3]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.16, 0.2]} />
        <meshStandardMaterial color="#7F5933" roughness={0.88} />
      </mesh>
      <mesh position={[0.36, 0.29, 0.28]} castShadow>
        <cylinderGeometry args={[0.08, 0.06, 0.09, 8]} />
        <meshStandardMaterial color="#EAAB6F" roughness={0.85} />
      </mesh>
      {/* Leaning Garden Rake Handle */}
      <mesh position={[0.47, 0.24, 0.18]} rotation={[0.25, 0, -0.25]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.34, 5]} />
        <meshStandardMaterial color="#704214" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function TerracedFarmModel({ biomeId, scale = 1 }: FarmModelProps) {
  const waterGlowRef = useRef<THREE.MeshStandardMaterial>(null);
  const terracedCropsRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (waterGlowRef.current) {
      waterGlowRef.current.emissiveIntensity = 0.25 + Math.sin(t * 2.6) * 0.12;
    }
    if (terracedCropsRef.current) {
      terracedCropsRef.current.rotation.z = Math.sin(t * 1.7) * 0.025;
    }
  });

  const wallColor = biomeId === 'arid' ? '#D9795B' : biomeId === 'frost' ? '#E2DFD2' : '#8F9779';
  const cropUpper = biomeId === 'frost' ? '#C8D5B9' : '#2E8B57';
  const cropLower = biomeId === 'arid' ? '#8F9779' : '#E1DE33';

  return (
    <group scale={scale}>
      {/* Lower Stone Retaining Terrace */}
      <mesh position={[0, 0.09, 0.12]} castShadow receiveShadow>
        <boxGeometry args={[1.22, 0.18, 0.96]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} />
      </mesh>

      {/* Mid Retaining Terrace */}
      <mesh position={[0, 0.22, -0.08]} castShadow receiveShadow>
        <boxGeometry args={[1.06, 0.18, 0.68]} />
        <meshStandardMaterial color="#704214" roughness={0.92} />
      </mesh>

      {/* Upper Retaining Terrace */}
      <mesh position={[0, 0.35, -0.24]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.16, 0.4]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>

      {/* Animated Flowing Stone Irrigation Channel Descending Steps */}
      <mesh position={[-0.24, 0.44, -0.24]} receiveShadow>
        <boxGeometry args={[0.14, 0.04, 0.42]} />
        <meshStandardMaterial
          ref={waterGlowRef}
          color="#7CBBD4"
          emissive="#52796F"
          emissiveIntensity={0.28}
          roughness={0.18}
          metalness={0.1}
        />
      </mesh>
      <mesh position={[-0.24, 0.32, 0]} receiveShadow>
        <boxGeometry args={[0.14, 0.04, 0.56]} />
        <meshStandardMaterial color="#6FAAC4" roughness={0.2} metalness={0.1} />
      </mesh>
      <mesh position={[0.04, 0.19, 0.34]} receiveShadow>
        <boxGeometry args={[0.72, 0.04, 0.12]} />
        <meshStandardMaterial color="#6FAAC4" roughness={0.2} metalness={0.1} />
      </mesh>

      {/* Stepped Terraced Crops */}
      <group ref={terracedCropsRef}>
        {/* Upper Terrace Crops */}
        {[-0.02, 0.16, 0.32].map((xPos, idx) => (
          <mesh key={`up-${idx}`} position={[xPos, 0.48, -0.24]} castShadow>
            <boxGeometry args={[0.11, 0.12, 0.3]} />
            <meshStandardMaterial color={cropUpper} roughness={0.82} />
          </mesh>
        ))}
        {/* Mid Terrace Crops */}
        {[-0.02, 0.18, 0.36].map((xPos, idx) => (
          <mesh key={`mid-${idx}`} position={[xPos, 0.35, 0.04]} castShadow>
            <boxGeometry args={[0.12, 0.11, 0.34]} />
            <meshStandardMaterial color={idx % 2 === 0 ? cropUpper : cropLower} roughness={0.82} />
          </mesh>
        ))}
        {/* Lower Terrace Crops */}
        {[-0.38, -0.18, 0.04, 0.26].map((xPos, idx) => (
          <mesh key={`low-${idx}`} position={[xPos, 0.22, 0.2]} castShadow>
            <boxGeometry args={[0.14, 0.1, 0.18]} />
            <meshStandardMaterial color={cropUpper} roughness={0.84} />
          </mesh>
        ))}
      </group>

      {/* Small Irrigation Sluice Gatehouse */}
      <mesh position={[-0.34, 0.5, -0.34]} castShadow>
        <boxGeometry args={[0.2, 0.16, 0.18]} />
        <meshStandardMaterial color="#7F5933" roughness={0.88} />
      </mesh>
    </group>
  );
}
