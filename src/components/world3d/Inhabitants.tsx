import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  DEFAULT_ARCHITECT_APPEARANCE,
  getArchitectMetallicSpec,
  getClothingPalette,
} from '../../data';
import { getIslandSurfaceHeight } from '../../engine';
import type {
  ArchitectAppearance,
  ArchitectHeadgearId,
  BiomeId,
  SettlerActivityPlan,
  SettlerApprovalPulse,
  WorldTimeOfDay,
} from '../../types';
import { getCoastRadiusAtAngle } from './islandMath';

interface InhabitantsProps {
  seedPhrase: string;
  biomeId: BiomeId;
  worldTime: WorldTimeOfDay;
  clothingColorId?: string;
  architect?: ArchitectAppearance;
  plans?: SettlerActivityPlan[];
  approvalPulse?: SettlerApprovalPulse | null;
  showArchitect?: boolean;
  isExpanded?: boolean;
  onCollectGoldDeposit?: (depositId: string) => void;
}

const DEFAULT_PLANS: SettlerActivityPlan[] = [
  { id: 'def-1', role: 'steward', homeX: 0.4, homeZ: 0.45, workX: 0.2, workZ: 0.3, radius: 1.25, speed: 0.3, phase: 0.2 },
  { id: 'def-2', role: 'forager', homeX: -0.5, homeZ: -0.3, workX: -1.4, workZ: -0.7, radius: 1.1, speed: 0.28, phase: 1.8 },
  { id: 'def-3', role: 'builder', homeX: 0.6, homeZ: -0.4, workX: 1.5, workZ: -0.8, radius: 1.0, speed: 0.29, phase: 3.4 },
  { id: 'def-4', role: 'steward', homeX: -0.35, homeZ: 0.55, workX: -0.6, workZ: 1.4, radius: 1.15, speed: 0.25, phase: 4.9 },
];

function createCheckmarkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 96, 96);

    ctx.beginPath();
    ctx.arc(48, 48, 36, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(225, 222, 51, 0.26)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(48, 48, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#2E8B57';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#F5F2E9';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(34, 49);
    ctx.lineTo(44, 59);
    ctx.lineTo(63, 38);
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#F5F2E9';
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function smoothstep01(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

function ArchitectHeadgear3D({
  headgearId,
  metalColor,
  metalHighlight,
  trimHex,
}: {
  headgearId: ArchitectHeadgearId;
  metalColor: string;
  metalHighlight: string;
  trimHex: string;
}) {
  switch (headgearId) {
    case 'golden_leaf_circlet':
    case 'silver_leaf_circlet': {
      const leafHex = headgearId === 'golden_leaf_circlet' ? '#E4BD4A' : '#DCE5EC';
      return (
        <group position={[0, 0.448, 0]}>
          <mesh rotation={[Math.PI / 2 - 0.14, 0, 0]} castShadow>
            <torusGeometry args={[0.066, 0.008, 6, 16]} />
            <meshStandardMaterial color={leafHex} metalness={0.55} roughness={0.28} />
          </mesh>
          {[-0.06, -0.032, 0.032, 0.06].map((lx, i) => (
            <mesh
              key={i}
              position={[lx, 0.018, 0.036 - Math.abs(lx) * 0.25]}
              rotation={[0.25, 0, lx < 0 ? 0.55 : -0.55]}
              castShadow
            >
              <coneGeometry args={[0.012, 0.032, 5]} />
              <meshStandardMaterial color={leafHex} metalness={0.5} roughness={0.32} />
            </mesh>
          ))}
        </group>
      );
    }

    case 'small_crown':
      return (
        <group position={[0, 0.446, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.064, 0.009, 6, 16]} />
            <meshStandardMaterial color={metalColor} metalness={0.58} roughness={0.26} />
          </mesh>
          {[0, -0.95, 0.95].map((ang, i) => (
            <mesh
              key={i}
              position={[Math.sin(ang) * 0.062, 0.024, Math.cos(ang) * 0.062]}
              castShadow
            >
              <coneGeometry args={[0.014, 0.04, 5]} />
              <meshStandardMaterial color={metalHighlight} metalness={0.62} roughness={0.24} />
            </mesh>
          ))}
        </group>
      );

    case 'jeweled_headband':
      return (
        <group position={[0, 0.446, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.067, 0.069, 0.022, 14]} />
            <meshStandardMaterial color={trimHex} roughness={0.76} />
          </mesh>
          <mesh position={[0, 0, 0.068]} castShadow>
            <octahedronGeometry args={[0.016, 0]} />
            <meshStandardMaterial color="#2E8B57" emissive="#2E8B57" emissiveIntensity={0.25} roughness={0.2} />
          </mesh>
        </group>
      );

    case 'nature_crown':
      return (
        <group position={[0, 0.448, 0]}>
          <mesh rotation={[Math.PI / 2 - 0.1, 0, 0]} castShadow>
            <torusGeometry args={[0.067, 0.011, 6, 14]} />
            <meshStandardMaterial color="#2E8B57" roughness={0.82} />
          </mesh>
          {[-0.048, 0, 0.048].map((bx, i) => (
            <mesh key={i} position={[bx, 0.018, 0.052 - Math.abs(bx) * 0.25]} castShadow>
              <sphereGeometry args={[0.012, 7, 7]} />
              <meshStandardMaterial color={metalHighlight} roughness={0.42} />
            </mesh>
          ))}
        </group>
      );

    case 'ceremonial_headpiece':
      return (
        <group position={[0, 0.448, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.066, 0.009, 6, 16]} />
            <meshStandardMaterial color={metalColor} metalness={0.55} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.016, 0.012]} castShadow>
            <torusGeometry args={[0.062, 0.0085, 6, 14, Math.PI]} />
            <meshStandardMaterial color={metalHighlight} metalness={0.6} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.058, 0.018]} castShadow>
            <octahedronGeometry args={[0.016, 0]} />
            <meshStandardMaterial color={metalHighlight} metalness={0.62} roughness={0.24} />
          </mesh>
        </group>
      );

    case 'simple_headband':
      return (
        <group position={[0, 0.445, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.067, 0.069, 0.02, 14]} />
            <meshStandardMaterial color="#F5F2E9" roughness={0.85} />
          </mesh>
          <mesh position={[0.056, 0, 0.036]} castShadow>
            <sphereGeometry args={[0.011, 6, 6]} />
            <meshStandardMaterial color={metalColor} metalness={0.52} roughness={0.3} />
          </mesh>
        </group>
      );

    case 'simple_circlet':
    default:
      return (
        <group position={[0, 0.448, 0]}>
          <mesh rotation={[Math.PI / 2 - 0.12, 0, 0]} castShadow>
            <torusGeometry args={[0.066, 0.0085, 6, 16]} />
            <meshStandardMaterial color={metalColor} metalness={0.56} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.01, 0.065]} castShadow>
            <octahedronGeometry args={[0.013, 0]} />
            <meshStandardMaterial color={metalHighlight} metalness={0.6} roughness={0.25} />
          </mesh>
        </group>
      );
  }
}

export function Inhabitants({
  seedPhrase,
  biomeId,
  worldTime,
  clothingColorId = 'forest_green',
  architect = DEFAULT_ARCHITECT_APPEARANCE,
  plans,
  approvalPulse = null,
  showArchitect = true,
  isExpanded = false,
  onCollectGoldDeposit,
}: InhabitantsProps) {
  const groupRefs = useRef<Array<THREE.Group | null>>([]);
  const leftArmRefs = useRef<Array<THREE.Group | null>>([]);
  const rightArmRefs = useRef<Array<THREE.Group | null>>([]);
  const goldNuggetRefs = useRef<Array<THREE.Mesh | null>>([]);
  const checkSpriteRefs = useRef<Array<THREE.Sprite | null>>([]);
  const architectSparkleRef = useRef<THREE.Mesh>(null);
  const architectGroupRef = useRef<THREE.Group>(null);
  const completedGoldCycleRef = useRef<Record<string, number>>({});

  const palette = useMemo(() => getClothingPalette(clothingColorId), [clothingColorId]);
  const metal = useMemo(
    () => getArchitectMetallicSpec(architect.metallicDetail),
    [architect.metallicDetail]
  );
  const checkmarkTexture = useMemo(() => createCheckmarkTexture(), []);

  useEffect(() => {
    return () => {
      checkmarkTexture.dispose();
    };
  }, [checkmarkTexture]);

  const activePlans = plans && plans.length > 0 ? plans : DEFAULT_PLANS;
  const archAnchorX = architect.homeAnchorXZ?.x ?? 0.72;
  const archAnchorZ = architect.homeAnchorXZ?.z ?? 0.64;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const nowMs = Date.now();

    const isNight = worldTime === 'night';
    const isSunset = worldTime === 'sunset';
    const isDawn = worldTime === 'dawn';

    const workBlend = isNight ? 0.08 : isSunset ? 0.25 : isDawn ? 0.72 : 1.0;
    const speedFactor = isNight ? 0.14 : isSunset ? 0.62 : isDawn ? 0.85 : 1.0;

    // Anchor The Architect steadily beside the first established home building
    if (architectGroupRef.current) {
      const archY = getIslandSurfaceHeight(
        archAnchorX,
        archAnchorZ,
        seedPhrase,
        biomeId,
        isExpanded ? 1 : 0
      );
      architectGroupRef.current.position.set(archAnchorX, archY, archAnchorZ);
      // Face gently outward toward the island commons / gathering villagers
      architectGroupRef.current.rotation.y = Math.atan2(-archAnchorX * 0.25 + 0.25, 0.85);
    }
    if (architectSparkleRef.current) {
      architectSparkleRef.current.rotation.y = t * 1.4;
      architectSparkleRef.current.position.y = 0.6 + Math.sin(t * 2.6) * 0.02;
    }

    const pulseAgeSec = approvalPulse
      ? (nowMs - approvalPulse.triggeredAtMs) / 1000
      : -1;
    const isPulsing = pulseAgeSec >= 0 && pulseAgeSec < 3.9;

    activePlans.forEach((plan, idx) => {
      const grp = groupRefs.current[idx];
      if (!grp) return;

      const hasGoldTask =
        !isNight &&
        !isPulsing &&
        Boolean(plan.goldDepositId) &&
        plan.goldTargetX !== undefined &&
        plan.goldTargetZ !== undefined;

      let walkX = plan.homeX;
      let walkZ = plan.homeZ;
      let walkRotY = 0;
      let isMiningMotion = false;
      let carryingGold = false;

      if (hasGoldTask && plan.goldTargetX !== undefined && plan.goldTargetZ !== undefined) {
        // 16s living gold mining loop: walk to deposit -> mine -> carry nugget back -> deposit
        const cycleDur = 16;
        const shiftedT = t + plan.phase * 1.1;
        const cycleIdx = Math.floor(shiftedT / cycleDur);
        const u = (shiftedT % cycleDur) / cycleDur;

        // Stand slightly beside the rock outcrop so villager never clips into it
        const dirToHomeX = plan.homeX - plan.goldTargetX;
        const dirToHomeZ = plan.homeZ - plan.goldTargetZ;
        const distHome = Math.max(0.01, Math.hypot(dirToHomeX, dirToHomeZ));
        const mineStandX = plan.goldTargetX + (dirToHomeX / distHome) * 0.38;
        const mineStandZ = plan.goldTargetZ + (dirToHomeZ / distHome) * 0.38;

        if (u < 0.32) {
          const prog = smoothstep01(u / 0.32);
          walkX = THREE.MathUtils.lerp(plan.homeX, mineStandX, prog);
          walkZ = THREE.MathUtils.lerp(plan.homeZ, mineStandZ, prog);
          walkRotY = Math.atan2(mineStandX - plan.homeX, mineStandZ - plan.homeZ);
        } else if (u < 0.54) {
          walkX = mineStandX;
          walkZ = mineStandZ;
          walkRotY = Math.atan2(plan.goldTargetX - mineStandX, plan.goldTargetZ - mineStandZ);
          isMiningMotion = true;
        } else if (u < 0.88) {
          const prog = smoothstep01((u - 0.54) / 0.34);
          walkX = THREE.MathUtils.lerp(mineStandX, plan.homeX, prog);
          walkZ = THREE.MathUtils.lerp(mineStandZ, plan.homeZ, prog);
          walkRotY = Math.atan2(plan.homeX - mineStandX, plan.homeZ - mineStandZ);
          carryingGold = true;
        } else {
          walkX = plan.homeX;
          walkZ = plan.homeZ;
          walkRotY = Math.atan2(-plan.homeX, -plan.homeZ);

          if (plan.goldDepositId && onCollectGoldDeposit) {
            const key = `${plan.id}:${plan.goldDepositId}`;
            if (completedGoldCycleRef.current[key] !== cycleIdx) {
              completedGoldCycleRef.current[key] = cycleIdx;
              onCollectGoldDeposit(plan.goldDepositId);
            }
          }
        }
      } else {
        const angle = t * plan.speed * speedFactor + plan.phase;
        const centerX = THREE.MathUtils.lerp(plan.homeX, plan.workX, workBlend);
        const centerZ = THREE.MathUtils.lerp(plan.homeZ, plan.workZ, workBlend);
        const orbitR = plan.radius * (isNight ? 0.2 : isSunset ? 0.48 : 1.0);

        walkX = centerX + Math.cos(angle) * orbitR;
        walkZ = centerZ + Math.sin(angle) * orbitR;

        const dx = -Math.sin(angle) * orbitR;
        const dz = Math.cos(angle) * orbitR;
        walkRotY =
          !isNight && Math.hypot(dx, dz) > 0.001
            ? Math.atan2(dx, dz)
            : Math.atan2(-walkX, -walkZ);
      }

      const radialAngle = Math.atan2(walkZ, walkX);
      const safeMaxR =
        getCoastRadiusAtAngle(radialAngle, seedPhrase, isExpanded ? 1 : 0) * 0.78;
      const dist = Math.hypot(walkX, walkZ);
      if (dist > safeMaxR && dist > 0.001) {
        const scale = safeMaxR / dist;
        walkX *= scale;
        walkZ *= scale;
      }

      let gatherWeight = 0;
      let raiseWeight = 0;
      let checkWeight = 0;

      if (isPulsing) {
        const localT = pulseAgeSec - idx * 0.13;
        if (localT > 0 && localT < 3.6) {
          const enterW = smoothstep01(localT / 0.55);
          const exitW = 1 - smoothstep01((localT - 2.65) / 0.85);
          gatherWeight = Math.min(enterW, exitW);

          const armIn = smoothstep01((localT - 0.35) / 0.35);
          const armOut = 1 - smoothstep01((localT - 2.35) / 0.55);
          raiseWeight = Math.max(0, Math.min(armIn, armOut));

          const chkIn = smoothstep01((localT - 0.55) / 0.25);
          const chkOut = 1 - smoothstep01((localT - 2.3) / 0.45);
          checkWeight = Math.max(0, Math.min(chkIn, chkOut));
        }
      }

      // Compute gathering ring slot around Architect's hearth anchor (well clear of Architect)
      const ringAngle = (idx / Math.max(1, activePlans.length)) * Math.PI * 2 + 0.55;
      const ringRadius = 0.85 + (idx % 2) * 0.28;
      const gatherX = archAnchorX + Math.cos(ringAngle) * ringRadius;
      const gatherZ = archAnchorZ + Math.sin(ringAngle) * ringRadius;

      const x = THREE.MathUtils.lerp(walkX, gatherX, gatherWeight);
      const z = THREE.MathUtils.lerp(walkZ, gatherZ, gatherWeight);
      const y = getIslandSurfaceHeight(x, z, seedPhrase, biomeId, isExpanded ? 1 : 0);

      const walkBob = isNight
        ? Math.sin(t * 1.6 + plan.phase) * 0.01
        : isMiningMotion
          ? Math.abs(Math.sin(t * 9.5)) * 0.018
          : Math.abs(Math.sin(t * 7.2 * speedFactor + plan.phase)) * 0.032;
      const celebrateHop =
        raiseWeight > 0.05
          ? Math.abs(Math.sin(t * 8.5 + idx * 0.7)) * 0.045 * raiseWeight
          : 0;
      const bob = THREE.MathUtils.lerp(walkBob, celebrateHop, gatherWeight);

      grp.position.set(x, y + bob, z);

      const faceArchitectRotY = Math.atan2(archAnchorX - x, archAnchorZ - z);
      let deltaAngle = faceArchitectRotY - walkRotY;
      while (deltaAngle > Math.PI) deltaAngle -= Math.PI * 2;
      while (deltaAngle < -Math.PI) deltaAngle += Math.PI * 2;
      grp.rotation.y = walkRotY + deltaAngle * gatherWeight;

      const leftArm = leftArmRefs.current[idx];
      const rightArm = rightArmRefs.current[idx];
      const armWave = Math.sin(t * 7.5 + idx) * 0.12 * raiseWeight;
      if (leftArm) {
        if (carryingGold && !isPulsing) {
          leftArm.rotation.z = -0.38;
        } else {
          leftArm.rotation.z = THREE.MathUtils.lerp(-0.18, 2.38 + armWave, raiseWeight);
        }
      }
      if (rightArm) {
        if (isMiningMotion && !isPulsing) {
          rightArm.rotation.z = 0.65 + Math.sin(t * 9.5) * 0.65;
        } else if (carryingGold && !isPulsing) {
          rightArm.rotation.z = 0.38;
        } else {
          rightArm.rotation.z = THREE.MathUtils.lerp(0.18, -2.38 - armWave, raiseWeight);
        }
      }

      const nuggetMesh = goldNuggetRefs.current[idx];
      if (nuggetMesh) {
        nuggetMesh.visible = carryingGold && !isPulsing;
        if (nuggetMesh.visible) {
          nuggetMesh.rotation.y = t * 2.2;
        }
      }

      const sprite = checkSpriteRefs.current[idx];
      if (sprite) {
        if (checkWeight > 0.02) {
          sprite.visible = true;
          const popScale =
            0.22 * checkWeight + Math.sin(Math.min(Math.PI, checkWeight * Math.PI)) * 0.035;
          sprite.scale.set(popScale, popScale, 1);
          sprite.position.y = 0.55 + Math.sin(t * 4.5 + idx) * 0.018;
          (sprite.material as THREE.SpriteMaterial).opacity = Math.min(1, checkWeight * 1.15);
        } else {
          sprite.visible = false;
        }
      }
    });
  });

  return (
    <group>
      {/* The Architect — Distinctive Leader Outfit, Outer Mantle, Metallic Trim & Headgear */}
      {showArchitect && (
        <group ref={architectGroupRef}>
          {/* Long Tailored Coat / Robe */}
          <mesh position={[0, 0.17, 0]} castShadow>
            <coneGeometry args={[0.115, 0.34, 10]} />
            <meshStandardMaterial color={palette.hex} roughness={0.82} />
          </mesh>

          {/* Subtle Metallic Hem Trim */}
          <mesh position={[0, 0.025, 0]} castShadow>
            <cylinderGeometry args={[0.111, 0.116, 0.024, 10]} />
            <meshStandardMaterial color={metal.primaryHex} metalness={0.48} roughness={0.34} />
          </mesh>

          {/* Recognizable Outer Mantle / Cape Draped Across Back & Shoulders */}
          <mesh position={[0, 0.185, -0.018]} castShadow>
            <cylinderGeometry
              args={[0.072, 0.132, 0.31, 10, 1, false, Math.PI * 0.44, Math.PI * 1.12]}
            />
            <meshStandardMaterial
              color={palette.trimHex}
              roughness={0.88}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0.315, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.068, 0.018, 6, 12]} />
            <meshStandardMaterial color={palette.trimHex} roughness={0.86} />
          </mesh>
          {/* Metallic Mantle Clasp */}
          <mesh position={[0, 0.318, 0.074]} castShadow>
            <boxGeometry args={[0.032, 0.024, 0.016]} />
            <meshStandardMaterial color={metal.primaryHex} metalness={0.56} roughness={0.28} />
          </mesh>

          {/* Decorative Leather Belt & Metallic Clasp */}
          <mesh position={[0, 0.195, 0]} castShadow>
            <cylinderGeometry args={[0.078, 0.085, 0.032, 10]} />
            <meshStandardMaterial color="#5C3A1E" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.195, 0.082]} castShadow>
            <boxGeometry args={[0.034, 0.026, 0.016]} />
            <meshStandardMaterial color={metal.primaryHex} metalness={0.58} roughness={0.28} />
          </mesh>

          {/* Draped Left & Right Sleeves With Metallic Cuffs */}
          <group position={[-0.084, 0.27, 0.01]} rotation={[0, 0, 0.24]}>
            <mesh position={[0, -0.055, 0]} castShadow>
              <coneGeometry args={[0.032, 0.13, 8]} />
              <meshStandardMaterial color={palette.hex} roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.108, 0]} castShadow>
              <cylinderGeometry args={[0.028, 0.031, 0.018, 8]} />
              <meshStandardMaterial color={metal.primaryHex} metalness={0.5} roughness={0.32} />
            </mesh>
            <mesh position={[0, -0.125, 0]}>
              <sphereGeometry args={[0.019, 7, 7]} />
              <meshStandardMaterial color="#F7D9BC" roughness={0.75} />
            </mesh>
          </group>

          <group position={[0.084, 0.27, 0.01]} rotation={[0, 0, -0.24]}>
            <mesh position={[0, -0.055, 0]} castShadow>
              <coneGeometry args={[0.032, 0.13, 8]} />
              <meshStandardMaterial color={palette.hex} roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.108, 0]} castShadow>
              <cylinderGeometry args={[0.028, 0.031, 0.018, 8]} />
              <meshStandardMaterial color={metal.primaryHex} metalness={0.5} roughness={0.32} />
            </mesh>
            <mesh position={[0, -0.125, 0]}>
              <sphereGeometry args={[0.019, 7, 7]} />
              <meshStandardMaterial color="#F7D9BC" roughness={0.75} />
            </mesh>
          </group>

          {/* Head */}
          <mesh position={[0, 0.392, 0]} castShadow>
            <sphereGeometry args={[0.072, 10, 8]} />
            <meshStandardMaterial color="#F7D9BC" roughness={0.74} />
          </mesh>
          {/* Hair Cap */}
          <mesh position={[0, 0.432, -0.004]} castShadow>
            <sphereGeometry args={[0.065, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color="#4A3422" roughness={0.88} />
          </mesh>

          {/* Fitted Customizable 3D Headgear */}
          <ArchitectHeadgear3D
            headgearId={architect.headgearId}
            metalColor={metal.primaryHex}
            metalHighlight={metal.highlightHex}
            trimHex={palette.trimHex}
          />

          {/* Surveyor Staff With Metallic Finial */}
          <mesh position={[0.128, 0.24, 0.048]} castShadow>
            <cylinderGeometry args={[0.013, 0.013, 0.47, 6]} />
            <meshStandardMaterial color="#704214" roughness={0.86} />
          </mesh>
          <mesh position={[0.128, 0.485, 0.048]} castShadow>
            <octahedronGeometry args={[0.024, 0]} />
            <meshStandardMaterial color={metal.highlightHex} metalness={0.58} roughness={0.25} />
          </mesh>

          {/* Subtle Guiding Architect Star Above Head (Never Touches Headgear) */}
          <mesh ref={architectSparkleRef} position={[0, 0.6, 0]}>
            <octahedronGeometry args={[0.036, 0]} />
            <meshStandardMaterial
              color={metal.highlightHex}
              emissive={metal.primaryHex}
              emissiveIntensity={1.15}
              roughness={0.25}
            />
          </mesh>
        </group>
      )}

      {/* Living Island Settlers */}
      {activePlans.map((plan, idx) => (
        <group
          key={plan.id}
          ref={(el) => {
            groupRefs.current[idx] = el;
          }}
        >
          <mesh position={[0, 0.14, 0]} castShadow>
            <coneGeometry args={[0.095, 0.25, 8]} />
            <meshStandardMaterial color={palette.hex} roughness={0.84} />
          </mesh>
          <mesh position={[0, 0.23, 0]} castShadow>
            <cylinderGeometry args={[0.052, 0.064, 0.045, 8]} />
            <meshStandardMaterial color={palette.trimHex} roughness={0.86} />
          </mesh>
          <group
            position={[-0.07, 0.22, 0]}
            ref={(el) => {
              leftArmRefs.current[idx] = el;
            }}
          >
            <mesh position={[0, -0.055, 0]} castShadow>
              <cylinderGeometry args={[0.016, 0.014, 0.11, 6]} />
              <meshStandardMaterial color={palette.hex} roughness={0.85} />
            </mesh>
            <mesh position={[0, -0.11, 0]}>
              <sphereGeometry args={[0.018, 6, 6]} />
              <meshStandardMaterial color="#F7D9BC" roughness={0.76} />
            </mesh>
          </group>
          <group
            position={[0.07, 0.22, 0]}
            ref={(el) => {
              rightArmRefs.current[idx] = el;
            }}
          >
            <mesh position={[0, -0.055, 0]} castShadow>
              <cylinderGeometry args={[0.016, 0.014, 0.11, 6]} />
              <meshStandardMaterial color={palette.hex} roughness={0.85} />
            </mesh>
            <mesh position={[0, -0.11, 0]}>
              <sphereGeometry args={[0.018, 6, 6]} />
              <meshStandardMaterial color="#F7D9BC" roughness={0.76} />
            </mesh>
          </group>

          {/* Visible Gold Nugget Carried During Gold Mining Return */}
          <mesh
            ref={(el) => {
              goldNuggetRefs.current[idx] = el;
            }}
            position={[0, 0.19, 0.125]}
            visible={false}
            castShadow
          >
            <octahedronGeometry args={[0.045, 0]} />
            <meshStandardMaterial
              color="#EBC854"
              metalness={0.82}
              roughness={0.22}
              emissive="#A67617"
              emissiveIntensity={0.25}
            />
          </mesh>

          <mesh position={[0, 0.3, 0]} castShadow>
            <sphereGeometry args={[0.065, 10, 8]} />
            <meshStandardMaterial color="#F7D9BC" roughness={0.75} />
          </mesh>

          {plan.role === 'farmer' ? (
            <mesh position={[0, 0.355, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.1, 0.025, 10]} />
              <meshStandardMaterial color="#EAAB6F" roughness={0.88} />
            </mesh>
          ) : plan.role === 'forager' ? (
            <mesh position={[0, 0.17, -0.075]} castShadow>
              <boxGeometry args={[0.085, 0.11, 0.065]} />
              <meshStandardMaterial color="#704214" roughness={0.9} />
            </mesh>
          ) : plan.role === 'builder' ? (
            <mesh position={[0.08, 0.19, 0.04]} rotation={[0.3, 0, -0.2]} castShadow>
              <cylinderGeometry args={[0.014, 0.014, 0.24, 5]} />
              <meshStandardMaterial color="#7F5933" roughness={0.9} />
            </mesh>
          ) : plan.role === 'explorer' ? (
            <group>
              <mesh position={[0, 0.34, 0]} castShadow>
                <sphereGeometry args={[0.058, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                <meshStandardMaterial color="#52796F" roughness={0.86} />
              </mesh>
              <mesh position={[0.08, 0.2, 0.05]}>
                <sphereGeometry args={[0.024, 6, 6]} />
                <meshStandardMaterial
                  color="#A9C7D8"
                  emissive="#A9C7D8"
                  emissiveIntensity={worldTime === 'night' ? 1.2 : 0.35}
                />
              </mesh>
            </group>
          ) : (
            <group>
              <mesh position={[0, 0.34, 0]} castShadow>
                <sphereGeometry args={[0.058, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                <meshStandardMaterial color="#4A3422" roughness={0.88} />
              </mesh>
              {(worldTime === 'sunset' || worldTime === 'night') && (
                <mesh position={[-0.08, 0.19, 0.06]}>
                  <sphereGeometry args={[0.028, 6, 6]} />
                  <meshStandardMaterial
                    color="#E1DE33"
                    emissive="#F7B552"
                    emissiveIntensity={worldTime === 'night' ? 1.8 : 1.1}
                  />
                </mesh>
              )}
            </group>
          )}

          <sprite
            ref={(el) => {
              checkSpriteRefs.current[idx] = el;
            }}
            position={[0, 0.55, 0]}
            visible={false}
          >
            <spriteMaterial
              map={checkmarkTexture}
              transparent
              depthWrite={false}
              opacity={0}
            />
          </sprite>
        </group>
      ))}
    </group>
  );
}
