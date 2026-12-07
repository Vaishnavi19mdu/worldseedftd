import { Check, Sparkles, X } from 'lucide-react';
import {
  ARCHITECT_HEADGEAR_CATALOG,
  ARCHITECT_METALLIC_SPECS,
  CLOTHING_PALETTES,
  getArchitectHeadgearSpec,
  getArchitectMetallicSpec,
  getClothingPalette,
} from '../../data';
import type {
  ArchitectAppearance,
  ArchitectHeadgearId,
  ArchitectMetallicDetail,
} from '../../types';
import { cn } from '../../utilities';
import { Panel } from '../ui/Panel';
import { ArchitectHeadgearSvg, ArchitectIcon } from '../world/ArchitectIcon';

interface ArchitectAppearanceCustomizerProps {
  clothingColorId: string;
  architect: ArchitectAppearance;
  onUpdateArchitect: (patch: {
    metallicDetail?: ArchitectMetallicDetail;
    headgearId?: ArchitectHeadgearId;
  }) => void;
  onSelectClothingColor: (colorId: string) => void;
  onClose?: () => void;
}

export function ArchitectAppearanceCustomizer({
  clothingColorId,
  architect,
  onUpdateArchitect,
  onSelectClothingColor,
  onClose,
}: ArchitectAppearanceCustomizerProps) {
  const palette = getClothingPalette(clothingColorId);
  const metal = getArchitectMetallicSpec(architect.metallicDetail);
  const activeHeadgear = getArchitectHeadgearSpec(architect.headgearId);

  return (
    <Panel tone="linen" className="space-y-5 min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[rgba(112,66,20,0.16)] pb-4">
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-medium text-[#52796F] font-ui inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#704214]" aria-hidden="true" />
            <span>Architect Attire &amp; Regalia</span>
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#030001]">
            Customize The Architect
          </h2>
          <p className="text-xs sm:text-sm text-[#5E574C]">
            Updates your guiding leader across 2D portraits, the 3D island, and the World Report map.
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close appearance customizer"
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[rgba(112,66,20,0.2)] bg-[#FAF8F2] px-3 py-1.5 text-xs font-semibold text-[#030001] hover:bg-[#E2DFD2] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Done</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Live Portrait Preview */}
        <div
          className="lg:col-span-4 rounded-[14px] border bg-[#FAF8F2] p-5 flex flex-col items-center text-center gap-3"
          style={{ borderColor: `${metal.primaryHex}99` }}
        >
          <div
            className="w-32 h-32 rounded-full flex items-center justify-center border-2 bg-[#F5F2E9] shadow-inner"
            style={{ borderColor: metal.primaryHex }}
          >
            <ArchitectIcon
              clothingColorId={clothingColorId}
              metallicDetail={architect.metallicDetail}
              headgearId={architect.headgearId}
              size="xl"
              showAura={true}
            />
          </div>

          <div className="space-y-1">
            <p className="font-display text-lg font-semibold text-[#030001]">
              {activeHeadgear.label}
            </p>
            <p className="text-xs text-[#5E574C]">
              {palette.label} Coat &amp; Mantle · {metal.label} Trim
            </p>
          </div>

          {/* Coat & Mantle Fabric Color */}
          <div className="w-full pt-3 border-t border-[rgba(112,66,20,0.12)] space-y-2 text-left">
            <p className="text-[11px] font-semibold text-[#3B352C]">
              Coat &amp; Civilization Tunic Color
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {CLOTHING_PALETTES.map((item) => {
                const selected = item.id === clothingColorId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectClothingColor(item.id)}
                    title={item.label}
                    aria-label={`Select ${item.label} coat color`}
                    aria-pressed={selected}
                    className={cn(
                      'h-8 rounded-[8px] border flex items-center justify-center cursor-pointer transition-transform',
                      selected
                        ? 'ring-2 ring-[#01411C] ring-offset-1 scale-105 border-[#01411C]'
                        : 'border-[rgba(112,66,20,0.22)] hover:scale-105'
                    )}
                    style={{ backgroundColor: item.hex }}
                  >
                    {selected && (
                      <Check
                        className="w-3.5 h-3.5"
                        style={{
                          color: item.id === 'ivory' ? '#01411C' : '#F5F2E9',
                        }}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Metallic Detailing + 8 Headgear Choices */}
        <div className="lg:col-span-8 space-y-5 min-w-0">
          {/* Metallic Detailing Selector */}
          <div className="space-y-2">
            <div>
              <p className="text-xs font-semibold text-[#030001]">
                Metallic Detailing
              </p>
              <p className="text-[11px] text-[#5E574C]">
                Shapes embroidery, belt clasp, sleeve cuffs, staff finial, and headpiece metalwork.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(['gold', 'silver'] as const).map((detailKey) => {
                const spec = ARCHITECT_METALLIC_SPECS[detailKey];
                const active = architect.metallicDetail === detailKey;
                return (
                  <button
                    key={detailKey}
                    type="button"
                    onClick={() => onUpdateArchitect({ metallicDetail: detailKey })}
                    aria-pressed={active}
                    className={cn(
                      'flex items-center justify-between gap-3 rounded-[10px] border px-3.5 py-2.5 text-left cursor-pointer transition-colors',
                      active
                        ? 'bg-[#F5F2E9] border-[#01411C] ring-1 ring-[#01411C]/25'
                        : 'bg-[#FAF8F2] border-[rgba(112,66,20,0.18)] hover:border-[#7F5933]'
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-6 h-6 rounded-full border shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${spec.highlightHex} 0%, ${spec.primaryHex} 100%)`,
                          borderColor: spec.strokeHex,
                        }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#030001]">
                          {spec.label}
                        </p>
                        <p className="text-[11px] text-[#5E574C]">
                          {detailKey === 'gold'
                            ? 'Sunlit brass embroidery & clasps'
                            : 'Cool forged silver trim & clasps'}
                        </p>
                      </div>
                    </div>
                    {active && (
                      <span className="w-5 h-5 rounded-full bg-[#01411C] text-[#F5F2E9] inline-flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" aria-hidden="true" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 8 Original Headgear Options */}
          <div className="space-y-2">
            <div>
              <p className="text-xs font-semibold text-[#030001]">
                Headgear ({ARCHITECT_HEADGEAR_CATALOG.length} Styles)
              </p>
              <p className="text-[11px] text-[#5E574C]">
                Fitted cleanly above the brow to match your civilization coat and metalwork.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {ARCHITECT_HEADGEAR_CATALOG.map((item) => {
                const active = architect.headgearId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onUpdateArchitect({ headgearId: item.id })}
                    aria-pressed={active}
                    className={cn(
                      'flex flex-col items-center text-center rounded-[11px] border p-3 gap-1.5 cursor-pointer transition-colors',
                      active
                        ? 'bg-[#C8D5B9]/40 border-[#01411C] ring-1 ring-[#01411C]/25'
                        : 'bg-[#FAF8F2] border-[rgba(112,66,20,0.18)] hover:border-[#7F5933]'
                    )}
                  >
                    <div className="w-14 h-12 rounded-[8px] bg-[#F5F2E9] border border-[rgba(112,66,20,0.14)] flex items-center justify-center relative">
                      <svg viewBox="20 14 24 14" className="w-11 h-7 overflow-visible" aria-hidden="true">
                        <circle cx="32" cy="26" r="6.8" fill="#F7D9BC" fillOpacity="0.45" />
                        <ArchitectHeadgearSvg
                          headgearId={item.id}
                          metallicDetail={architect.metallicDetail}
                          trimHex={palette.trimHex}
                        />
                      </svg>
                      {active && (
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#01411C] text-[#F5F2E9] inline-flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-[#030001] leading-tight">
                      {item.label}
                    </p>
                    <p className="text-[10px] text-[#5E574C] leading-snug line-clamp-2">
                      {item.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
}
