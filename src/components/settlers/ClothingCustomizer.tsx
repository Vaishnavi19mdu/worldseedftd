import { Check, Palette } from 'lucide-react';
import { useState } from 'react';
import { CLOTHING_PALETTES, getClothingPalette } from '../../data';
import { cn } from '../../utilities';
import { Panel } from '../ui/Panel';

interface ClothingCustomizerProps {
  selectedColorId: string;
  onSelectColor: (colorId: string) => void;
  embedded?: boolean;
}

export function SettlerWardrobePreview({
  hex,
  trimHex,
}: {
  hex: string;
  trimHex: string;
}) {
  return (
    <div className="rounded-[12px] border border-[rgba(112,66,20,0.16)] bg-[#F5F2E9] p-3.5 sm:p-4 flex items-center justify-center w-full overflow-hidden">
      <svg
        viewBox="0 0 230 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Preview of settlers wearing the selected civilization clothing color"
        className="w-full max-w-[230px] h-auto"
      >
        <path d="M16 82 H214" stroke="#8F9779" strokeWidth="2" strokeLinecap="round" />

        {/* Settler 1: Farmer */}
        <g transform="translate(52, 16)">
          <circle cx="0" cy="14" r="9" fill="#F7D9BC" stroke="#704214" strokeWidth="1.2" />
          <path d="M-13 9 H13 L8 2 H-8 Z" fill="#EAAB6F" stroke="#704214" strokeWidth="1" />
          <path d="M-12 64 L-8 25 H8 L12 64 Z" fill={hex} stroke={trimHex} strokeWidth="1.5" />
          <path d="M-8 34 H8" stroke={trimHex} strokeWidth="2" />
          <line x1="15" y1="22" x2="15" y2="66" stroke="#704214" strokeWidth="2" />
          <path d="M11 22 H19" stroke="#7F5933" strokeWidth="2" />
        </g>

        {/* Settler 2: Commons Steward */}
        <g transform="translate(115, 12)">
          <circle cx="0" cy="14" r="9.5" fill="#F7D9BC" stroke="#704214" strokeWidth="1.2" />
          <path d="M-9 12 C-9 4, 9 4, 9 12 C6 8, -6 8, -9 12 Z" fill="#4A3422" />
          <path d="M-15 68 L-9 25 H9 L15 68 Z" fill={hex} stroke={trimHex} strokeWidth="1.5" />
          <path d="M-9 26 L0 36 L9 26" stroke="#F5F2E9" strokeWidth="1.8" fill="none" />
          <circle cx="-15" cy="48" r="4" fill="#E1DE33" stroke="#704214" strokeWidth="1.1" />
        </g>

        {/* Settler 3: Forager */}
        <g transform="translate(178, 17)">
          <circle cx="0" cy="14" r="9" fill="#F7D9BC" stroke="#704214" strokeWidth="1.2" />
          <path d="M-9 11 C-8 3, 8 3, 9 11 Z" fill="#704214" />
          <path d="M-12 63 L-8 25 H8 L12 63 Z" fill={hex} stroke={trimHex} strokeWidth="1.5" />
          <rect x="7" y="29" width="8" height="16" rx="2" fill="#7F5933" stroke="#704214" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}

export function ClothingCustomizer({
  selectedColorId,
  onSelectColor,
  embedded = false,
}: ClothingCustomizerProps) {
  const active = getClothingPalette(selectedColorId);
  const [hoveredPaletteId, setHoveredPaletteId] = useState<string | null>(null);

  const content = (
    <div className="space-y-4 min-w-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <p className="text-xs font-medium text-[#52796F] font-ui">
            Settler Attire &amp; Palette
          </p>
          <h2 className="font-display text-xl font-semibold text-[#030001]">
            Civilization Identity
          </h2>
          <p className="text-xs text-[#3B352C]">
            Select the dyed cloth your settlers wear across your island.
          </p>
        </div>
        <Palette className="w-5 h-5 text-[#704214] shrink-0" aria-hidden="true" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 min-w-0">
          <SettlerWardrobePreview hex={active.hex} trimHex={active.trimHex} />
        </div>

        <div className="md:col-span-7 min-w-0 space-y-3">
          {/* Pure Circular Swatches with Accessible Floating Hover/Focus Tooltip */}
          <div
            role="radiogroup"
            aria-label="Civilization clothing palette"
            className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1"
          >
            {CLOTHING_PALETTES.map((palette) => {
              const isSelected = palette.id === active.id;
              const isTooltipOpen = hoveredPaletteId === palette.id;
              const isLightSwatch = palette.id === 'ivory' || palette.id === 'sky_blue' || palette.id === 'warm_amber';

              return (
                <div key={palette.id} className="relative inline-flex items-center justify-center">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={palette.label}
                    onClick={() => onSelectColor(palette.id)}
                    onMouseEnter={() => setHoveredPaletteId(palette.id)}
                    onMouseLeave={() => setHoveredPaletteId((prev) => (prev === palette.id ? null : prev))}
                    onFocus={() => setHoveredPaletteId(palette.id)}
                    onBlur={() => setHoveredPaletteId((prev) => (prev === palette.id ? null : prev))}
                    className={cn(
                      'w-10 h-10 sm:w-10 sm:h-10 rounded-full flex items-center justify-center cursor-pointer transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#01411C]',
                      isSelected
                        ? 'ring-2 ring-offset-2 ring-[#01411C] scale-105 shadow-[0_3px_10px_rgba(3,0,1,0.18)]'
                        : 'border border-[rgba(3,0,1,0.25)] hover:scale-105 shadow-xs'
                    )}
                    style={{ backgroundColor: palette.hex }}
                  >
                    {isSelected && (
                      <Check
                        className={cn(
                          'w-4 h-4 stroke-[2.5]',
                          isLightSwatch ? 'text-[#01411C]' : 'text-[#F5F2E9]'
                        )}
                        aria-hidden="true"
                      />
                    )}
                  </button>

                  {isTooltipOpen && (
                    <span
                      role="tooltip"
                      className="pointer-events-none hidden sm:block absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-30 rounded-[8px] border border-[rgba(112,66,20,0.22)] bg-[#030001] px-2.5 py-1 text-[11px] font-medium text-[#F5F2E9] whitespace-nowrap shadow-[0_6px_16px_rgba(3,0,1,0.22)]"
                    >
                      {palette.label}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Dedicated Selected Color Readout Outside Swatches (Essential for Mobile & Touch) */}
          <div className="flex items-center gap-2.5 rounded-[10px] border border-[rgba(112,66,20,0.14)] bg-[#F5F2E9] px-3 py-2">
            <span
              aria-hidden="true"
              className="w-4 h-4 rounded-full border border-[rgba(3,0,1,0.22)] shrink-0"
              style={{ backgroundColor: active.hex }}
            />
            <p className="text-xs text-[#3B352C] min-w-0">
              Selected color:{' '}
              <span className="font-semibold text-[#030001]">{active.label}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  if (embedded) {
    return content;
  }

  return <Panel className="overflow-visible">{content}</Panel>;
}
