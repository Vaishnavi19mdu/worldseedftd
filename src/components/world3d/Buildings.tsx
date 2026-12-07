import { useMemo } from 'react';
import { getIslandSurfaceHeight, tileGridToWorldXZ } from '../../engine';
import type { BiomeId, IslandTile, PlacedBuilding } from '../../types';
import { SmallFarmModel, TerracedFarmModel } from '../farming/FarmModels3D';

interface BuildingAssetProps {
  blueprintId: string;
  biomeId: BiomeId;
  windowGlow: number;
  scale?: number;
  upgraded?: boolean;
}

/**
 * Shared composite 3D miniature building geometry used both on the living island
 * and in Actions & Building 3D previews so UI previews match world assets 1:1.
 */
export function BuildingModelMesh({
  blueprintId,
  biomeId,
  windowGlow,
  scale = 1,
  upgraded = false,
}: BuildingAssetProps) {
  const palette = useMemo(() => {
    const isFrost = biomeId === 'frost';
    const isArid = biomeId === 'arid';

    return {
      stone: isArid ? '#D9795B' : isFrost ? '#E2DFD2' : '#8F9779',
      wall: isArid ? '#F7D9BC' : isFrost ? '#F5F2E9' : '#F5F2E9',
      timber: isArid ? '#704214' : '#7F5933',
      roof:
        isFrost
          ? '#F5F2E9'
          : isArid
            ? '#D9795B'
            : blueprintId === 'reed_boathouse'
              ? '#EAAB6F'
              : '#D9795B',
      roofTrim: isFrost ? '#52796F' : '#704214',
      windowColor: '#FFE599',
      windowEmissive: '#F7B552',
    };
  }, [biomeId, blueprintId]);

  const gildedCrest = upgraded ? (
    <group position={[0, 0.94, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.045, 0.065, 0.06, 8]} />
        <meshStandardMaterial color="#E4BD4A" metalness={0.76} roughness={0.26} />
      </mesh>
      <mesh position={[0, 0.08, 0]} castShadow>
        <octahedronGeometry args={[0.065, 0]} />
        <meshStandardMaterial
          color="#F2D064"
          metalness={0.8}
          roughness={0.22}
          emissive="#A67617"
          emissiveIntensity={0.25}
        />
      </mesh>
    </group>
  ) : null;

  if (blueprintId === 'small_farm') {
    return (
      <group>
        <SmallFarmModel biomeId={biomeId} scale={scale} />
        {upgraded && (
          <mesh position={[0.34, 0.28, -0.34]} scale={scale} castShadow>
            <octahedronGeometry args={[0.065, 0]} />
            <meshStandardMaterial color="#E4BD4A" metalness={0.76} roughness={0.26} />
          </mesh>
        )}
      </group>
    );
  }

  if (blueprintId === 'terraced_garden') {
    return (
      <group>
        <TerracedFarmModel biomeId={biomeId} scale={scale} />
        {upgraded && (
          <mesh position={[0, 0.56, 0]} scale={scale} castShadow>
            <octahedronGeometry args={[0.065, 0]} />
            <meshStandardMaterial color="#E4BD4A" metalness={0.76} roughness={0.26} />
          </mesh>
        )}
      </group>
    );
  }

  if (blueprintId === 'artisan_assay') {
    return (
      <group scale={scale}>
        {/* Cut Stone Workshop Base */}
        <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.96, 0.18, 0.88]} />
          <meshStandardMaterial color={palette.stone} roughness={0.9} />
        </mesh>
        {/* Assay Hall */}
        <mesh position={[-0.08, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.68, 0.38, 0.66]} />
          <meshStandardMaterial color={palette.wall} roughness={0.82} />
        </mesh>
        {/* Gilded Sloped Roof */}
        <mesh position={[-0.08, 0.68, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.58, 0.32, 4]} />
          <meshStandardMaterial color="#704214" roughness={0.8} />
        </mesh>
        {/* Golden Roof Finial */}
        <mesh position={[-0.08, 0.9, 0]} castShadow>
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial
            color="#E4BD4A"
            metalness={0.82}
            roughness={0.22}
            emissive="#A67617"
            emissiveIntensity={0.25}
          />
        </mesh>
        {/* Exterior Smelting Anvil & Gold Ingot */}
        <mesh position={[0.34, 0.25, 0.14]} castShadow>
          <boxGeometry args={[0.18, 0.16, 0.18]} />
          <meshStandardMaterial color="#4A4F57" roughness={0.75} metalness={0.35} />
        </mesh>
        <mesh position={[0.34, 0.35, 0.14]} castShadow>
          <boxGeometry args={[0.11, 0.045, 0.07]} />
          <meshStandardMaterial color="#EBC854" metalness={0.84} roughness={0.2} />
        </mesh>
        {/* Furnace Hearth Glow */}
        <mesh position={[-0.08, 0.32, 0.34]}>
          <boxGeometry args={[0.16, 0.16, 0.03]} />
          <meshStandardMaterial
            color={palette.windowColor}
            emissive={palette.windowEmissive}
            emissiveIntensity={windowGlow + 0.55}
          />
        </mesh>
        {gildedCrest}
      </group>
    );
  }

  if (blueprintId === 'gilded_observatory') {
    return (
      <group scale={scale}>
        {/* Octagonal Terraced Stone Plinth */}
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.52, 0.6, 0.24, 8]} />
          <meshStandardMaterial color={palette.stone} roughness={0.88} />
        </mesh>
        {/* Rotunda Column */}
        <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.34, 0.4, 0.5, 10]} />
          <meshStandardMaterial color={palette.wall} roughness={0.82} />
        </mesh>
        {/* Brass Horizon Ring */}
        <mesh position={[0, 0.74, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.36, 0.032, 8, 20]} />
          <meshStandardMaterial color="#E4BD4A" metalness={0.78} roughness={0.24} />
        </mesh>
        {/* Celestial Dome */}
        <mesh position={[0, 0.76, 0]} castShadow>
          <sphereGeometry args={[0.32, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#52796F" roughness={0.55} metalness={0.2} />
        </mesh>
        {/* Gilded Armillary Sphere Crown */}
        <group position={[0, 1.18, 0]}>
          <mesh rotation={[0.45, 0.3, 0]} castShadow>
            <torusGeometry args={[0.15, 0.018, 8, 20]} />
            <meshStandardMaterial color="#EBC854" metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh rotation={[-0.5, 1.1, 0.3]} castShadow>
            <torusGeometry args={[0.12, 0.014, 8, 18]} />
            <meshStandardMaterial color="#E4BD4A" metalness={0.8} roughness={0.24} />
          </mesh>
          <mesh castShadow>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial
              color="#F2D064"
              emissive="#F7B552"
              emissiveIntensity={0.45 + windowGlow * 0.25}
              metalness={0.75}
              roughness={0.22}
            />
          </mesh>
        </group>
        {/* Gallery Lantern Windows */}
        <mesh position={[0, 0.5, 0.37]}>
          <boxGeometry args={[0.14, 0.16, 0.03]} />
          <meshStandardMaterial
            color={palette.windowColor}
            emissive={palette.windowEmissive}
            emissiveIntensity={windowGlow + 0.4}
          />
        </mesh>
      </group>
    );
  }

  if (blueprintId === 'quarry_cairn') {
    return (
      <group scale={scale}>
        {/* Cut Stone Base */}
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.56, 0.64, 0.24, 6]} />
          <meshStandardMaterial color={palette.stone} roughness={0.92} flatShading />
        </mesh>
        {/* Masonry Blockhouse */}
        <mesh position={[-0.14, 0.38, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.42, 0.46]} />
          <meshStandardMaterial color={palette.stone} roughness={0.88} />
        </mesh>
        {/* Timber Crane Post & Arm */}
        <mesh position={[0.26, 0.48, 0.1]} castShadow>
          <cylinderGeometry args={[0.04, 0.05, 0.68, 6]} />
          <meshStandardMaterial color={palette.timber} roughness={0.9} />
        </mesh>
        <mesh position={[0.16, 0.76, 0.1]} rotation={[0, 0, Math.PI / 3]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.46, 6]} />
          <meshStandardMaterial color={palette.timber} roughness={0.9} />
        </mesh>
        {/* Warm Lantern */}
        <mesh position={[-0.14, 0.42, 0.24]}>
          <boxGeometry args={[0.12, 0.14, 0.03]} />
          <meshStandardMaterial
            color={palette.windowColor}
            emissive={palette.windowEmissive}
            emissiveIntensity={windowGlow}
          />
        </mesh>
        {upgraded && (
          <mesh position={[-0.14, 0.65, 0]} castShadow>
            <octahedronGeometry args={[0.06, 0]} />
            <meshStandardMaterial color="#E4BD4A" metalness={0.78} roughness={0.24} />
          </mesh>
        )}
      </group>
    );
  }

  if (blueprintId === 'reed_boathouse') {
    return (
      <group scale={scale}>
        {/* Pier Deck */}
        <mesh position={[0, 0.08, 0.12]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.12, 1.08]} />
          <meshStandardMaterial color={palette.timber} roughness={0.88} />
        </mesh>
        {/* Boathouse Hull */}
        <mesh position={[0, 0.32, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[0.64, 0.36, 0.56]} />
          <meshStandardMaterial color={palette.wall} roughness={0.82} />
        </mesh>
        {/* Pitched Reed Roof */}
        <mesh position={[0, 0.6, -0.1]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.52, 0.32, 4]} />
          <meshStandardMaterial color="#EAAB6F" roughness={0.86} />
        </mesh>
        {/* Moored Tiny Skiff */}
        <mesh position={[0.22, 0.17, 0.45]} rotation={[0, 0.35, 0]} castShadow>
          <boxGeometry args={[0.18, 0.08, 0.36]} />
          <meshStandardMaterial color="#D9795B" roughness={0.8} />
        </mesh>
        {/* Pier Lantern */}
        <mesh position={[-0.32, 0.26, 0.5]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial
            color={palette.windowColor}
            emissive={palette.windowEmissive}
            emissiveIntensity={windowGlow + 0.35}
          />
        </mesh>
        {upgraded && (
          <mesh position={[0, 0.82, -0.1]} castShadow>
            <octahedronGeometry args={[0.06, 0]} />
            <meshStandardMaterial color="#E4BD4A" metalness={0.78} roughness={0.24} />
          </mesh>
        )}
      </group>
    );
  }

  if (blueprintId === 'watch_lantern') {
    return (
      <group scale={scale}>
        {/* Octagonal Stone Plinth */}
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.5, 0.26, 8]} />
          <meshStandardMaterial color={palette.stone} roughness={0.9} />
        </mesh>
        {/* Tapered Tower Shaft */}
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.24, 0.34, 0.72, 8]} />
          <meshStandardMaterial color={palette.wall} roughness={0.85} />
        </mesh>
        {/* Beacon Chamber */}
        <mesh position={[0, 0.98, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.18, 8]} />
          <meshStandardMaterial
            color={palette.windowColor}
            emissive={palette.windowEmissive}
            emissiveIntensity={windowGlow + 0.6}
          />
        </mesh>
        {/* Conical Spire Roof */}
        <mesh position={[0, 1.2, 0]} castShadow>
          <coneGeometry args={[0.32, 0.32, 8]} />
          <meshStandardMaterial color={upgraded ? '#C99A2E' : palette.roof} roughness={upgraded ? 0.38 : 0.78} metalness={upgraded ? 0.52 : 0} />
        </mesh>
      </group>
    );
  }

  // Default / Timber Hearth: Iconic cozy cedar hall with chimney and glowing windows
  return (
    <group scale={scale}>
      {/* Stone Foundation Plinth */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.96, 0.2, 0.88]} />
        <meshStandardMaterial color={palette.stone} roughness={0.92} />
      </mesh>
      {/* Main Timber & Plaster Hall */}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.42, 0.7]} />
        <meshStandardMaterial color={palette.wall} roughness={0.84} />
      </mesh>
      {/* Pitched Gable Roof */}
      <mesh position={[0, 0.7, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[0.66, 0.38, 4]} />
        <meshStandardMaterial color={palette.roof} roughness={0.78} />
      </mesh>
      {/* Stone Chimney */}
      <mesh position={[0.22, 0.76, -0.14]} castShadow>
        <boxGeometry args={[0.14, 0.34, 0.14]} />
        <meshStandardMaterial color={palette.roofTrim} roughness={0.9} />
      </mesh>
      {/* Cedar Door */}
      <mesh position={[0, 0.29, 0.36]}>
        <boxGeometry args={[0.16, 0.26, 0.04]} />
        <meshStandardMaterial color={palette.timber} roughness={0.88} />
      </mesh>
      {/* Front & Side Warm Lantern Windows */}
      <mesh position={[-0.22, 0.38, 0.36]}>
        <boxGeometry args={[0.12, 0.12, 0.03]} />
        <meshStandardMaterial
          color={palette.windowColor}
          emissive={palette.windowEmissive}
          emissiveIntensity={windowGlow}
        />
      </mesh>
      <mesh position={[0.22, 0.38, 0.36]}>
        <boxGeometry args={[0.12, 0.12, 0.03]} />
        <meshStandardMaterial
          color={palette.windowColor}
          emissive={palette.windowEmissive}
          emissiveIntensity={windowGlow}
        />
      </mesh>
      <mesh position={[0.41, 0.38, 0]}>
        <boxGeometry args={[0.03, 0.12, 0.14]} />
        <meshStandardMaterial
          color={palette.windowColor}
          emissive={palette.windowEmissive}
          emissiveIntensity={windowGlow}
        />
      </mesh>
      {gildedCrest}
    </group>
  );
}

interface BuildingsProps {
  tiles: IslandTile[];
  buildings?: PlacedBuilding[];
  seedPhrase: string;
  biomeId: BiomeId;
  windowGlow: number;
  isExpanded?: boolean;
}

export function Buildings({
  tiles,
  buildings = [],
  seedPhrase,
  biomeId,
  windowGlow,
  isExpanded = false,
}: BuildingsProps) {
  const builtTiles = useMemo(
    () => tiles.filter((tile) => tile.buildingId !== null),
    [tiles]
  );
  const upgradedTileIds = useMemo(() => {
    const set = new Set<string>();
    for (const b of buildings) {
      if (b.upgraded) set.add(b.tileId);
    }
    return set;
  }, [buildings]);

  const expansionProgress = isExpanded ? 1 : 0;

  return (
    <group>
      {builtTiles.map((tile) => {
        if (!tile.buildingId) return null;
        const { x, z } = tileGridToWorldXZ(tile.col, tile.row);
        const y = getIslandSurfaceHeight(x, z, seedPhrase, biomeId, expansionProgress);
        // Subtle deterministic orientation per tile
        const rotY = ((tile.col * 7 + tile.row * 13) % 4) * (Math.PI / 2);

        return (
          <group key={tile.id} position={[x, y - 0.05, z]} rotation={[0, rotY, 0]}>
            <BuildingModelMesh
              blueprintId={tile.buildingId}
              biomeId={biomeId}
              windowGlow={windowGlow}
              scale={1.05}
              upgraded={upgradedTileIds.has(tile.id)}
            />
          </group>
        );
      })}
    </group>
  );
}
