import { Check } from 'lucide-react';
import { getClothingPalette } from '../../data';
import type { SettlerApprovalPulse, WorldState } from '../../types';
import { ArchitectIcon } from '../world/ArchitectIcon';

interface VillagerReactionBannerProps {
  world: WorldState;
  approvalPulse: SettlerApprovalPulse | null;
}

export function VillagerReactionBanner({
  world,
  approvalPulse,
}: VillagerReactionBannerProps) {
  const palette = getClothingPalette(world.clothingColorId);
  const alloc = world.leadership.workAllocations;
  const isReacting = Boolean(approvalPulse);

  const previewRoles = [
    { key: 'farm', label: 'Farming', count: alloc.farming, delayMs: 90 },
    { key: 'gather', label: 'Gathering', count: alloc.gathering, delayMs: 210 },
    { key: 'build', label: 'Building', count: alloc.construction, delayMs: 330 },
    { key: 'explore', label: 'Scouting', count: alloc.exploration, delayMs: 450 },
    { key: 'commons', label: 'Commons', count: alloc.community, delayMs: 570 },
  ];

  return (
    <div className="rounded-[14px] border border-[rgba(112,66,20,0.18)] bg-[#FAF8F2] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#52796F] font-ui">
            {isReacting ? 'Settlement Gathering · Voices Raised in Accord' : 'Village Commons Gathering'}
          </p>
          <p className="text-sm font-semibold text-[#030001] truncate">
            {isReacting
              ? `Settlers of ${world.name} acknowledge: ${approvalPulse?.taskTitle}`
              : `${world.population} settlers following your guidance across ${world.islandName}`}
          </p>
        </div>

        <span className="text-[11px] font-medium text-[#704214] tabular-nums">
          {world.leadership.gatheringPriority.toUpperCase()} focus · {world.leadership.constructionPriority} plan
        </span>
      </div>

      {/* Illustrated Gathering Scene: The Architect + Settler Representatives With Staggered Approval Checkmarks */}
      <div className="rounded-[12px] border border-[rgba(112,66,20,0.14)] bg-[#F5F2E9] px-3 py-3.5 flex flex-wrap items-end justify-between gap-4">
        {/* The Architect Anchor */}
        <div className="flex items-center gap-2.5 shrink-0">
          <ArchitectIcon
            clothingColorId={world.clothingColorId}
            metallicDetail={world.architect?.metallicDetail}
            headgearId={world.architect?.headgearId}
            size="md"
          />
          <div className="text-xs">
            <p className="font-display font-semibold text-[#01411C]">THE ARCHITECT</p>
            <p className="text-[11px] text-[#5E574C]">Guiding {world.name}</p>
          </div>
        </div>

        {/* Settler Representatives (Staggered Raised Hands & Green Checkmarks on Approval) */}
        <div className="flex flex-wrap items-end justify-center sm:justify-end gap-3 sm:gap-4 flex-1 min-w-0">
          {previewRoles.map((role, idx) => (
            <div
              key={role.key}
              className="flex flex-col items-center gap-1 min-w-[52px]"
            >
              {/* Floating Staggered Green Checkmark Above Head */}
              <div className="h-6 flex items-center justify-center">
                {isReacting && (
                  <span
                    style={{ animationDelay: `${role.delayMs}ms` }}
                    className="ws-checkmark-pop inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#2E8B57] text-[#F5F2E9] border border-[#01411C] shadow-xs"
                    aria-label={`${role.label} approved`}
                  >
                    <Check className="w-3 h-3 stroke-[2.8]" aria-hidden="true" />
                  </span>
                )}
              </div>

              {/* Compact Illustrated Settler Figure */}
              <svg
                width="36"
                height="44"
                viewBox="0 0 36 44"
                fill="none"
                aria-hidden="true"
                className="transition-transform duration-300"
                style={{
                  transform: isReacting
                    ? `translateY(${idx % 2 === 0 ? '-2px' : '-1px'})`
                    : 'translateY(0)',
                }}
              >
                {/* Raised Arms when Approving */}
                {isReacting ? (
                  <g stroke={palette.hex} strokeWidth="3.2" strokeLinecap="round">
                    <line x1="11" y1="22" x2="5" y2="11" />
                    <line x1="25" y1="22" x2="31" y2="11" />
                    <circle cx="5" cy="10" r="2" fill="#F7D9BC" stroke="none" />
                    <circle cx="31" cy="10" r="2" fill="#F7D9BC" stroke="none" />
                  </g>
                ) : (
                  <g stroke={palette.hex} strokeWidth="2.8" strokeLinecap="round">
                    <line x1="11" y1="23" x2="8" y2="33" />
                    <line x1="25" y1="23" x2="28" y2="33" />
                  </g>
                )}

                {/* Head */}
                <circle
                  cx="18"
                  cy="12"
                  r="5.5"
                  fill="#F7D9BC"
                  stroke="#704214"
                  strokeWidth="1.1"
                />
                {/* Role Hat / Hair */}
                {role.key === 'farm' ? (
                  <path d="M9.5 9.5 H26.5 L23 5 H13 Z" fill="#EAAB6F" stroke="#704214" strokeWidth="0.8" />
                ) : (
                  <path d="M12.5 11 C13 6, 23 6, 23.5 11 Z" fill="#4A3422" />
                )}

                {/* Tunic */}
                <path
                  d="M10 41 L13 19 H23 L26 41 Z"
                  fill={palette.hex}
                  stroke={palette.trimHex}
                  strokeWidth="1.2"
                />
              </svg>

              <span className="text-[10px] font-medium text-[#3B352C] tabular-nums text-center">
                {role.label} ({role.count})
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
