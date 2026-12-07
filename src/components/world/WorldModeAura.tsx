import { getClothingPalette, getWorldModeSpec } from '../../data';
import type { WorldMode } from '../../types';

interface WorldModeAuraProps {
  worldMode: WorldMode;
  clothingColorId: string;
}

function getAuraStyle(worldMode: WorldMode) {
  switch (worldMode) {
    case 'peaceful':
      return {
        ringColor: '#E1DE33',
        trailColor: '#2E8B57',
        glowColor: '#F7D9BC',
        caption: 'Serene golden shimmer surrounds your settlers — calm pace and gentle abundance.',
      };
    case 'challenge':
      return {
        ringColor: '#EAAB6F',
        trailColor: '#D9795B',
        glowColor: '#E1DE33',
        caption: 'Focused ember-gold aura surrounds your settlers — resolute spirit in lean seasons.',
      };
    case 'standard':
    default:
      return {
        ringColor: '#E1DE33',
        trailColor: '#EAAB6F',
        glowColor: '#F7D9BC',
        caption: 'Balanced sunlit energy orbits your settlers — steady stewardship day by day.',
      };
  }
}

export function WorldModeAura({ worldMode, clothingColorId }: WorldModeAuraProps) {
  const palette = getClothingPalette(clothingColorId);
  const modeSpec = getWorldModeSpec(worldMode);
  const aura = getAuraStyle(worldMode);

  return (
    <div
      key={worldMode}
      className="ws-aura-enter rounded-[14px] border border-[rgba(112,66,20,0.2)] bg-[#F5F2E9] p-3.5 sm:p-4 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#01411C] font-ui">
          Settler Mode Resonance · {modeSpec.name}
        </span>
        <span className="text-[11px] text-[#704214] font-medium">
          Visual Aura Preview
        </span>
      </div>

      <div className="rounded-[12px] border border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] p-2.5 flex items-center justify-center overflow-hidden">
        <svg
          viewBox="0 0 280 124"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={`Settlers surrounded by a gentle golden ${modeSpec.name} mode aura`}
          className="w-full max-w-[280px] h-auto"
        >
          <defs>
            <radialGradient id={`ws-mode-glow-${worldMode}`} cx="50%" cy="54%" r="48%">
              <stop offset="0%" stopColor={aura.ringColor} stopOpacity="0.34" />
              <stop offset="55%" stopColor={aura.glowColor} stopOpacity="0.16" />
              <stop offset="100%" stopColor={aura.ringColor} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft Ground & Golden Ambient Halo */}
          <ellipse cx="140" cy="68" rx="116" ry="50" fill={`url(#ws-mode-glow-${worldMode})`} />
          <path d="M36 96 H244" stroke="#8F9779" strokeWidth="2" strokeLinecap="round" />

          {/* Orbiting Soft Golden Energy Rings & Swirling Trails (Behind/Around Settlers, Never Covering Faces) */}
          <g className="ws-aura-orbit" style={{ transformOrigin: '140px 64px' }}>
            <ellipse
              cx="140"
              cy="64"
              rx="102"
              ry="38"
              stroke={aura.ringColor}
              strokeOpacity="0.62"
              strokeWidth="1.6"
              strokeDasharray="10 8"
            />
            <circle cx="42" cy="54" r="3" fill={aura.ringColor} />
            <circle cx="238" cy="74" r="2.6" fill={aura.trailColor} />
            <circle cx="140" cy="26" r="2.2" fill="#E1DE33" />
          </g>

          <g className="ws-aura-orbit-reverse" style={{ transformOrigin: '140px 64px' }}>
            <ellipse
              cx="140"
              cy="64"
              rx="88"
              ry="30"
              stroke={aura.trailColor}
              strokeOpacity="0.48"
              strokeWidth="1.3"
              strokeDasharray="6 11"
            />
            <circle cx="62" cy="84" r="2.2" fill="#F5F2E9" stroke={aura.ringColor} strokeWidth="0.9" />
            <circle cx="218" cy="42" r="2.5" fill={aura.ringColor} />
          </g>

          {/* Gentle Sparkles Along Outer Perimeter */}
          <g className="ws-seed-sparkle" style={{ transformOrigin: '52px 32px' }}>
            <path d="M52 25 L53.4 29.6 L58 31 L53.4 32.4 L52 37 L50.6 32.4 L46 31 L50.6 29.6 Z" fill={aura.ringColor} />
          </g>
          <g className="ws-seed-sparkle" style={{ transformOrigin: '226px 28px', animationDelay: '0.8s' }}>
            <path d="M226 22 L227.2 25.8 L231 27 L227.2 28.2 L226 32 L224.8 28.2 L221 27 L224.8 25.8 Z" fill={aura.trailColor} />
          </g>
          <g className="ws-seed-sparkle" style={{ transformOrigin: '234px 92px', animationDelay: '1.4s' }}>
            <circle cx="234" cy="92" r="2.2" fill="#E1DE33" />
          </g>

          {/* Settlers Standing Calmly Inside the Aura */}
          {/* Settler 1 */}
          <g transform="translate(82, 26)">
            <circle cx="0" cy="14" r="8.5" fill="#F7D9BC" stroke="#704214" strokeWidth="1.2" />
            <path d="M-12 9 H12 L7.5 2 H-7.5 Z" fill="#EAAB6F" stroke="#704214" strokeWidth="1" />
            <path d="M-11 66 L-7.5 24 H7.5 L11 66 Z" fill={palette.hex} stroke={palette.trimHex} strokeWidth="1.4" />
            <line x1="14" y1="22" x2="14" y2="66" stroke="#704214" strokeWidth="1.8" />
          </g>

          {/* Settler 2 (Center) */}
          <g transform="translate(140, 22)">
            <circle cx="0" cy="14" r="9" fill="#F7D9BC" stroke="#704214" strokeWidth="1.2" />
            <path d="M-8.5 12 C-8.5 4, 8.5 4, 8.5 12 C5.5 8, -5.5 8, -8.5 12 Z" fill="#4A3422" />
            <path d="M-14 70 L-8.5 24 H8.5 L14 70 Z" fill={palette.hex} stroke={palette.trimHex} strokeWidth="1.4" />
            <path d="M-8.5 25 L0 35 L8.5 25" stroke="#F5F2E9" strokeWidth="1.7" fill="none" />
          </g>

          {/* Settler 3 */}
          <g transform="translate(198, 27)">
            <circle cx="0" cy="14" r="8.5" fill="#F7D9BC" stroke="#704214" strokeWidth="1.2" />
            <path d="M-8.5 11 C-7.5 3, 7.5 3, 8.5 11 Z" fill="#704214" />
            <path d="M-11 65 L-7.5 24 H7.5 L11 65 Z" fill={palette.hex} stroke={palette.trimHex} strokeWidth="1.4" />
            <rect x="6.5" y="29" width="7.5" height="15" rx="2" fill="#7F5933" stroke="#704214" strokeWidth="1" />
          </g>
        </svg>
      </div>

      <p className="text-[11px] text-[#3B352C] leading-snug">{aura.caption}</p>
    </div>
  );
}
