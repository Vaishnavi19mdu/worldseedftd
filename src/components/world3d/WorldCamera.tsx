import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

export interface CameraActionSignal {
  resetCounter: number;
  zoomStep: number; // +1 zoom in, -1 zoom out, 0 idle
  zoomCounter: number;
}

interface WorldCameraProps {
  defaultPosition?: [number, number, number];
  defaultTarget?: [number, number, number];
  autoRotate?: boolean;
  interactive?: boolean;
  signal?: CameraActionSignal;
  isSoftwareGl?: boolean;
  isExpanded?: boolean;
  expansionCinematicActive?: boolean;
}

const DEFAULT_POS: [number, number, number] = [11.5, 9.2, 11.5];
const DEFAULT_TARGET: [number, number, number] = [0, 0.55, 0];
const EXPANSION_REVEAL_POS: [number, number, number] = [14.8, 10.6, 12.4];
const EXPANSION_REVEAL_TARGET: [number, number, number] = [1.45, 0.45, 0];

const _desiredPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _offset = new THREE.Vector3();

export function WorldCamera({
  defaultPosition = DEFAULT_POS,
  defaultTarget = DEFAULT_TARGET,
  autoRotate = false,
  interactive = true,
  signal,
  isSoftwareGl = false,
  isExpanded = false,
  expansionCinematicActive = false,
}: WorldCameraProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const resettingRef = useRef(false);
  const cinematicPullbackRef = useRef(false);
  const wasCinematicRef = useRef(false);
  const lastResetCounter = useRef(0);
  const lastZoomCounter = useRef(0);

  const maxOrbitDist = isExpanded ? 28 : 23;

  useEffect(() => {
    camera.position.set(...defaultPosition);
    if (controlsRef.current) {
      controlsRef.current.target.set(...defaultTarget);
      controlsRef.current.update();
    }
    // Only apply initial framing on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (expansionCinematicActive && !wasCinematicRef.current) {
      resettingRef.current = false;
      cinematicPullbackRef.current = true;
    } else if (!expansionCinematicActive) {
      cinematicPullbackRef.current = false;
    }
    wasCinematicRef.current = expansionCinematicActive;
  }, [expansionCinematicActive]);

  useEffect(() => {
    if (!signal) return;
    if (signal.resetCounter !== lastResetCounter.current) {
      lastResetCounter.current = signal.resetCounter;
      cinematicPullbackRef.current = false;
      resettingRef.current = true;
    }
    if (signal.zoomCounter !== lastZoomCounter.current && controlsRef.current) {
      lastZoomCounter.current = signal.zoomCounter;
      resettingRef.current = false;
      cinematicPullbackRef.current = false;
      const target = controlsRef.current.target;
      _offset.copy(camera.position).sub(target);
      const len = _offset.length();
      const factor = signal.zoomStep > 0 ? 0.84 : 1.18;
      const nextLen = THREE.MathUtils.clamp(len * factor, 7.2, maxOrbitDist);
      _offset.setLength(nextLen);
      camera.position.copy(target).add(_offset);
      controlsRef.current.update();
    }
  }, [signal, camera, maxOrbitDist]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (cinematicPullbackRef.current) {
      _desiredPos.set(...EXPANSION_REVEAL_POS);
      _desiredTarget.set(...EXPANSION_REVEAL_TARGET);
      const alpha = 1 - Math.exp(-2.8 * delta);
      camera.position.lerp(_desiredPos, alpha);
      controls.target.lerp(_desiredTarget, alpha);
      controls.update();

      if (
        camera.position.distanceTo(_desiredPos) < 0.06 &&
        controls.target.distanceTo(_desiredTarget) < 0.06
      ) {
        cinematicPullbackRef.current = false;
      }
      return;
    }

    if (resettingRef.current) {
      _desiredPos.set(...defaultPosition);
      _desiredTarget.set(...defaultTarget);
      const alpha = 1 - Math.exp(-6 * delta);
      camera.position.lerp(_desiredPos, alpha);
      controls.target.lerp(_desiredTarget, alpha);
      controls.update();

      if (
        camera.position.distanceTo(_desiredPos) < 0.05 &&
        controls.target.distanceTo(_desiredTarget) < 0.05
      ) {
        camera.position.copy(_desiredPos);
        controls.target.copy(_desiredTarget);
        resettingRef.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={interactive}
      enableDamping={!isSoftwareGl}
      dampingFactor={0.06}
      enableZoom={interactive}
      enablePan={interactive}
      enableRotate={interactive}
      autoRotate={autoRotate && !isSoftwareGl}
      autoRotateSpeed={0.55}
      minDistance={7.2}
      maxDistance={maxOrbitDist}
      minPolarAngle={0.32}
      maxPolarAngle={Math.PI / 2.28}
      panSpeed={0.65}
      rotateSpeed={0.72}
      onStart={() => {
        resettingRef.current = false;
        cinematicPullbackRef.current = false;
      }}
    />
  );
}
