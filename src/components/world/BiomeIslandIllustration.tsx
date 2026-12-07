import type { BiomeId } from '../../types';

interface BiomeIslandIllustrationProps {
  biomeId: BiomeId;
  className?: string;
}

export function BiomeIslandIllustration({
  biomeId,
  className = 'w-24 h-16 shrink-0',
}: BiomeIslandIllustrationProps) {
  if (biomeId === 'arid') {
    // Sculpted stepped sandstone mesa silhouette with emerald canyon oasis
    return (
      <svg
        viewBox="0 0 120 78"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={className}
      >
        <rect width="120" height="78" rx="10" fill="#F7D9BC" fillOpacity="0.45" />
        {/* Warm amber shallows */}
        <path
          d="M12 58 Q38 48 68 54 T110 56 Q104 68 62 69 Q20 68 12 58 Z"
          fill="#EAAB6F"
          fillOpacity="0.45"
        />
        {/* Sunlit sand bar */}
        <path
          d="M16 55 Q42 46 72 52 Q96 54 104 51 Q100 62 60 63 Q22 63 16 55 Z"
          fill="#F7D9BC"
          stroke="#704214"
          strokeWidth="1.4"
        />
        {/* Stepped sandstone mesa */}
        <path
          d="M24 53 L31 32 L54 30 L60 20 L84 22 L92 38 L98 52 Z"
          fill="#D9795B"
          stroke="#704214"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M55 30 L61 20 L83 22 L87 34 L55 34 Z"
          fill="#EAAB6F"
          stroke="#704214"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        {/* Sunken canyon oasis */}
        <ellipse cx="44" cy="49" rx="10" ry="4" fill="#6FAAC4" stroke="#52796F" strokeWidth="1" />
        {/* Palm / scrub clusters */}
        <circle cx="33" cy="46" r="4" fill="#2E8B57" />
        <circle cx="54" cy="47" r="3.5" fill="#8F9779" />
        <circle cx="76" cy="44" r="3" fill="#8F9779" />
      </svg>
    );
  }

  if (biomeId === 'frost') {
    // Jagged glacial alpine ridge & sheltered snow fjord
    return (
      <svg
        viewBox="0 0 120 78"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={className}
      >
        <rect width="120" height="78" rx="10" fill="#A9C7D8" fillOpacity="0.35" />
        {/* Pale tidewater cove */}
        <path
          d="M10 56 Q44 47 64 56 T110 54 Q102 68 58 68 Q18 68 10 56 Z"
          fill="#A9C7D8"
          fillOpacity="0.55"
        />
        {/* Glacial shelf shoreline */}
        <path
          d="M16 54 L34 48 L52 54 L76 47 L104 53 Q95 62 58 62 Q24 62 16 54 Z"
          fill="#E2DFD2"
          stroke="#52796F"
          strokeWidth="1.4"
        />
        {/* Jagged twin alpine peaks */}
        <path
          d="M22 53 L43 16 L60 40 L78 12 L100 52 Z"
          fill="#52796F"
          stroke="#01411C"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Crisp snow caps */}
        <path d="M35 30 L43 16 L51 28 L45 25 L41 31 Z" fill="#F5F2E9" />
        <path d="M69 28 L78 12 L88 29 L81 24 L75 29 Z" fill="#F5F2E9" />
        {/* Frosted evergreens & warm lantern cabin */}
        <path d="M27 51 L32 38 L37 51 Z" fill="#01411C" />
        <path d="M87 51 L92 39 L97 51 Z" fill="#01411C" />
        <rect x="57" y="45" width="9" height="7" rx="1" fill="#F5F2E9" stroke="#704214" strokeWidth="1" />
        <circle cx="61.5" cy="48.5" r="1.6" fill="#E1DE33" />
      </svg>
    );
  }

  // Verdant: Rolling mossy peninsula, pine grove, winding freshwater creek
  return (
    <svg
      viewBox="0 0 120 78"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect width="120" height="78" rx="10" fill="#C8D5B9" fillOpacity="0.4" />
      {/* Calm tidewater lagoon */}
      <path
        d="M10 56 Q40 48 64 53 T109 55 Q102 68 60 69 Q20 68 10 56 Z"
        fill="#A9C7D8"
        fillOpacity="0.6"
      />
      {/* Sandy meadow shore */}
      <path
        d="M16 54 Q38 44 62 47 Q88 50 103 52 Q96 63 59 63 Q22 63 16 54 Z"
        fill="#F7D9BC"
        stroke="#704214"
        strokeWidth="1.4"
      />
      {/* Rolling verdant meadow hills */}
      <path
        d="M20 53 C25 36, 45 28, 63 32 C79 36, 89 34, 100 51 C78 58, 38 58, 20 53 Z"
        fill="#8F9779"
        stroke="#01411C"
        strokeWidth="1.4"
      />
      <path
        d="M32 54 C42 39, 64 36, 86 52 C68 57, 46 57, 32 54 Z"
        fill="#2E8B57"
        stroke="#01411C"
        strokeWidth="1.2"
      />
      {/* Winding spring creek */}
      <path
        d="M54 32 Q62 41 55 55"
        stroke="#A9C7D8"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Layered pines */}
      <path d="M31 48 L38 26 L45 48 Z" fill="#01411C" />
      <path d="M74 47 L80 28 L86 47 Z" fill="#01411C" />
      <path d="M82 49 L87 35 L92 49 Z" fill="#2E8B57" />
    </svg>
  );
}
