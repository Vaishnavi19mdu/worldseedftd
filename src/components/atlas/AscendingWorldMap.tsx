import type { AtlasMilestone, BiomeId, WorldState } from '../../types';
import { cn } from '../../utilities';

interface AscendingWorldMapProps {
  world: WorldState;
  milestones: AtlasMilestone[];
  selectedMilestoneId: string;
  onSelectMilestone: (milestone: AtlasMilestone) => void;
}

function getAtlasPalette(biomeId: BiomeId) {
  switch (biomeId) {
    case 'arid':
      return {
        sea: '#88B4C2',
        seaDeep: '#52796F',
        shore: '#F7D9BC',
        landLower: '#EAAB6F',
        landMid: '#D9795B',
        landUpper: '#C47755',
        river: '#6FAAC4',
        treePrimary: '#8F9779',
        treeDeep: '#704214',
        fog: '#F7E9D7',
      };
    case 'frost':
      return {
        sea: '#A9C7D8',
        seaDeep: '#52796F',
        shore: '#E2DFD2',
        landLower: '#F5F2E9',
        landMid: '#E2DFD2',
        landUpper: '#C8D5B9',
        river: '#A9C7D8',
        treePrimary: '#52796F',
        treeDeep: '#01411C',
        fog: '#F5F2E9',
      };
    case 'verdant':
    default:
      return {
        sea: '#A9C7D8',
        seaDeep: '#52796F',
        shore: '#F7D9BC',
        landLower: '#C8D5B9',
        landMid: '#8F9779',
        landUpper: '#52796F',
        river: '#7EB2C9',
        treePrimary: '#2E8B57',
        treeDeep: '#01411C',
        fog: '#F5F2E9',
      };
  }
}

export function AscendingWorldMap({
  world,
  milestones,
  selectedMilestoneId,
  onSelectMilestone,
}: AscendingWorldMapProps) {
  const pal = getAtlasPalette(world.biomeId);

  const hasHearth = world.buildings.some((b) => b.blueprintId === 'timber_hearth');
  const hasGarden = world.buildings.some(
    (b) => b.blueprintId === 'small_farm' || b.blueprintId === 'terraced_garden'
  );
  const hasQuarry = world.buildings.some((b) => b.blueprintId === 'quarry_cairn');
  const hasBoathouse = world.buildings.some((b) => b.blueprintId === 'reed_boathouse');
  const hasBeacon = world.buildings.some((b) => b.blueprintId === 'watch_lantern');

  return (
    <div className="relative rounded-[16px] border border-[rgba(112,66,20,0.22)] bg-[#F5F2E9] shadow-[0_4px_20px_rgba(3,0,1,0.06)] overflow-hidden">
      {/* Atlas Parchment Header Strip */}
      <div className="px-5 py-3.5 border-b border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium text-[#52796F] font-ui">
            Illustrated Cartography · South Shore to Northern Crest
          </p>
          <h2 className="font-display text-lg font-semibold text-[#030001]">
            Atlas of {world.name}
          </h2>
        </div>
        <span className="text-xs text-[#704214] font-ui tabular-nums">
          Scroll &amp; tap markers
        </span>
      </div>

      {/* Vertical 2D Illustrated Atlas Canvas */}
      <div className="w-full overflow-hidden bg-[#F5F2E9]">
        <svg
          viewBox="0 0 560 920"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`2D ascending illustrated map of ${world.name}`}
        >
          <defs>
            <linearGradient id="ws-atlas-sky-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pal.fog} stopOpacity="0.92" />
              <stop offset="28%" stopColor={pal.fog} stopOpacity="0.45" />
              <stop offset="52%" stopColor={pal.fog} stopOpacity="0" />
            </linearGradient>
            <linearGradient id="ws-atlas-sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pal.sea} stopOpacity="0.5" />
              <stop offset="100%" stopColor={pal.seaDeep} stopOpacity="0.65" />
            </linearGradient>
          </defs>

          {/* Parchment Sea Background */}
          <rect width="560" height="920" fill="#F5F2E9" />
          <rect y="730" width="560" height="190" fill="url(#ws-atlas-sea)" />

          {/* Subtle Latitude Grid Lines */}
          {[180, 360, 540, 720].map((lineY) => (
            <line
              key={lineY}
              x1="24"
              y1={lineY}
              x2="536"
              y2={lineY}
              stroke="#704214"
              strokeOpacity="0.09"
              strokeDasharray="4 6"
            />
          ))}

          {/* Compass Rose (Top-Left Corner of Map) */}
          <g transform="translate(66, 68)" opacity="0.82">
            <circle cx="0" cy="0" r="24" fill="#FAF8F2" stroke="#704214" strokeWidth="1.2" />
            <path d="M0 -20 L5 -4 L0 -8 L-5 -4 Z" fill="#01411C" />
            <path d="M0 20 L4 4 L0 8 L-4 4 Z" fill="#7F5933" />
            <path d="M-20 0 L-4 -4 L-8 0 L-4 4 Z" fill="#7F5933" />
            <path d="M20 0 L4 -4 L8 0 L4 4 Z" fill="#7F5933" />
            <text
              x="0"
              y="-27"
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="#704214"
              fontFamily="Fraunces, Georgia, serif"
            >
              N
            </text>
          </g>

          {/* Upper Unexplored Highland Mass */}
          <path
            d="M84 350 C70 250, 128 120, 248 88 C362 58, 455 130, 474 252 C486 330, 455 415, 420 450 L118 455 C95 420, 88 380, 84 350 Z"
            fill={pal.landUpper}
            fillOpacity="0.48"
            stroke="#704214"
            strokeOpacity="0.3"
            strokeWidth="1.5"
          />

          {/* Mid-Island Meadow & Forest Plateau */}
          <path
            d="M72 645 C54 550, 85 415, 165 375 C245 335, 360 342, 430 398 C490 446, 505 568, 472 662 C448 730, 115 735, 72 645 Z"
            fill={pal.landMid}
            fillOpacity="0.58"
            stroke="#704214"
            strokeOpacity="0.4"
            strokeWidth="1.75"
          />

          {/* Lower Settled Shoreline & Cove */}
          <path
            d="M52 795 C44 730, 85 655, 170 638 C258 620, 378 632, 446 680 C498 716, 514 785, 470 822 C410 868, 325 842, 265 852 C192 864, 72 862, 52 795 Z"
            fill={pal.shore}
            stroke="#704214"
            strokeWidth="2"
          />

          {/* Fertile Lower Meadow */}
          <path
            d="M95 775 C92 715, 148 668, 240 658 C332 648, 412 678, 434 736 C448 776, 396 812, 305 808 C215 804, 98 815, 95 775 Z"
            fill={pal.landLower}
            stroke="#01411C"
            strokeOpacity="0.28"
            strokeWidth="1.5"
          />

          {/* Coastal Surf Ripples */}
          <path
            d="M42 848 C128 874, 212 872, 286 864 C368 855, 442 876, 516 842"
            fill="none"
            stroke="#F5F2E9"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.78"
          />
          <path
            d="M78 885 C180 904, 340 902, 478 878"
            fill="none"
            stroke="#F5F2E9"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.55"
          />

          {/* Winding River / Creek Flowing Southward to the Cove */}
          <path
            d="M398 250 C362 325, 315 368, 295 445 C276 520, 292 562, 230 620 C175 672, 165 745, 152 835"
            fill="none"
            stroke={pal.river}
            strokeWidth="18"
            strokeLinecap="round"
            opacity="0.82"
          />
          <path
            d="M398 250 C362 325, 315 368, 295 445 C276 520, 292 562, 230 620 C175 672, 165 745, 152 835"
            fill="none"
            stroke="#F5F2E9"
            strokeWidth="2"
            strokeDasharray="10 14"
            strokeLinecap="round"
            opacity="0.65"
          />

          {/* Timber Bridge Across the River */}
          <g transform="translate(274, 558) rotate(-28)">
            <rect x="-22" y="-8" width="44" height="16" rx="3" fill="#7F5933" stroke="#704214" strokeWidth="1.5" />
            <line x1="-14" y1="-8" x2="-14" y2="8" stroke="#F7D9BC" strokeWidth="1.2" />
            <line x1="0" y1="-8" x2="0" y2="8" stroke="#F7D9BC" strokeWidth="1.2" />
            <line x1="14" y1="-8" x2="14" y2="8" stroke="#F7D9BC" strokeWidth="1.2" />
          </g>

          {/* Settled Footpath Climbing Upward (Solid for Explored, Dotted for Uncharted) */}
          <path
            d="M245 812 C242 778, 250 755, 292 722 C332 690, 344 668, 298 625 C254 585, 265 552, 296 512 C328 470, 310 432, 268 415"
            fill="none"
            stroke="#7F5933"
            strokeWidth="5"
            strokeLinecap="round"
            strokeOpacity="0.62"
          />
          <path
            d="M268 415 C244 374, 296 340, 322 298 C346 258, 286 205, 262 145"
            fill="none"
            stroke="#704214"
            strokeWidth="3"
            strokeDasharray="6 8"
            strokeLinecap="round"
            strokeOpacity="0.55"
          />

          {/* Hand-Illustrated 2D Forest Groves */}
          {[
            [122, 690, 1],
            [144, 670, 0.85],
            [106, 650, 0.9],
            [132, 530, 1.05],
            [164, 505, 0.92],
            [115, 488, 0.86],
            [415, 622, 1.0],
            [438, 600, 0.88],
            [426, 560, 0.95],
            [405, 435, 1.05],
            [435, 412, 0.9],
            [180, 345, 0.92],
            [208, 328, 0.84],
          ].map(([tx, ty, sc], idx) => (
            <g key={idx} transform={`translate(${tx}, ${ty}) scale(${sc})`}>
              <rect x="-2.5" y="0" width="5" height="9" fill="#704214" />
              <path d="M0 -24 L13 2 H-13 Z" fill={idx % 2 === 0 ? pal.treeDeep : pal.treePrimary} />
              <path d="M0 -34 L10 -12 H-10 Z" fill={pal.treePrimary} />
            </g>
          ))}

          {/* Landing Skiff on the Starting Cove */}
          <g transform="translate(225, 838) rotate(-10)">
            <path d="M-16 0 Q0 10 16 0 L12 -5 H-12 Z" fill="#7F5933" stroke="#704214" strokeWidth="1.2" />
            <line x1="0" y1="-5" x2="0" y2="-18" stroke="#704214" strokeWidth="1.5" />
            <path d="M0 -18 L11 -10 L0 -8 Z" fill="#F5F2E9" stroke="#704214" strokeWidth="1" />
          </g>

          {/* Truthful Placed Structures Drawn on the Map */}
          {hasHearth ? (
            <g transform="translate(245, 745)">
              <rect x="-15" y="-10" width="30" height="20" rx="2" fill="#F5F2E9" stroke="#704214" strokeWidth="1.5" />
              <path d="M-19 -9 L0 -25 L19 -9 Z" fill="#D9795B" stroke="#704214" strokeWidth="1.5" />
              <rect x="-4" y="0" width="8" height="10" fill="#7F5933" />
            </g>
          ) : (
            <g transform="translate(245, 745)">
              <circle cx="0" cy="0" r="7" fill="#EAAB6F" stroke="#704214" strokeWidth="1.2" />
              <circle cx="0" cy="0" r="3" fill="#E1DE33" />
            </g>
          )}

          {hasGarden && (
            <g transform="translate(196, 605)">
              <rect x="-18" y="-10" width="36" height="20" rx="3" fill="#8F9779" stroke="#01411C" strokeWidth="1.3" />
              <line x1="-12" y1="-4" x2="12" y2="-4" stroke="#2E8B57" strokeWidth="3" />
              <line x1="-12" y1="3" x2="12" y2="3" stroke="#2E8B57" strokeWidth="3" />
            </g>
          )}

          {hasBoathouse && (
            <g transform="translate(138, 805)">
              <rect x="-16" y="-4" width="32" height="14" rx="2" fill="#7F5933" stroke="#704214" strokeWidth="1.3" />
              <path d="M-14 -4 L0 -18 L14 -4 Z" fill="#EAAB6F" stroke="#704214" strokeWidth="1.3" />
            </g>
          )}

          {hasQuarry && (
            <g transform="translate(365, 492)">
              <polygon points="-16,8 -8,-10 8,-12 16,8" fill="#E2DFD2" stroke="#704214" strokeWidth="1.5" />
              <rect x="-6" y="-4" width="10" height="8" fill="#7F5933" />
            </g>
          )}

          {hasBeacon && (
            <g transform="translate(255, 432)">
              <rect x="-7" y="-20" width="14" height="24" rx="2" fill="#F5F2E9" stroke="#704214" strokeWidth="1.5" />
              <circle cx="0" cy="-23" r="5" fill="#E1DE33" stroke="#704214" strokeWidth="1.2" />
            </g>
          )}

          {/* Distant Unexplored Landmarks (Mysterious Silhouettes) */}
          <g transform="translate(324, 298)" opacity="0.62">
            <path d="M-24 14 L-6 -18 L8 2 L20 -10 L30 14 Z" fill="#52796F" stroke="#01411C" strokeWidth="1.2" />
          </g>
          <g transform="translate(262, 145)" opacity="0.55">
            <rect x="-16" y="-12" width="6" height="20" rx="1" fill="#7F5933" />
            <rect x="-3" y="-18" width="6" height="26" rx="1" fill="#7F5933" />
            <rect x="10" y="-10" width="6" height="18" rx="1" fill="#7F5933" />
          </g>

          {/* Soft Fog Veil Over Unexplored Upper Frontier */}
          <rect width="560" height="440" fill="url(#ws-atlas-sky-fade)" pointerEvents="none" />
          <g opacity="0.72" pointerEvents="none">
            <ellipse cx="145" cy="240" rx="95" ry="28" fill={pal.fog} />
            <ellipse cx="410" cy="195" rx="110" ry="30" fill={pal.fog} />
            <ellipse cx="265" cy="95" rx="140" ry="34" fill={pal.fog} />
          </g>

          {/* Regional Calligraphic Labels */}
          <text
            x="388"
            y="842"
            fontSize="12"
            fontStyle="italic"
            fill="#01411C"
            opacity="0.78"
            fontFamily="Fraunces, Georgia, serif"
          >
            Starting Cove
          </text>
          <text
            x="92"
            y="412"
            fontSize="12"
            fontStyle="italic"
            fill="#704214"
            opacity="0.78"
            fontFamily="Fraunces, Georgia, serif"
          >
            River Crossing
          </text>
          <text
            x="384"
            y="138"
            fontSize="12"
            fontStyle="italic"
            fill="#52796F"
            opacity="0.82"
            fontFamily="Fraunces, Georgia, serif"
          >
            Uncharted North
          </text>

          {/* Clickable Milestone Markers */}
          {milestones.map((ms) => {
            const isSelected = ms.id === selectedMilestoneId;
            const isAchieved = ms.status === 'achieved';
            return (
              <g
                key={ms.id}
                transform={`translate(${ms.mapX}, ${ms.mapY})`}
                onClick={() => onSelectMilestone(ms)}
                role="button"
                tabIndex={0}
                aria-label={`${ms.title} (${isAchieved ? `Day ${ms.dayAchieved}` : 'Uncharted'})`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectMilestone(ms);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                {/* Generous invisible hit area for touch accessibility */}
                <circle r="24" fill="transparent" />

                {isSelected && (
                  <circle
                    r="18"
                    fill="none"
                    stroke="#E1DE33"
                    strokeWidth="3"
                  />
                )}

                <circle
                  r="11"
                  fill={isAchieved ? '#01411C' : '#FAF8F2'}
                  stroke={isAchieved ? '#F5F2E9' : '#704214'}
                  strokeDasharray={isAchieved ? undefined : '3 2'}
                  strokeWidth="2"
                />

                {isAchieved ? (
                  <circle r="4" fill="#E1DE33" />
                ) : (
                  <text
                    x="0"
                    y="3.5"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="#704214"
                  >
                    ?
                  </text>
                )}

                {/* Crisp Marker Label */}
                <g transform="translate(0, 22)">
                  <rect
                    x="-62"
                    y="-9"
                    width="124"
                    height="18"
                    rx="5"
                    fill={isSelected ? '#01411C' : '#FAF8F2'}
                    fillOpacity="0.94"
                    stroke={isSelected ? '#01411C' : 'rgba(112,66,20,0.28)'}
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="3.5"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill={isSelected ? '#F5F2E9' : '#030001'}
                    fontFamily="DM Sans, sans-serif"
                  >
                    {ms.title}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Map Legend */}
      <div className="px-5 py-3 border-t border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5E574C]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#01411C] inline-block" />
            <span>Achieved Milestone</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border border-dashed border-[#704214] bg-[#FAF8F2] inline-block" />
            <span>Uncharted Frontier</span>
          </span>
        </div>
        <span className="tabular-nums">
          {milestones.filter((m) => m.status === 'achieved').length} discovered ·{' '}
          {world.buildings.length} structure{world.buildings.length === 1 ? '' : 's'}
        </span>
      </div>
    </div>
  );
}
