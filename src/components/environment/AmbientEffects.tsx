import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { BiomeId, WorldTimeOfDay } from '../../types';

interface AmbientEffectsProps {
  biomeId: BiomeId;
  worldTime: WorldTimeOfDay;
  starOpacity: number;
}

export function AmbientEffects({
  biomeId,
  worldTime,
  starOpacity,
}: AmbientEffectsProps) {
  const particleRef = useRef<THREE.Points>(null);

  const { particleGeometry, starGeometry, particleColor } = useMemo(() => {
    // 70 lightweight ambient motes (snowflakes, fireflies, dust, or pollen)
    const count = 70;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = 0.6 + Math.random() * 5.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Distant star dome points for dusk/night
    const starCount = 110;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.42;
      const rad = 28 + Math.random() * 6;
      starPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = rad * Math.cos(phi) + 2;
      starPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));

    const col =
      worldTime === 'night' && biomeId !== 'frost'
        ? '#E1DE33'
        : biomeId === 'frost'
          ? '#F5F2E9'
          : biomeId === 'arid'
            ? '#F7D9BC'
            : '#E1DE33';

    return { particleGeometry: pGeo, starGeometry: sGeo, particleColor: col };
  }, [biomeId, worldTime]);

  useEffect(() => {
    return () => {
      particleGeometry.dispose();
      starGeometry.dispose();
    };
  }, [particleGeometry, starGeometry]);

  useFrame(({ clock }, delta) => {
    if (!particleRef.current) return;
    const t = clock.getElapsedTime();
    const pos = particleGeometry.attributes.position as THREE.BufferAttribute;
    const isFalling = biomeId === 'frost';

    for (let i = 0; i < pos.count; i += 1) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      if (isFalling) {
        y -= delta * 0.55;
        x += Math.sin(t + i) * delta * 0.15;
        if (y < 0.15) y = 5.6;
      } else {
        y += Math.sin(t * 1.1 + i * 0.7) * delta * 0.18;
        x += Math.cos(t * 0.5 + i) * delta * 0.08;
        z += Math.sin(t * 0.4 + i) * delta * 0.08;
      }

      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
  });

  return (
    <group>
      <points ref={particleRef} geometry={particleGeometry}>
        <pointsMaterial
          color={particleColor}
          size={biomeId === 'frost' ? 0.09 : worldTime === 'night' ? 0.1 : 0.07}
          transparent
          opacity={worldTime === 'night' ? 0.85 : 0.6}
          depthWrite={false}
        />
      </points>

      {starOpacity > 0.05 && (
        <points geometry={starGeometry}>
          <pointsMaterial
            color="#F5F2E9"
            size={0.16}
            transparent
            opacity={starOpacity}
            depthWrite={false}
          />
        </points>
      )}
    </group>
  );
}
