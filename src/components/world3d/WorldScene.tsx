import { Canvas } from '@react-three/fiber';
import {
  Component,
  useEffect,
  useMemo,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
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
} from '../../types';
import { getTimeAtmosphere, useWorldTime } from '../environment/WorldTimeProvider';
import { IslandEmblem } from '../svg/IslandEmblem';
import { IslandModel } from './IslandModel';
import { isSoftwareWebGL, isWebGLAvailable } from './islandMath';
import { WorldCamera, type CameraActionSignal } from './WorldCamera';
import { WorldLighting } from './WorldLighting';

interface WorldSceneProps {
  seedPhrase: string;
  biomeId: BiomeId;
  tiles: IslandTile[];
  buildings?: PlacedBuilding[];
  goldDeposits?: GoldDepositNode[];
  onCollectGoldDeposit?: (depositId: string) => void;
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
  interactiveCamera?: boolean;
  autoRotate?: boolean;
  gentleFloat?: boolean;
  showInhabitants?: boolean;
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
  cameraSignal?: CameraActionSignal;
  approvalPulse?: SettlerApprovalPulse | null;
  isExpanded?: boolean;
  expansionCinematicActive?: boolean;
  expansionGlowActive?: boolean;
  className?: string;
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Fallback handled visually
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function WorldScene({
  seedPhrase,
  biomeId,
  tiles,
  buildings,
  goldDeposits,
  onCollectGoldDeposit,
  clothingColorId,
  architect,
  settlerPlans,
  environmentEffects,
  mapHighlight,
  selectedTileId,
  hoveredTileId,
  onSelectTile,
  onHoverTile,
  interactiveTiles = false,
  interactiveCamera = true,
  autoRotate = false,
  gentleFloat = false,
  showInhabitants = true,
  cameraPosition,
  cameraTarget,
  cameraSignal,
  approvalPulse = null,
  isExpanded,
  expansionCinematicActive = false,
  expansionGlowActive = false,
  className = 'w-full h-full',
}: WorldSceneProps) {
  const { worldTime } = useWorldTime();
  const resolvedExpanded = isExpanded ?? tiles.some((t) => Boolean(t.isExpansion));
  const atmosphere = useMemo(
    () => getTimeAtmosphere(worldTime, biomeId),
    [worldTime, biomeId]
  );

  const [webglSupported] = useState(() => isWebGLAvailable());
  const [contextLost, setContextLost] = useState(false);
  const isSoftGl = useMemo(() => isSoftwareWebGL(), []);

  useEffect(() => {
    setContextLost(false);
  }, [biomeId, seedPhrase]);

  const skyGradient = `linear-gradient(180deg, ${atmosphere.skyTop} 0%, ${atmosphere.skyMid} 52%, ${atmosphere.skyBottom} 100%)`;

  const fallbackView = (
    <div
      className="w-full h-full flex flex-col items-center justify-center p-6 text-center transition-[background] duration-700"
      style={{ background: skyGradient }}
    >
      <IslandEmblem className="w-full max-w-[380px]" />
      <p className="mt-3 text-xs text-[#3B352C] bg-[#F5F2E9]/90 px-3 py-1.5 rounded-md">
        Interactive 3D view unavailable on this device · Showing illustrated island preview
      </p>
    </div>
  );

  if (!webglSupported || contextLost) {
    return <div className={className}>{fallbackView}</div>;
  }

  return (
    <div
      className={`relative overflow-hidden transition-[background] duration-700 ${className}`}
      style={{ background: skyGradient }}
    >
      <WebGLErrorBoundary fallback={fallbackView}>
        <Canvas
          shadows={!isSoftGl}
          dpr={isSoftGl ? 1 : [1, 2]}
          camera={{
            position: cameraPosition ?? [11.5, 9.2, 11.5],
            fov: 35,
            near: 0.2,
            far: 120,
          }}
          gl={{
            antialias: !isSoftGl,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
          onCreated={({ gl }) => {
            gl.outputColorSpace = THREE.SRGBColorSpace;
            const dom = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            const handleRestored = () => {
              setContextLost(false);
            };
            dom.addEventListener('webglcontextlost', handleLost, false);
            dom.addEventListener('webglcontextrestored', handleRestored, false);
          }}
        >
          <WorldLighting atmosphere={atmosphere} enableShadows={!isSoftGl} />
          <WorldCamera
            defaultPosition={cameraPosition}
            defaultTarget={cameraTarget}
            autoRotate={autoRotate}
            interactive={interactiveCamera}
            signal={cameraSignal}
            isSoftwareGl={isSoftGl}
            isExpanded={resolvedExpanded}
            expansionCinematicActive={expansionCinematicActive}
          />
          <IslandModel
            seedPhrase={seedPhrase}
            biomeId={biomeId}
            tiles={tiles}
            buildings={buildings}
            goldDeposits={goldDeposits}
            onCollectGoldDeposit={onCollectGoldDeposit}
            worldTime={worldTime}
            atmosphere={atmosphere}
            clothingColorId={clothingColorId}
            architect={architect}
            settlerPlans={settlerPlans}
            environmentEffects={environmentEffects}
            mapHighlight={mapHighlight}
            selectedTileId={selectedTileId}
            hoveredTileId={hoveredTileId}
            onSelectTile={onSelectTile}
            onHoverTile={onHoverTile}
            interactiveTiles={interactiveTiles}
            gentleFloat={gentleFloat}
            showInhabitants={showInhabitants}
            approvalPulse={approvalPulse}
            isExpanded={resolvedExpanded}
            expansionCinematicActive={expansionCinematicActive}
            expansionGlowActive={expansionGlowActive}
          />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
