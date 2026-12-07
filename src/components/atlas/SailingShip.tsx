import { evaluateQuadraticBezier, type ActiveVesselPlan } from '../../engine';
import type { WorldTimeOfDay } from '../../types';

interface SailingShipProps {
  vessel: ActiveVesselPlan;
  progress: number;
  worldTime: WorldTimeOfDay;
}

export function SailingShip({
  vessel,
  progress,
  worldTime,
}: SailingShipProps) {
  const rawPhase = (progress * vessel.speed * 10 + vessel.phaseOffset) % 2;
  const forward = rawPhase <= 1;
  const t = vessel.pingPong ? (forward ? rawPhase : 2 - rawPhase) : rawPhase % 1;

  const sample = evaluateQuadraticBezier(
    vessel.route.start,
    vessel.route.control,
    vessel.route.end,
    t
  );

  // Flip sail orientation horizontally when sailing westward, keep slight wave rock
  const headingFlip = forward ? 1 : -1;
  const tilt = Math.sin(progress * 2.1 + vessel.phaseOffset * 8) * 3.2;
  const lanternLit = worldTime === 'sunset' || worldTime === 'night';

  return (
    <g
      transform={`translate(${sample.x.toFixed(2)}, ${sample.y.toFixed(2)}) rotate(${tilt.toFixed(2)}) scale(${headingFlip}, 1)`}
      pointerEvents="none"
      aria-label={vessel.label}
    >
      {/* Subtle Water Wake */}
      <path
        d="M-18 5 Q-10 8 -4 5 M-14 8 Q-8 10 -3 8"
        stroke="#F5F2E9"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
      {/* Wooden Skiff Hull */}
      <path
        d="M-11 2 Q0 9 11 2 L8 -2 H-8 Z"
        fill="#704214"
        stroke="#4A2B0C"
        strokeWidth="0.9"
      />
      {/* Mast */}
      <line x1="0" y1="-2" x2="0" y2="-16" stroke="#F5F2E9" strokeWidth="1.5" />
      {/* Cream Canvas Sail */}
      <path
        d="M0 -15 Q9 -10 10 -5 L0 -4 Z"
        fill="#F5F2E9"
        stroke="#704214"
        strokeWidth="0.7"
      />
      {/* Pennant */}
      <path d="M0 -16 L5 -14.5 L0 -13 Z" fill="#D9795B" />
      {/* Bow Lantern */}
      {lanternLit && (
        <circle cx="-7" cy="-1" r="6" fill="#E1DE33" fillOpacity="0.34" />
      )}
      <circle cx="-7" cy="-1" r="2.1" fill="#E1DE33" />
    </g>
  );
}
