import { BIOME_CATALOG } from '../../data';
import type { AtlasIslandSpec, WorldTimeOfDay } from '../../types';

interface AtlasIslandProps {
  island: AtlasIslandSpec;
  displayName: string;
  isHome: boolean;
  isSelected: boolean;
  isCharted: boolean;
  isNewlyDiscovered: boolean;
  worldTime: WorldTimeOfDay;
  onSelect: (island: AtlasIslandSpec) => void;
}

function getBiomeAtlasFill(island: AtlasIslandSpec, worldTime: WorldTimeOfDay) {
  const isNight = worldTime === 'night';
  if (island.biomeId === 'arid') {
    return {
      shallow: isNight ? '#4F7788' : '#8FC0CE',
      shore: isNight ? '#BD9A79' : '#F7D9BC',
      land: isNight ? '#B27C4E' : '#EAAB6F',
      ridge: '#D9795B',
      foliage: '#6F7C5B',
    };
  }
  if (island.biomeId === 'frost') {
    return {
      shallow: isNight ? '#4E7287' : '#9CC2D6',
      shore: isNight ? '#A4AFB6' : '#E2DFD2',
      land: isNight ? '#B8C5CE' : '#F5F2E9',
      ridge: '#8F9779',
      foliage: '#52796F',
    };
  }
  return {
    shallow: isNight ? '#3E6E74' : '#8EC7BE',
    shore: isNight ? '#BDA285' : '#F7D9BC',
    land: isNight ? '#607455' : '#8F9779',
    ridge: '#2E8B57',
    foliage: '#01411C',
  };
}

function IslandLandmarkArt({
  island,
  worldTime,
}: {
  island: AtlasIslandSpec;
  worldTime: WorldTimeOfDay;
}) {
  const lanternsLit = worldTime === 'sunset' || worldTime === 'night';
  const lanternGlow = lanternsLit ? 1 : 0.45;

  switch (island.landmarkKind) {
    case 'hearth':
      return (
        <g>
          {/* Cedar groves & central spring creek with subtle water shimmer */}
          <path
            d="M-8 -36 Q4 -12 -6 24"
            stroke="#7EB2C9"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M-8 -34 Q4 -12 -6 22"
            stroke="#F5F2E9"
            strokeWidth="1.6"
            strokeDasharray="4 6"
            fill="none"
            strokeLinecap="round"
            className="ws-water-shimmer"
          />
          <g className="ws-animate-sway">
            <path d="M-30 -14 L-21 -34 L-12 -14 Z" fill="#01411C" />
            <path d="M-20 -6 L-12 -22 L-4 -6 Z" fill="#2E8B57" />
          </g>
          <g className="ws-animate-sway">
            <path d="M18 -18 L25 -34 L32 -18 Z" fill="#2E8B57" />
            <path d="M26 -6 L33 -20 L40 -6 Z" fill="#01411C" />
          </g>
          {/* Hand-inked elevation hachures */}
          <path
            d="M-36 16 Q-22 22 -12 18"
            stroke="#704214"
            strokeOpacity="0.35"
            strokeWidth="1.2"
            fill="none"
          />
          {/* Rising Chimney Smoke Wisps */}
          <g pointerEvents="none" className="ws-smoke-rise">
            <circle cx="5" cy="-14" r="2.2" fill="#F5F2E9" fillOpacity="0.72" />
            <circle cx="7" cy="-21" r="2.8" fill="#F5F2E9" fillOpacity="0.52" />
          </g>
          {/* Timber Hearth */}
          <rect x="3" y="-11" width="3" height="6" fill="#704214" />
          <rect
            x="-10"
            y="-2"
            width="18"
            height="12"
            rx="1.5"
            fill="#F5F2E9"
            stroke="#704214"
            strokeWidth="1.2"
          />
          <path
            d="M-13 -2 L-1 -14 L11 -2 Z"
            fill="#D9795B"
            stroke="#704214"
            strokeWidth="1.2"
          />
          {lanternsLit && (
            <circle cx="-1" cy="5" r="7.5" fill="#E1DE33" fillOpacity="0.26" />
          )}
          <circle cx="-1" cy="5" r="2.4" fill="#E1DE33" fillOpacity={lanternGlow} />
        </g>
      );
    case 'orchard':
      return (
        <g>
          {/* Swaying terraced orchard canopies */}
          <g className="ws-animate-sway">
            <circle cx="-20" cy="-14" r="7.5" fill="#2E8B57" />
            <circle cx="-4" cy="-20" r="8.5" fill="#01411C" />
            <circle cx="15" cy="-13" r="7" fill="#2E8B57" />
            <circle cx="2" cy="-2" r="6" fill="#EAAB6F" />
            <circle cx="-14" cy="4" r="5" fill="#8F9779" />
          </g>
          {/* Hearth chimney smoke */}
          <g pointerEvents="none" className="ws-smoke-rise">
            <circle cx="33" cy="-5" r="2" fill="#F5F2E9" fillOpacity="0.65" />
            <circle cx="35" cy="-11" r="2.6" fill="#F5F2E9" fillOpacity="0.45" />
          </g>
          {/* Pier & boathouse */}
          <rect
            x="24"
            y="6"
            width="17"
            height="9"
            rx="1.5"
            fill="#7F5933"
            stroke="#704214"
            strokeWidth="1.1"
          />
          <path d="M22 6 L32.5 -1 L43 6 Z" fill="#D9795B" stroke="#704214" strokeWidth="1" />
          {lanternsLit && (
            <circle cx="32.5" cy="9" r="6" fill="#E1DE33" fillOpacity="0.32" />
          )}
        </g>
      );
    case 'mesa':
      return (
        <g>
          {/* Stepped sandstone canyon & shimmering emerald oasis */}
          <polygon
            points="-26,8 -12,-24 14,-26 26,8"
            fill="#D9795B"
            stroke="#704214"
            strokeWidth="1.2"
          />
          <polygon
            points="-15,-10 -6,-28 10,-28 17,-10"
            fill="#EAAB6F"
            stroke="#704214"
            strokeWidth="1"
          />
          <ellipse cx="-16" cy="16" rx="11" ry="5.5" fill="#6FAAC4" />
          <path
            d="M-23 16 Q-16 14 -9 16"
            stroke="#F5F2E9"
            strokeWidth="1.2"
            strokeDasharray="3 4"
            fill="none"
            className="ws-water-shimmer"
          />
          <circle cx="-27" cy="13" r="4.5" fill="#2E8B57" className="ws-animate-sway" />
          {lanternsLit && (
            <circle cx="8" cy="6" r="5.5" fill="#EAAB6F" fillOpacity="0.35" />
          )}
        </g>
      );
    case 'frostpeak':
      return (
        <g>
          {/* Twin snow peaks & harbor beacon */}
          <polygon
            points="-34,12 -14,-36 4,12"
            fill="#52796F"
            stroke="#01411C"
            strokeWidth="1.2"
          />
          <polygon points="-20,-22 -14,-36 -8,-22" fill="#F5F2E9" />
          <polygon
            points="-4,14 14,-30 34,14"
            fill="#8F9779"
            stroke="#01411C"
            strokeWidth="1.2"
          />
          <polygon points="8,-17 14,-30 20,-17" fill="#F5F2E9" />
          {/* Coastal Lighthouse Beacon */}
          <rect
            x="27"
            y="-9"
            width="7.5"
            height="17"
            fill="#F5F2E9"
            stroke="#704214"
            strokeWidth="1"
          />
          {lanternsLit && (
            <circle cx="30.8" cy="-11" r="11" fill="#E1DE33" fillOpacity="0.35" />
          )}
          <circle cx="30.8" cy="-11" r="3.5" fill="#E1DE33" />
        </g>
      );
    case 'atoll':
    default:
      return (
        <g>
          {/* Inner turquoise lagoon + reed rafts & shimmering water */}
          <ellipse cx="0" cy="4" rx="17" ry="12" fill="#7EB2C9" opacity="0.88" />
          <path
            d="M-11 4 Q0 0 11 4"
            stroke="#F5F2E9"
            strokeWidth="1.3"
            strokeDasharray="3 5"
            fill="none"
            className="ws-water-shimmer"
          />
          <rect
            x="-24"
            y="-12"
            width="12"
            height="7"
            rx="2"
            fill="#EAAB6F"
            stroke="#704214"
            strokeWidth="1"
          />
          <g className="ws-animate-sway">
            <circle cx="22" cy="-8" r="5" fill="#2E8B57" />
            <circle cx="32" cy="4" r="4.5" fill="#8F9779" />
          </g>
          {lanternsLit && (
            <circle cx="-18" cy="-9" r="5" fill="#E1DE33" fillOpacity="0.3" />
          )}
        </g>
      );
  }
}

export function AtlasIsland({
  island,
  displayName,
  isHome,
  isSelected,
  isCharted,
  isNewlyDiscovered,
  worldTime,
  onSelect,
}: AtlasIslandProps) {
  const fill = getBiomeAtlasFill(island, worldTime);

  return (
    <g
      data-island-node="true"
      transform={`translate(${island.x}, ${island.y})`}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(island);
      }}
      role="button"
      tabIndex={0}
      aria-label={`${displayName}, ${BIOME_CATALOG[island.biomeId].name} biome`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(island);
        }
      }}
      className="cursor-pointer focus:outline-none group"
    >
      {/* Discovery Celebration Halo for Newly Charted Island */}
      {isNewlyDiscovered && (
        <g pointerEvents="none">
          <path
            d={island.silhouettePath}
            transform="scale(1.36)"
            fill="none"
            stroke="#E1DE33"
            strokeWidth="3.2"
            strokeDasharray="8 6"
            strokeOpacity="0.85"
            className="ws-discovery-halo"
          />
          <circle cx="-54" cy="-42" r="4" fill="#E1DE33" opacity="0.9" />
          <circle cx="58" cy="-34" r="3" fill="#F5F2E9" opacity="0.9" />
        </g>
      )}

      {/* Outer Coastal Foam / Bathymetric Shallow Ring */}
      <path
        d={island.silhouettePath}
        transform="scale(1.24)"
        fill={fill.shallow}
        fillOpacity={isSelected ? 0.62 : 0.36}
        stroke={isSelected ? '#E1DE33' : '#F5F2E9'}
        strokeOpacity={isSelected ? 0.95 : 0.25}
        strokeWidth={isSelected ? 2.6 : 1.1}
        className="ws-coastal-foam"
      />

      {/* Secondary Tidewash Ring */}
      <path
        d={island.silhouettePath}
        transform="scale(1.1)"
        fill="none"
        stroke="#F5F2E9"
        strokeOpacity="0.34"
        strokeWidth="1.2"
      />

      {/* Hand-Painted Shoreline */}
      <path
        d={island.silhouettePath}
        fill={fill.shore}
        stroke={isSelected ? '#01411C' : '#704214'}
        strokeWidth={isSelected ? 2.8 : 1.8}
      />

      {/* Elevated Inner Terrain Mass */}
      <path
        d={island.innerPath}
        fill={fill.land}
        stroke={fill.ridge}
        strokeOpacity="0.48"
        strokeWidth="1.3"
      />

      {/* Illustrated Landmarks & Biome Details */}
      <IslandLandmarkArt island={island} worldTime={worldTime} />

      {/* Biome Weather Accent (Snow Flurry near Alder Frostpeak) */}
      {island.biomeId === 'frost' && (
        <g pointerEvents="none" opacity="0.72" className="ws-animate-float">
          <circle cx="-38" cy="-36" r="1.8" fill="#F5F2E9" />
          <circle cx="24" cy="-42" r="1.5" fill="#F5F2E9" />
          <circle cx="-12" cy="-48" r="1.6" fill="#F5F2E9" />
        </g>
      )}

      {/* Soft Horizon Mist on Uncharted Islands */}
      {!isCharted && (
        <g pointerEvents="none">
          <ellipse
            cx="-10"
            cy="-8"
            rx="46"
            ry="22"
            fill="#F5F2E9"
            fillOpacity="0.34"
          />
          <ellipse
            cx="14"
            cy="6"
            rx="34"
            ry="15"
            fill="#E2DFD2"
            fillOpacity="0.3"
          />
        </g>
      )}

      {/* Cartographic nameplate rendered via viewport-space smart label layer */}
    </g>
  );
}
