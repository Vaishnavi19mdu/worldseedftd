import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { BiomeId, WorldTimeOfDay } from '../../types';
import { getCoastRadiusAtAngle } from './islandMath';

interface WaterProps {
  seedPhrase: string;
  biomeId: BiomeId;
  worldTime: WorldTimeOfDay;
  isExpanded?: boolean;
  expansionCinematicActive?: boolean;
}

const MOON_SHIMMER_VERTEX = /* glsl */ `
  varying vec2 vWorldXZ;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldXZ = worldPos.xz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const MOON_SHIMMER_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec2 uMoonDir;
  uniform float uIslandRadius;
  uniform float uIsFrost;
  varying vec2 vWorldXZ;

  void main() {
    if (uOpacity <= 0.005) discard;

    float distFromCenter = length(vWorldXZ);
    float coastMask = smoothstep(uIslandRadius, uIslandRadius + 2.4, distFromCenter);
    if (coastMask <= 0.005) discard;

    // Project onto corridor pointing toward the Full Moon (-11.2, -15.8)
    float along = dot(vWorldXZ, uMoonDir);
    vec2 perpDir = vec2(-uMoonDir.y, uMoonDir.x);
    float across = dot(vWorldXZ, perpDir);

    // Moonlight reflection corridor stretches from near shore toward horizon
    float alongMask = smoothstep(-2.0, 5.5, along) * (1.0 - smoothstep(18.0, 34.0, along));
    float corridorHalfWidth = mix(2.1, 3.8, clamp(along / 24.0, 0.0, 1.0));
    float corridorMask = exp(-(across * across) / (corridorHalfWidth * corridorHalfWidth));

    // Wave motion synchronized with Water mesh waves + fine specular wavelets
    float waveA = sin(vWorldXZ.x * 0.42 + uTime * 1.15) * cos(vWorldXZ.y * 0.36 - uTime * 0.9);
    float waveB = sin(vWorldXZ.x * 1.65 - uTime * 1.85 + vWorldXZ.y * 1.25);
    float waveC = cos(vWorldXZ.y * 2.4 + uTime * 1.4 - vWorldXZ.x * 0.9);

    float glintRaw = (waveA * 0.45 + waveB * 0.35 + waveC * 0.25);
    float glintThreshold = mix(0.24, 0.42, uIsFrost);
    float sparkles = smoothstep(glintThreshold, 0.82, glintRaw);
    float softSheen = 0.28 + 0.72 * sparkles;

    float alpha = uOpacity * coastMask * alongMask * corridorMask * softSheen;
    vec3 moonTint = mix(vec3(0.86, 0.93, 1.0), vec3(0.95, 0.96, 0.92), sparkles);
    gl_FragColor = vec4(moonTint, clamp(alpha, 0.0, 0.75));
  }
`;

function buildFoamPositions(seedPhrase: string, expansionProgress: number, segments: number): Float32Array {
  const arr = new Float32Array(segments * 2 * 3);
  for (let s = 0; s < segments; s += 1) {
    const angle = (s / segments) * Math.PI * 2;
    const rInner = getCoastRadiusAtAngle(angle, seedPhrase, expansionProgress) * 0.99;
    const rOuter = rInner + 0.58;
    const baseOff = s * 6;
    arr[baseOff] = Math.cos(angle) * rInner;
    arr[baseOff + 1] = 0.02;
    arr[baseOff + 2] = Math.sin(angle) * rInner;
    arr[baseOff + 3] = Math.cos(angle) * rOuter;
    arr[baseOff + 4] = 0.01;
    arr[baseOff + 5] = Math.sin(angle) * rOuter;
  }
  return arr;
}

export function Water({
  seedPhrase,
  biomeId,
  worldTime,
  isExpanded = false,
  expansionCinematicActive = false,
}: WaterProps) {
  const waterMeshRef = useRef<THREE.Mesh>(null);
  const foamRingRef = useRef<THREE.Mesh>(null);
  const shimmerMeshRef = useRef<THREE.Mesh>(null);
  const animProgressRef = useRef<number>(isExpanded && !expansionCinematicActive ? 1 : 0);
  const wasCinematicRef = useRef<boolean>(expansionCinematicActive);
  const needsFoamSyncRef = useRef<boolean>(false);

  // Subtle sculpted coastal shallow-water halo + sea surface + moon reflection sheet
  const {
    seaGeometry,
    shimmerGeometry,
    shimmerMaterial,
    foamGeometry,
    baseFoamPos,
    expFoamPos,
    iceFloes,
  } = useMemo(() => {
    const seaGeo = new THREE.PlaneGeometry(92, 92, 56, 56);
    seaGeo.rotateX(-Math.PI / 2);

    const shimGeo = new THREE.PlaneGeometry(76, 76, 1, 1);
    shimGeo.rotateX(-Math.PI / 2);

    const moonLen = Math.hypot(-11.2, -15.8);
    const shimMat = new THREE.ShaderMaterial({
      vertexShader: MOON_SHIMMER_VERTEX,
      fragmentShader: MOON_SHIMMER_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uMoonDir: { value: new THREE.Vector2(-11.2 / moonLen, -15.8 / moonLen) },
        uIslandRadius: { value: 5.5 },
        uIsFrost: { value: 0 },
      },
    });

    const segments = 72;
    const baseFoam = buildFoamPositions(seedPhrase, 0, segments);
    const expFoam = buildFoamPositions(seedPhrase, 1, segments);
    const initRatio = isExpanded && !expansionCinematicActive ? 1 : 0;
    const initFoam = new Float32Array(baseFoam.length);
    for (let i = 0; i < initFoam.length; i += 1) {
      initFoam[i] = baseFoam[i] + (expFoam[i] - baseFoam[i]) * initRatio;
    }

    const foamIndices: number[] = [];
    for (let s = 0; s < segments; s += 1) {
      const nextS = (s + 1) % segments;
      const a = s * 2;
      const b = s * 2 + 1;
      const c = nextS * 2;
      const d = nextS * 2 + 1;
      foamIndices.push(a, c, d);
      foamIndices.push(a, d, b);
    }
    const foamGeo = new THREE.BufferGeometry();
    foamGeo.setAttribute('position', new THREE.BufferAttribute(initFoam, 3));
    foamGeo.setIndex(foamIndices);
    foamGeo.computeVertexNormals();

    // Floating ice floes for Frost biome
    const floes: Array<{ pos: [number, number, number]; scale: [number, number, number]; rot: number }> = [
      { pos: [-7.8, 0.04, 3.6], scale: [1.4, 0.18, 1.1], rot: 0.4 },
      { pos: [9.4, 0.04, -3.6], scale: [1.6, 0.16, 1.2], rot: 1.2 },
      { pos: [5.4, 0.04, 7.2], scale: [1.1, 0.15, 0.9], rot: 2.1 },
      { pos: [-6.4, 0.04, -6.6], scale: [1.3, 0.17, 1.0], rot: 0.9 },
    ];

    return {
      seaGeometry: seaGeo,
      shimmerGeometry: shimGeo,
      shimmerMaterial: shimMat,
      foamGeometry: foamGeo,
      baseFoamPos: baseFoam,
      expFoamPos: expFoam,
      iceFloes: floes,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedPhrase]);

  useEffect(() => {
    if (expansionCinematicActive && !wasCinematicRef.current) {
      animProgressRef.current = 0;
      needsFoamSyncRef.current = true;
    } else if (!isExpanded) {
      animProgressRef.current = 0;
      needsFoamSyncRef.current = true;
    } else if (isExpanded && !expansionCinematicActive) {
      animProgressRef.current = 1;
      needsFoamSyncRef.current = true;
    }
    wasCinematicRef.current = expansionCinematicActive;
  }, [isExpanded, expansionCinematicActive]);

  useEffect(() => {
    return () => {
      seaGeometry.dispose();
      shimmerGeometry.dispose();
      shimmerMaterial.dispose();
      foamGeometry.dispose();
    };
  }, [seaGeometry, shimmerGeometry, shimmerMaterial, foamGeometry]);

  // Pre-store base X/Z positions once for zero-allocation wave animation
  const baseXZ = useMemo(() => {
    const pos = seaGeometry.attributes.position;
    const coords = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i += 1) {
      coords[i * 2] = pos.getX(i);
      coords[i * 2 + 1] = pos.getZ(i);
    }
    return coords;
  }, [seaGeometry]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (waterMeshRef.current && biomeId !== 'frost') {
      const pos = seaGeometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i += 1) {
        const x = baseXZ[i * 2];
        const z = baseXZ[i * 2 + 1];
        const wave =
          Math.sin(x * 0.42 + t * 1.15) * 0.055 +
          Math.cos(z * 0.36 - t * 0.9) * 0.045;
        pos.setY(i, wave);
      }
      pos.needsUpdate = true;
    }

    const target = isExpanded ? 1 : 0;
    const prev = animProgressRef.current;
    if (Math.abs(target - prev) > 0.0005 || needsFoamSyncRef.current) {
      let next = prev;
      if (expansionCinematicActive && target === 1) {
        next = Math.min(1, prev + delta / 1.8);
      } else {
        next = target;
      }
      animProgressRef.current = next;
      const eased = 1 - Math.pow(1 - next, 3);

      const foamPosAttr = foamGeometry.attributes.position as THREE.BufferAttribute;
      const foamArr = foamPosAttr.array as Float32Array;
      for (let i = 0; i < foamArr.length; i += 1) {
        foamArr[i] = baseFoamPos[i] + (expFoamPos[i] - baseFoamPos[i]) * eased;
      }
      foamPosAttr.needsUpdate = true;

      if (Math.abs(target - next) <= 0.0005) {
        animProgressRef.current = target;
        foamGeometry.computeBoundingSphere();
        needsFoamSyncRef.current = false;
      }
    }

    // Smoothly animate nocturnal moonlight ocean shimmer synced to waves
    const targetShimmer =
      worldTime === 'night'
        ? 0.85
        : worldTime === 'dawn'
          ? 0.16
          : worldTime === 'sunset'
            ? 0.14
            : 0;
    const opStep = 1 - Math.exp(-3.4 * delta);
    const nextShimOp =
      shimmerMaterial.uniforms.uOpacity.value +
      (targetShimmer - shimmerMaterial.uniforms.uOpacity.value) * opStep;

    shimmerMaterial.uniforms.uTime.value = t;
    shimmerMaterial.uniforms.uOpacity.value = nextShimOp;
    shimmerMaterial.uniforms.uIslandRadius.value = 5.4 + animProgressRef.current * 0.85;
    shimmerMaterial.uniforms.uIsFrost.value = biomeId === 'frost' ? 1 : 0;

    if (shimmerMeshRef.current) {
      shimmerMeshRef.current.visible = nextShimOp > 0.008;
    }

    if (foamRingRef.current) {
      const pulse = 1 + Math.sin(t * 1.6) * 0.014;
      foamRingRef.current.scale.set(pulse, 1, pulse);
    }
  });

  const waterTint = useMemo(() => {
    if (worldTime === 'night') {
      return biomeId === 'frost' ? '#3E5E6E' : '#1E404C';
    }
    if (worldTime === 'sunset') {
      return biomeId === 'arid' ? '#C78A5B' : '#588294';
    }
    if (biomeId === 'arid') return '#669EAB';
    if (biomeId === 'frost') return '#9ABBD0';
    return '#6BA8BF';
  }, [biomeId, worldTime]);

  return (
    <group>
      {/* Continuous Sea / Frozen Expanse */}
      <mesh ref={waterMeshRef} geometry={seaGeometry} position={[0, -0.05, 0]} receiveShadow>
        <meshStandardMaterial
          color={waterTint}
          roughness={biomeId === 'frost' ? 0.28 : 0.18}
          metalness={biomeId === 'frost' ? 0.08 : 0.22}
          transparent
          opacity={biomeId === 'frost' ? 0.92 : 0.88}
        />
      </mesh>

      {/* Shimmering Moonlight Reflection Path Across Ocean Waves */}
      <mesh
        ref={shimmerMeshRef}
        geometry={shimmerGeometry}
        material={shimmerMaterial}
        position={[0, 0.025, 0]}
        renderOrder={1}
      />

      {/* Subtle Coastal Wave / Ice Rim */}
      <mesh ref={foamRingRef} geometry={foamGeometry} position={[0, 0.01, 0]}>
        <meshStandardMaterial
          color={biomeId === 'frost' ? '#F5F2E9' : '#E9F2F5'}
          roughness={0.65}
          transparent
          opacity={biomeId === 'frost' ? 0.72 : 0.48}
        />
      </mesh>

      {/* Frost Ice Floes */}
      {biomeId === 'frost' &&
        iceFloes.map((floe, idx) => (
          <mesh
            key={idx}
            position={floe.pos}
            rotation={[0, floe.rot, 0]}
            scale={floe.scale}
            receiveShadow
          >
            <cylinderGeometry args={[0.9, 1.05, 1, 7]} />
            <meshStandardMaterial color="#F5F2E9" roughness={0.45} metalness={0.05} />
          </mesh>
        ))}
    </group>
  );
}
