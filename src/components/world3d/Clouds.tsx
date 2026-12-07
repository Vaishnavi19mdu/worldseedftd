import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

interface CloudsProps {
  tint: string;
}

interface CloudCluster {
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
  puffs: Array<[number, number, number, number]>;
}

export function Clouds({ tint }: CloudsProps) {
  const groupRefs = useRef<Array<THREE.Group | null>>([]);

  const clusters = useMemo<CloudCluster[]>(
    () => [
      {
        x: -9,
        y: 6.2,
        z: -6,
        scale: 1.0,
        speed: 0.22,
        puffs: [
          [0, 0, 0, 0.75],
          [0.65, -0.1, 0.1, 0.55],
          [-0.6, -0.08, -0.08, 0.58],
        ],
      },
      {
        x: 7,
        y: 7.0,
        z: -8,
        scale: 1.15,
        speed: 0.16,
        puffs: [
          [0, 0, 0, 0.85],
          [0.75, -0.08, 0.05, 0.6],
          [-0.7, -0.12, 0.12, 0.54],
        ],
      },
      {
        x: 2,
        y: 6.5,
        z: 9,
        scale: 0.9,
        speed: 0.19,
        puffs: [
          [0, 0, 0, 0.72],
          [0.58, -0.08, -0.05, 0.52],
          [-0.55, -0.1, 0.06, 0.5],
        ],
      },
      {
        x: -11,
        y: 5.8,
        z: 5,
        scale: 0.85,
        speed: 0.14,
        puffs: [
          [0, 0, 0, 0.68],
          [0.54, -0.06, 0.08, 0.48],
        ],
      },
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    clusters.forEach((c, idx) => {
      const grp = groupRefs.current[idx];
      if (!grp) return;
      const drift = ((c.x + t * c.speed + 16) % 32) - 16;
      grp.position.set(drift, c.y + Math.sin(t * 0.6 + idx) * 0.14, c.z);
    });
  });

  return (
    <group>
      {clusters.map((cluster, idx) => (
        <group
          key={idx}
          ref={(el) => {
            groupRefs.current[idx] = el;
          }}
          position={[cluster.x, cluster.y, cluster.z]}
          scale={cluster.scale}
        >
          {cluster.puffs.map(([px, py, pz, r], pIdx) => (
            <mesh key={pIdx} position={[px, py, pz]} scale={[1.35, 0.72, 1.0]}>
              <sphereGeometry args={[r, 12, 10]} />
              <meshStandardMaterial
                color={tint}
                roughness={0.95}
                transparent
                opacity={0.82}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
