import { getClothingPalette } from '../../data';
import type { WorldEmblemId } from '../../types';

interface EmblemBadgeProps {
  emblemId: WorldEmblemId;
  clothingColorId?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-12 h-12',
} as const;

export function EmblemBadge({
  emblemId,
  clothingColorId = 'forest_green',
  size = 'md',
}: EmblemBadgeProps) {
  const palette = getClothingPalette(clothingColorId);
  const accent = palette.id === 'ivory' ? '#01411C' : palette.hex;

  return (
    <span
      className={`inline-flex items-center justify-center rounded-[10px] border border-[rgba(112,66,20,0.2)] bg-[#FAF8F2] shrink-0 ${SIZE_MAP[size]}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" fill="none" className="w-6 h-6">
        <circle cx="18" cy="18" r="15" fill={accent} fillOpacity="0.14" stroke={accent} strokeWidth="1.4" />

        {emblemId === 'sprout_leaf' && (
          <g stroke="#01411C" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 27 V14" />
            <path d="M18 19 C11 19, 10 12, 16 10 C19 13, 19 16, 18 19 Z" fill="#2E8B57" />
            <path d="M18 16 C25 16, 26 10, 21 8 C18 10, 18 13, 18 16 Z" fill="#8F9779" />
          </g>
        )}

        {emblemId === 'hearth_flame' && (
          <g stroke="#704214" strokeWidth="1.4" strokeLinejoin="round">
            <path d="M10 19 L18 11 L26 19" fill="#D9795B" />
            <rect x="12" y="19" width="12" height="8" rx="1.5" fill="#F5F2E9" />
            <path d="M18 21 C20 23, 20 25, 18 26 C16 25, 16 23, 18 21 Z" fill="#E1DE33" />
          </g>
        )}

        {emblemId === 'compass_star' && (
          <g>
            <path d="M18 7 L21 15 L29 18 L21 21 L18 29 L15 21 L7 18 L15 15 Z" fill="#EAAB6F" stroke="#704214" strokeWidth="1.2" />
            <circle cx="18" cy="18" r="2.2" fill="#01411C" />
          </g>
        )}

        {emblemId === 'wave_crescent' && (
          <g strokeLinecap="round">
            <path d="M8 18 Q13 13 18 18 T28 18" stroke="#52796F" strokeWidth="2.2" fill="none" />
            <path d="M9 23 Q14 18 19 23 T27 23" stroke="#A9C7D8" strokeWidth="2" fill="none" />
            <circle cx="18" cy="12" r="3" fill="#E1DE33" stroke="#704214" strokeWidth="1" />
          </g>
        )}

        {emblemId === 'pine_crown' && (
          <g stroke="#01411C" strokeWidth="1.2" strokeLinejoin="round">
            <path d="M18 8 L25 18 H11 Z" fill="#2E8B57" />
            <path d="M18 14 L27 25 H9 Z" fill="#01411C" />
            <rect x="16.5" y="25" width="3" height="4" fill="#704214" />
          </g>
        )}

        {emblemId === 'sun_terrace' && (
          <g>
            <circle cx="18" cy="13" r="4" fill="#E1DE33" stroke="#704214" strokeWidth="1.1" />
            <path d="M10 21 H26" stroke="#704214" strokeWidth="2" strokeLinecap="round" />
            <path d="M8 25 H28" stroke="#2E8B57" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </span>
  );
}
