import {
  getArchitectHeadgearSpec,
  getArchitectMetallicSpec,
  getClothingPalette,
} from '../../data';
import type { ArchitectHeadgearId, ArchitectMetallicDetail } from '../../types';
import { cn } from '../../utilities';

interface ArchitectIconProps {
  clothingColorId?: string;
  metallicDetail?: ArchitectMetallicDetail;
  headgearId?: ArchitectHeadgearId;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showAura?: boolean;
}

const SIZE_CLASSES = {
  xs: 'w-5 h-5',
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
} as const;

export function ArchitectHeadgearSvg({
  headgearId = 'simple_circlet',
  metallicDetail = 'gold',
  trimHex = '#01411C',
}: {
  headgearId?: ArchitectHeadgearId;
  metallicDetail?: ArchitectMetallicDetail;
  trimHex?: string;
}) {
  const metal = getArchitectMetallicSpec(metallicDetail);

  switch (headgearId) {
    case 'golden_leaf_circlet': {
      const gold = '#DFB643';
      const goldHi = '#F4DF83';
      return (
        <g>
          <path
            d="M23.5 23.6 Q32 25.4 40.5 23.6"
            stroke={gold}
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M24.2 23.2 C22.5 20.4, 24.4 18.6, 26.8 21.4 Z" fill={goldHi} stroke="#704214" strokeWidth="0.7" />
          <path d="M28.2 23.7 C27.2 20.6, 29.4 19.3, 30.8 22.3 Z" fill={gold} stroke="#704214" strokeWidth="0.7" />
          <path d="M39.8 23.2 C41.5 20.4, 39.6 18.6, 37.2 21.4 Z" fill={goldHi} stroke="#704214" strokeWidth="0.7" />
          <path d="M35.8 23.7 C36.8 20.6, 34.6 19.3, 33.2 22.3 Z" fill={gold} stroke="#704214" strokeWidth="0.7" />
          <circle cx="32" cy="23.4" r="1.4" fill={goldHi} stroke="#704214" strokeWidth="0.6" />
        </g>
      );
    }

    case 'silver_leaf_circlet': {
      const silver = '#C7D2DA';
      const silverHi = '#F2F6F9';
      return (
        <g>
          <path
            d="M23.5 23.6 Q32 25.4 40.5 23.6"
            stroke={silver}
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M24.2 23.2 C22.4 20.3, 24.6 18.5, 26.8 21.4 Z" fill={silverHi} stroke="#465460" strokeWidth="0.7" />
          <path d="M28.4 23.7 C27.4 20.6, 29.6 19.4, 30.9 22.4 Z" fill={silver} stroke="#465460" strokeWidth="0.7" />
          <path d="M39.8 23.2 C41.6 20.3, 39.4 18.5, 37.2 21.4 Z" fill={silverHi} stroke="#465460" strokeWidth="0.7" />
          <path d="M35.6 23.7 C36.6 20.6, 34.4 19.4, 33.1 22.4 Z" fill={silver} stroke="#465460" strokeWidth="0.7" />
          <circle cx="32" cy="23.4" r="1.4" fill="#A9C7D8" stroke="#465460" strokeWidth="0.6" />
        </g>
      );
    }

    case 'small_crown':
      return (
        <g>
          <path
            d="M24.5 23.4 L25.6 18.8 L29.2 21.4 L32 17.5 L34.8 21.4 L38.4 18.8 L39.5 23.4 Z"
            fill={metal.primaryHex}
            stroke={metal.strokeHex}
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
          <path
            d="M24.5 23.4 Q32 25 39.5 23.4"
            stroke={metal.highlightHex}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="32" cy="21.5" r="1.1" fill="#2E8B57" />
        </g>
      );

    case 'jeweled_headband':
      return (
        <g>
          <path
            d="M23.8 23.2 Q32 25.4 40.2 23.2 L39.8 20.8 Q32 22.6 24.2 20.8 Z"
            fill={trimHex}
            stroke={metal.strokeHex}
            strokeWidth="0.85"
          />
          <path
            d="M24.6 22.1 Q32 23.8 39.4 22.1"
            stroke={metal.primaryHex}
            strokeWidth="1"
            strokeDasharray="2 2"
            fill="none"
          />
          <polygon
            points="32,20.3 34.2,22.4 32,24.5 29.8,22.4"
            fill="#2E8B57"
            stroke={metal.highlightHex}
            strokeWidth="0.9"
          />
        </g>
      );

    case 'nature_crown':
      return (
        <g>
          <path
            d="M23.5 23.4 Q32 25.2 40.5 23.4"
            stroke="#52796F"
            strokeWidth="2.3"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M25.5 22.8 C23.6 19.6, 26.2 18.4, 27.6 21.5 Z" fill="#2E8B57" stroke="#01411C" strokeWidth="0.7" />
          <path d="M38.5 22.8 C40.4 19.6, 37.8 18.4, 36.4 21.5 Z" fill="#2E8B57" stroke="#01411C" strokeWidth="0.7" />
          <path d="M30.5 22.2 C29.5 18.8, 32.5 18.2, 33.4 22.2 Z" fill="#8F9779" stroke="#01411C" strokeWidth="0.7" />
          <circle cx="28.4" cy="22.8" r="1.35" fill={metal.highlightHex} stroke={metal.strokeHex} strokeWidth="0.6" />
          <circle cx="35.6" cy="22.8" r="1.35" fill={metal.highlightHex} stroke={metal.strokeHex} strokeWidth="0.6" />
          <circle cx="32" cy="20.6" r="1.3" fill="#F7D9BC" stroke="#704214" strokeWidth="0.6" />
        </g>
      );

    case 'ceremonial_headpiece':
      return (
        <g>
          <path
            d="M23.4 23.6 C24.6 16.8, 39.4 16.8, 40.6 23.6"
            stroke={metal.primaryHex}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M24 23.5 Q32 25.2 40 23.5"
            stroke={metal.primaryHex}
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
          />
          <polygon
            points="32,16.2 34.4,20.2 32,23.2 29.6,20.2"
            fill={metal.highlightHex}
            stroke={metal.strokeHex}
            strokeWidth="0.85"
          />
        </g>
      );

    case 'simple_headband':
      return (
        <g>
          <path
            d="M24 23.2 Q32 25.1 40 23.2 L39.7 21.1 Q32 22.8 24.3 21.1 Z"
            fill="#F5F2E9"
            stroke="#704214"
            strokeWidth="0.85"
          />
          <circle
            cx="37.4"
            cy="22.2"
            r="1.35"
            fill={metal.primaryHex}
            stroke={metal.strokeHex}
            strokeWidth="0.65"
          />
        </g>
      );

    case 'simple_circlet':
    default:
      return (
        <g>
          <path
            d="M23.8 23.4 Q32 25.3 40.2 23.4"
            stroke={metal.primaryHex}
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M25.5 23.8 Q32 25 38.5 23.8"
            stroke={metal.highlightHex}
            strokeWidth="0.9"
            strokeLinecap="round"
            fill="none"
          />
          <polygon
            points="32,20.8 33.7,22.9 32,24.8 30.3,22.9"
            fill={metal.highlightHex}
            stroke={metal.strokeHex}
            strokeWidth="0.75"
          />
        </g>
      );
  }
}

export function ArchitectIcon({
  clothingColorId = 'forest_green',
  metallicDetail = 'gold',
  headgearId = 'simple_circlet',
  size = 'md',
  className,
  showAura = true,
}: ArchitectIconProps) {
  const palette = getClothingPalette(clothingColorId);
  const metal = getArchitectMetallicSpec(metallicDetail);
  const headgearSpec = getArchitectHeadgearSpec(headgearId);

  return (
    <svg
      viewBox="0 0 64 76"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`The Architect wearing ${palette.label} coat, ${metal.label} trim, and ${headgearSpec.label}`}
      className={cn(SIZE_CLASSES[size], 'shrink-0', className)}
    >
      {/* Subtle Guiding Aura Behind Silhouette */}
      {showAura && (
        <g aria-hidden="true">
          <circle cx="32" cy="44" r="24" fill={metal.primaryHex} fillOpacity="0.14" />
          <circle
            cx="32"
            cy="44"
            r="22"
            stroke={metal.primaryHex}
            strokeOpacity="0.48"
            strokeWidth="1.1"
            strokeDasharray="3 4"
          />
        </g>
      )}

      {/* Subtle Floating Architect Sparkle Above Head (Clear of Headgear) */}
      <g className="ws-seed-sparkle" style={{ transformOrigin: '32px 8.5px' }}>
        <circle cx="32" cy="8.5" r="5.5" fill={metal.highlightHex} fillOpacity="0.3" />
        <path
          d="M32 2.2 L33.7 6.8 L38.3 8.5 L33.7 10.2 L32 14.8 L30.3 10.2 L25.7 8.5 L30.3 6.8 Z"
          fill={metal.highlightHex}
          stroke={metal.strokeHex}
          strokeWidth="0.85"
          strokeLinejoin="round"
        />
      </g>

      {/* Outer Shoulder Cape / Mantle Layer Behind Long Coat */}
      <path
        d="M21 36.5 L13.5 64.5 L23 66.5 L41 66.5 L50.5 64.5 L43 36.5 Q32 34 21 36.5 Z"
        fill={palette.trimHex}
        stroke={metal.strokeHex}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Wide Draped Sleeves & Cuffs */}
      <path
        d="M22.5 37 L15.5 51.5 L21.2 53 L25.5 41.5 Z"
        fill={palette.hex}
        stroke={metal.strokeHex}
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path d="M16.2 50.2 L20.8 51.6" stroke={metal.primaryHex} strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="17.8" cy="53.6" r="2.1" fill="#F7D9BC" stroke="#704214" strokeWidth="0.8" />

      <path
        d="M41.5 37 L48.5 51.5 L42.8 53 L38.5 41.5 Z"
        fill={palette.hex}
        stroke={metal.strokeHex}
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path d="M47.8 50.2 L43.2 51.6" stroke={metal.primaryHex} strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="46.2" cy="53.6" r="2.1" fill="#F7D9BC" stroke="#704214" strokeWidth="0.8" />

      {/* Long Tailored Architect Coat / Robe */}
      <path
        d="M20 68 L23.5 36.5 H40.5 L44 68 Q32 69.8 20 68 Z"
        fill={palette.hex}
        stroke={metal.strokeHex}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />

      {/* Vertical Coat Opening & Subtle Metallic Embroidery */}
      <line x1="32" y1="45" x2="32" y2="68" stroke={palette.trimHex} strokeWidth="1.3" />
      <line
        x1="29.6"
        y1="47.5"
        x2="29.1"
        y2="65.5"
        stroke={metal.primaryHex}
        strokeWidth="0.95"
        strokeDasharray="2 2.5"
      />
      <line
        x1="34.4"
        y1="47.5"
        x2="34.9"
        y2="65.5"
        stroke={metal.primaryHex}
        strokeWidth="0.95"
        strokeDasharray="2 2.5"
      />

      {/* Hem Trim */}
      <path
        d="M21 65.2 Q32 66.8 43 65.2"
        stroke={metal.primaryHex}
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Mantle Shoulder Yoke & Metallic Clasp */}
      <path
        d="M23.4 37 Q32 42.5 40.6 37"
        stroke="#F5F2E9"
        strokeWidth="2.1"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="27.2" cy="39.5" r="1.45" fill={metal.primaryHex} stroke={metal.strokeHex} strokeWidth="0.6" />
      <circle cx="36.8" cy="39.5" r="1.45" fill={metal.primaryHex} stroke={metal.strokeHex} strokeWidth="0.6" />

      {/* Decorative Leather Belt/Sash & Metallic Clasp */}
      <path
        d="M22.2 46.8 Q32 48.8 41.8 46.8 L41.4 49.8 Q32 51.8 22.6 49.8 Z"
        fill="#5C3A1E"
        stroke="#3A220E"
        strokeWidth="0.85"
      />
      <rect
        x="29.6"
        y="46.8"
        width="4.8"
        height="3.6"
        rx="0.9"
        fill={metal.primaryHex}
        stroke={metal.strokeHex}
        strokeWidth="0.75"
      />

      {/* Head & Hair (Eyes Clear Below Headgear) */}
      <circle
        cx="32"
        cy="28"
        r="7.6"
        fill="#F7D9BC"
        stroke="#704214"
        strokeWidth="1.2"
      />
      <path
        d="M24.4 26.8 C25 20.3, 39 20.3, 39.6 26.8 C36.6 23.6, 27.4 23.6, 24.4 26.8 Z"
        fill="#4A3422"
      />
      {/* Friendly Eyes */}
      <circle cx="29.5" cy="28.6" r="0.9" fill="#3B2514" />
      <circle cx="34.5" cy="28.6" r="0.9" fill="#3B2514" />

      {/* Fitted Customizable Headgear */}
      <ArchitectHeadgearSvg
        headgearId={headgearId}
        metallicDetail={metallicDetail}
        trimHex={palette.trimHex}
      />

      {/* Guiding Surveyor Staff & Metallic Finial */}
      <line
        x1="49.5"
        y1="26"
        x2="49.5"
        y2="68"
        stroke="#704214"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle
        cx="49.5"
        cy="24.5"
        r="2.7"
        fill={metal.highlightHex}
        stroke={metal.strokeHex}
        strokeWidth="0.95"
      />
    </svg>
  );
}

/**
 * Compact crisp icon tailored specifically for sidebar and mobile nav tabs.
 */
export function ArchitectNavIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('w-4 h-4 shrink-0', className)}
    >
      {/* Floating Sparkle Above Head */}
      <path
        d="M12 1.8 L12.9 4.1 L15.2 5 L12.9 5.9 L12 8.2 L11.1 5.9 L8.8 5 L11.1 4.1 Z"
        fill="#E1DE33"
        stroke="currentColor"
        strokeWidth="0.7"
      />
      {/* Head */}
      <circle cx="12" cy="11.2" r="2.6" stroke="currentColor" strokeWidth="1.6" />
      {/* Cape & Coat Silhouette */}
      <path
        d="M5.8 21.2 L8.2 14.5 H15.8 L18.2 21.2 Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <line x1="9.5" y1="17.8" x2="14.5" y2="17.8" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}
