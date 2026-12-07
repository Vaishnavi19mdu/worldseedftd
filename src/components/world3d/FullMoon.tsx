import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

interface FullMoonProps {
  targetOpacity: number;
  position?: [number, number, number];
}

function createLunarTextures(): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  haloMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (ctx && bCtx) {
    // Base luminous lunar regolith
    const baseGrad = ctx.createRadialGradient(
      size * 0.38,
      size * 0.35,
      size * 0.08,
      size * 0.5,
      size * 0.5,
      size * 0.52
    );
    baseGrad.addColorStop(0, '#FCFBF6');
    baseGrad.addColorStop(0.55, '#EAE8E0');
    baseGrad.addColorStop(1, '#C7CBD4');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Subtle basaltic lunar maria (soft dark regions)
    const mariaSpots: Array<[number, number, number, number]> = [
      [0.36, 0.38, 0.18, 0.24],
      [0.54, 0.3, 0.14, 0.2],
      [0.44, 0.56, 0.15, 0.18],
      [0.64, 0.48, 0.16, 0.22],
      [0.26, 0.55, 0.12, 0.16],
      [0.58, 0.68, 0.13, 0.14],
    ];
    for (const [mx, my, mr, alpha] of mariaSpots) {
      const cx = mx * size;
      const cy = my * size;
      const rad = mr * size;
      const mGrad = ctx.createRadialGradient(cx, cy, rad * 0.15, cx, cy, rad);
      mGrad.addColorStop(0, `rgba(130, 140, 156, ${alpha})`);
      mGrad.addColorStop(0.65, `rgba(148, 156, 170, ${alpha * 0.55})`);
      mGrad.addColorStop(1, 'rgba(160, 168, 180, 0)');
      ctx.fillStyle = mGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Deterministic pseudo-random lunar craters with shadow & rim highlight
    let seed = 1847;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 48; i += 1) {
      const x = (0.08 + nextRand() * 0.84) * size;
      const y = (0.08 + nextRand() * 0.84) * size;
      const r = (i < 6 ? 18 + nextRand() * 20 : 4 + nextRand() * 11) * (size / 512);

      // Crater floor depression
      const floorGrad = ctx.createRadialGradient(
        x + r * 0.16,
        y + r * 0.16,
        r * 0.1,
        x,
        y,
        r
      );
      floorGrad.addColorStop(0, 'rgba(132, 139, 152, 0.34)');
      floorGrad.addColorStop(0.76, 'rgba(116, 124, 138, 0.42)');
      floorGrad.addColorStop(1, 'rgba(245, 243, 236, 0.32)');
      ctx.fillStyle = floorGrad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      // Sunlit rim highlight
      ctx.strokeStyle = 'rgba(255, 253, 246, 0.36)';
      ctx.lineWidth = Math.max(1, r * 0.12);
      ctx.beginPath();
      ctx.arc(x, y, r * 0.94, Math.PI * 0.85, Math.PI * 1.72);
      ctx.stroke();

      // Matching bump relief
      const bGrad = bCtx.createRadialGradient(x, y, r * 0.1, x, y, r);
      bGrad.addColorStop(0, '#585858');
      bGrad.addColorStop(0.82, '#6A6A6A');
      bGrad.addColorStop(0.95, '#B2B2B2');
      bGrad.addColorStop(1, '#808080');
      bCtx.fillStyle = bGrad;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  // Soft outer moonlight halo sprite texture
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 256;
  haloCanvas.height = 256;
  const hCtx = haloCanvas.getContext('2d');
  if (hCtx) {
    const hGrad = hCtx.createRadialGradient(128, 128, 12, 128, 128, 126);
    hGrad.addColorStop(0, 'rgba(246, 244, 232, 0.72)');
    hGrad.addColorStop(0.28, 'rgba(218, 232, 248, 0.34)');
    hGrad.addColorStop(0.62, 'rgba(169, 199, 216, 0.11)');
    hGrad.addColorStop(1, 'rgba(169, 199, 216, 0)');
    hCtx.fillStyle = hGrad;
    hCtx.fillRect(0, 0, 256, 256);
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.needsUpdate = true;

  const haloMap = new THREE.CanvasTexture(haloCanvas);
  haloMap.colorSpace = THREE.SRGBColorSpace;
  haloMap.needsUpdate = true;

  return { colorMap, bumpMap, haloMap };
}

const _moonNdc = new THREE.Vector3();
const _moonRayDir = new THREE.Vector3();
const _moonTargetPos = new THREE.Vector3();

export function FullMoon({
  targetOpacity,
  position = [-11.2, 8.5, -15.8],
}: FullMoonProps) {
  const groupRef = useRef<THREE.Group>(null);
  const sphereMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const haloMatRef = useRef<THREE.SpriteMaterial>(null);
  const currentOpacityRef = useRef<number>(targetOpacity);

  const { colorMap, bumpMap, haloMap } = useMemo(() => createLunarTextures(), []);

  useEffect(() => {
    return () => {
      colorMap.dispose();
      bumpMap.dispose();
      haloMap.dispose();
    };
  }, [colorMap, bumpMap, haloMap]);

  useFrame(({ camera, clock }, delta) => {
    const step = 1 - Math.exp(-3.4 * delta);
    currentOpacityRef.current += (targetOpacity - currentOpacityRef.current) * step;
    const op = currentOpacityRef.current;

    if (groupRef.current) {
      groupRef.current.visible = op > 0.012;

      camera.updateMatrixWorld();
      _moonNdc.set(0.2, 0.78, 0.5).unproject(camera);
      _moonRayDir.copy(_moonNdc).sub(camera.position).normalize();

      // Keep the moon above the water plane (y = -0.05) and in front of far fogged water
      // while preserving exact apparent screen size and depth occlusion behind island terrain.
      let skyDist = 62;
      if (_moonRayDir.y < -0.015) {
        const waterHitDist = (camera.position.y + 0.05) / -_moonRayDir.y;
        skyDist = THREE.MathUtils.clamp(waterHitDist * 0.64, 12, 62);
      }

      _moonTargetPos.copy(camera.position).addScaledVector(_moonRayDir, skyDist);
      const visualScale = skyDist / 36;

      groupRef.current.position.copy(_moonTargetPos);
      groupRef.current.scale.setScalar(visualScale);

      const t = clock.getElapsedTime();
      const faceYaw = Math.atan2(
        camera.position.x - _moonTargetPos.x,
        camera.position.z - _moonTargetPos.z
      );
      groupRef.current.rotation.y = faceYaw - 0.14 + Math.sin(t * 0.08) * 0.04;
    }
    if (sphereMatRef.current) {
      sphereMatRef.current.opacity = Math.min(1, op);
      sphereMatRef.current.emissiveIntensity = 0.65 * Math.min(1, op);
    }
    if (haloMatRef.current) {
      const pulse = 0.94 + Math.sin(clock.getElapsedTime() * 0.7) * 0.06;
      haloMatRef.current.opacity = Math.min(0.85, op * 0.82) * pulse;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Soft Luminous Atmospheric Halo */}
      <sprite scale={[5.6, 5.6, 1]} renderOrder={2}>
        <spriteMaterial
          ref={haloMatRef}
          map={haloMap}
          color="#DCEAF7"
          transparent
          opacity={targetOpacity * 0.82}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          fog={false}
        />
      </sprite>

      {/* Detailed Cratered Full Moon Sphere */}
      <mesh renderOrder={3}>
        <sphereGeometry args={[1.18, 32, 28]} />
        <meshStandardMaterial
          ref={sphereMatRef}
          map={colorMap}
          bumpMap={bumpMap}
          bumpScale={0.045}
          emissive="#EAE7DA"
          emissiveMap={colorMap}
          emissiveIntensity={0.65 * targetOpacity}
          roughness={0.82}
          metalness={0.04}
          transparent
          opacity={targetOpacity}
          fog={false}
        />
      </mesh>
    </group>
  );
}
