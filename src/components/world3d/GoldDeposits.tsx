import { useMemo } from 'react';
import { getIslandSurfaceHeight } from '../../engine';
import type { BiomeId, GoldDepositNode } from '../../types';
import { hashSeed } from '../../utilities';

interface GoldDepositsProps {
  deposits?: GoldDepositNode[];
  seedPhrase: string;
  biomeId: BiomeId;
  isExpanded?: boolean;
}

export function GoldDeposits({
  deposits = [],
  seedPhrase,
  biomeId,
  isExpanded = false,
}: GoldDepositsProps) {
  const expansionProgress = isExpanded ? 1 : 0;

  const placedDeposits = useMemo(
    () =>
      deposits.map((deposit) => {
        const y = getIslandSurfaceHeight(
          deposit.x,
          deposit.z,
          seedPhrase,
          biomeId,
          expansionProgress
        );
        const rotY = ((hashSeed(deposit.id) % 360) * Math.PI) / 180;
        return { deposit, y, rotY };
      }),
    [deposits, seedPhrase, biomeId, expansionProgress]
  );

  if (placedDeposits.length === 0) return null;

  const rockColor =
    biomeId === 'arid' ? '#7D5C43' : biomeId === 'frost' ? '#6D7A86' : '#575E66';
  const rockSecondary =
    biomeId === 'arid' ? '#957154' : biomeId === 'frost' ? '#8A98A4' : '#6E767E';

  return (
    <group>
      {placedDeposits.map(({ deposit, y, rotY }) => {
        const hasYield = deposit.remainingYield > 0;
        const nuggetCount = deposit.remainingYield;

        return (
          <group
            key={deposit.id}
            position={[deposit.x, y - 0.04, deposit.z]}
            rotation={[0, rotY, 0]}
          >
            {/* Primary Mineral Rock Outcrop */}
            <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
              <dodecahedronGeometry args={[0.26, 0]} />
              <meshStandardMaterial color={rockColor} roughness={0.92} flatShading />
            </mesh>
            <mesh position={[0.17, 0.09, 0.08]} rotation={[0.2, 0.7, 0.1]} castShadow receiveShadow>
              <dodecahedronGeometry args={[0.16, 0]} />
              <meshStandardMaterial color={rockSecondary} roughness={0.9} flatShading />
            </mesh>
            <mesh position={[-0.14, 0.08, -0.09]} rotation={[0.3, 1.4, 0]} castShadow receiveShadow>
              <dodecahedronGeometry args={[0.15, 0]} />
              <meshStandardMaterial color={rockColor} roughness={0.92} flatShading />
            </mesh>

            {/* Exposed Golden Ore Vein Seam */}
            <mesh position={[0.04, 0.21, 0.14]} rotation={[0.35, 0.2, -0.4]}>
              <boxGeometry args={[0.18, 0.045, 0.05]} />
              <meshStandardMaterial
                color={hasYield ? '#E4BD4A' : '#9E8538'}
                metalness={0.78}
                roughness={0.26}
                emissive="#A67617"
                emissiveIntensity={hasYield ? 0.28 : 0.04}
              />
            </mesh>

            {/* Natural Gold Nuggets Visible While Yield Remains */}
            {nuggetCount >= 1 && (
              <mesh position={[-0.08, 0.24, 0.09]} rotation={[0.4, 0.6, 0.2]} castShadow>
                <octahedronGeometry args={[0.075, 0]} />
                <meshStandardMaterial
                  color="#EBC854"
                  metalness={0.82}
                  roughness={0.22}
                  emissive="#B88318"
                  emissiveIntensity={0.24}
                />
              </mesh>
            )}
            {nuggetCount >= 2 && (
              <mesh position={[0.13, 0.19, -0.05]} rotation={[0.2, 1.1, 0.5]} castShadow>
                <octahedronGeometry args={[0.062, 0]} />
                <meshStandardMaterial
                  color="#E4BD4A"
                  metalness={0.8}
                  roughness={0.24}
                  emissive="#B88318"
                  emissiveIntensity={0.22}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
