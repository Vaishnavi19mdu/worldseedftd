import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import type {
  ActionFeedbackNotice,
  ArchitectAppearance,
  BiomeId,
  GoldDepositNode,
  IslandEnvironmentState,
  IslandTile,
  PlacedBuilding,
  SettlerActivityPlan,
  SettlerApprovalPulse,
  WorldTimeOfDay,
} from '../../types';
import { AmbientEffects } from '../environment/AmbientEffects';
import type { TimeAtmosphereSpec } from '../environment/WorldTimeProvider';
import { Buildings } from './Buildings';
import { Clouds } from './Clouds';
import { EnvironmentProps } from './EnvironmentProps';
import { GoldDeposits } from './GoldDeposits';
import { Inhabitants } from './Inhabitants';
import { Terrain } from './Terrain';
import { Vegetation } from './Vegetation';
import { Water } from './Water';

const DEFAULT_ENV_EFFECTS: IslandEnvironmentState = {
  forageCount: 0,
  quarryCount: 0,
  commonsCount: 0,
  voyageCount: 0,
  exploredNeighborIds: [],
};

interface IslandModelProps {
  seedPhrase: string;
  biomeId: BiomeId;
  tiles: IslandTile[];
  buildings?: PlacedBuilding[];
  goldDeposits?: GoldDepositNode[];
  onCollectGoldDeposit?: (depositId: string) => void;
  worldTime: WorldTimeOfDay;
  atmosphere: TimeAtmosphereSpec;
  clothingColorId?: string;
  architect?: ArchitectAppearance;
  settlerPlans?: SettlerActivityPlan[];
  environmentEffects?: IslandEnvironmentState;
  mapHighlight?: ActionFeedbackNotice | null;
  selectedTileId?: string | null;
  hoveredTileId?: string | null;
  onSelectTile?: (tile: IslandTile) => void;
  onHoverTile?: (tile: IslandTile | null) => void;
  interactiveTiles?: boolean;
  gentleFloat?: boolean;
  showInhabitants?: boolean;
  approvalPulse?: SettlerApprovalPulse | null;
  isExpanded?: boolean;
  expansionCinematicActive?: boolean;
  expansionGlowActive?: boolean;
}

export function IslandModel({
  seedPhrase,
  biomeId,
  tiles,
  buildings,
  goldDeposits,
  onCollectGoldDeposit,
  worldTime,
  atmosphere,
  clothingColorId = 'forest_green',
  architect,
  settlerPlans,
  environmentEffects = DEFAULT_ENV_EFFECTS,
  mapHighlight,
  selectedTileId,
  hoveredTileId,
  onSelectTile,
  onHoverTile,
  interactiveTiles = false,
  gentleFloat = false,
  showInhabitants = true,
  approvalPulse = null,
  isExpanded,
  expansionCinematicActive = false,
  expansionGlowActive = false,
}: IslandModelProps) {
  const islandGroupRef = useRef<THREE.Group>(null);
  const resolvedExpanded = isExpanded ?? tiles.some((t) => Boolean(t.isExpansion));

  useFrame(({ clock }) => {
    if (islandGroupRef.current && gentleFloat) {
      islandGroupRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.75) * 0.12;
    }
  });

  return (
    <>
      <Water
        seedPhrase={seedPhrase}
        biomeId={biomeId}
        worldTime={worldTime}
        isExpanded={resolvedExpanded}
        expansionCinematicActive={expansionCinematicActive}
      />

      <group ref={islandGroupRef}>
        <Terrain
          seedPhrase={seedPhrase}
          biomeId={biomeId}
          tiles={tiles}
          isExpanded={resolvedExpanded}
          expansionCinematicActive={expansionCinematicActive}
          expansionGlowActive={expansionGlowActive}
          selectedTileId={selectedTileId}
          hoveredTileId={hoveredTileId}
          onSelectTile={onSelectTile}
          onHoverTile={onHoverTile}
          interactive={interactiveTiles}
        />
        <Vegetation
          seedPhrase={seedPhrase}
          biomeId={biomeId}
          tiles={tiles}
          isExpanded={resolvedExpanded}
          expansionCinematicActive={expansionCinematicActive}
        />
        <GoldDeposits
          deposits={goldDeposits}
          seedPhrase={seedPhrase}
          biomeId={biomeId}
          isExpanded={resolvedExpanded}
        />
        <Buildings
          tiles={tiles}
          buildings={buildings}
          seedPhrase={seedPhrase}
          biomeId={biomeId}
          windowGlow={atmosphere.windowGlow}
          isExpanded={resolvedExpanded}
        />
        <EnvironmentProps
          seedPhrase={seedPhrase}
          biomeId={biomeId}
          tiles={tiles}
          environmentEffects={environmentEffects}
          windowGlow={atmosphere.windowGlow}
          mapHighlight={mapHighlight}
          isExpanded={resolvedExpanded}
        />
        {showInhabitants && (
          <Inhabitants
            seedPhrase={seedPhrase}
            biomeId={biomeId}
            worldTime={worldTime}
            clothingColorId={clothingColorId}
            architect={architect}
            plans={settlerPlans}
            approvalPulse={approvalPulse}
            isExpanded={resolvedExpanded}
            onCollectGoldDeposit={onCollectGoldDeposit}
          />
        )}
      </group>

      <Clouds tint={atmosphere.cloudTint} />
      <AmbientEffects
        biomeId={biomeId}
        worldTime={worldTime}
        starOpacity={atmosphere.starOpacity}
      />
    </>
  );
}
