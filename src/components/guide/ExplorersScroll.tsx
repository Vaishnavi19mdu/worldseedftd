import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  Feather,
  Globe,
  Hammer,
  Layers,
  MapPin,
  ScrollText,
  Sparkles,
  Sprout,
  Sun,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  getContextualGuideSectionId,
  GUIDE_SECTIONS,
  type GuideSectionId,
} from '../../data/guideSections';
import { cn } from '../../utilities';

const SECTION_ICONS: Record<GuideSectionId, typeof Sprout> = {
  welcome: Sparkles,
  island: MapPin,
  resources: Layers,
  'action-points': Zap,
  stewardship: Hammer,
  growth: Sprout,
  'farming-research': Sun,
  nature: Feather,
  universe: Globe,
  journal: Compass,
};

function SectionDiagram({ sectionId }: { sectionId: GuideSectionId }) {
  if (sectionId === 'island' || sectionId === 'growth') {
    return (
      <svg width="64" height="44" viewBox="0 0 64 44" fill="none" aria-hidden="true" className="shrink-0 rounded-[8px] border border-[rgba(112,66,20,0.16)] bg-[#F5F2E9]">
        <ellipse cx="32" cy="30" rx="24" ry="9" fill="#A9C7D8" fillOpacity="0.5" />
        <path d="M12 28 C16 14, 48 14, 52 28 Z" fill="#2E8B57" />
        <rect x="26" y="18" width="12" height="9" fill="#F5F2E9" stroke="#704214" strokeWidth="1" />
        <path d="M24 18 L32 11 L40 18 Z" fill="#D9795B" />
      </svg>
    );
  }
  if (sectionId === 'farming-research' || sectionId === 'resources') {
    return (
      <svg width="64" height="44" viewBox="0 0 64 44" fill="none" aria-hidden="true" className="shrink-0 rounded-[8px] border border-[rgba(112,66,20,0.16)] bg-[#F5F2E9]">
        <rect x="10" y="20" width="44" height="16" rx="2" fill="#704214" />
        <line x1="15" y1="25" x2="49" y2="25" stroke="#2E8B57" strokeWidth="3" />
        <line x1="15" y1="31" x2="49" y2="31" stroke="#E1DE33" strokeWidth="3" />
        <circle cx="48" cy="12" r="5" fill="#EAAB6F" />
      </svg>
    );
  }
  if (sectionId === 'universe' || sectionId === 'journal') {
    return (
      <svg width="64" height="44" viewBox="0 0 64 44" fill="none" aria-hidden="true" className="shrink-0 rounded-[8px] border border-[rgba(112,66,20,0.16)] bg-[#F5F2E9]">
        <rect x="4" y="4" width="56" height="36" rx="4" fill="#52796F" fillOpacity="0.25" />
        <circle cx="18" cy="24" r="6" fill="#2E8B57" />
        <circle cx="46" cy="18" r="5" fill="#D9795B" />
        <path d="M23 22 Q34 14 41 18" stroke="#704214" strokeWidth="1.5" strokeDasharray="3 2" fill="none" />
      </svg>
    );
  }
  return (
    <svg width="64" height="44" viewBox="0 0 64 44" fill="none" aria-hidden="true" className="shrink-0 rounded-[8px] border border-[rgba(112,66,20,0.16)] bg-[#F5F2E9]">
      <circle cx="32" cy="22" r="13" fill="#C8D5B9" stroke="#01411C" strokeWidth="1.3" />
      <path d="M32 13 C37 18, 37 26, 32 30 C27 26, 27 18, 32 13 Z" fill="#2E8B57" />
      <circle cx="32" cy="22" r="2.5" fill="#E1DE33" />
    </svg>
  );
}

type ScrollPhase = 'closed' | 'opening' | 'open' | 'closing';

export function ExplorersScroll() {
  const location = useLocation();
  const [phase, setPhase] = useState<ScrollPhase>('closed');
  const [unfurled, setUnfurled] = useState(false);
  const [viewMode, setViewMode] = useState<'toc' | 'section'>('section');
  const [activeSectionId, setActiveSectionId] = useState<GuideSectionId>(() =>
    getContextualGuideSectionId(location.pathname)
  );

  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleOpenScroll = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    const contextualId = getContextualGuideSectionId(location.pathname);
    setActiveSectionId(contextualId);
    setViewMode('section');
    setUnfurled(false);
    setPhase('opening');

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setUnfurled(true);
        setPhase('open');
      });
    });
  };

  const handleCloseScroll = () => {
    setUnfurled(false);
    setPhase('closing');
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setPhase('closed');
    }, 340);
  };

  const activeIdx = GUIDE_SECTIONS.findIndex((s) => s.id === activeSectionId);
  const activeSection = GUIDE_SECTIONS[activeIdx] ?? GUIDE_SECTIONS[0];
  const ActiveIcon = SECTION_ICONS[activeSection.id];

  const handlePrev = () => {
    const prevIdx = (activeIdx - 1 + GUIDE_SECTIONS.length) % GUIDE_SECTIONS.length;
    setActiveSectionId(GUIDE_SECTIONS[prevIdx].id);
  };

  const handleNext = () => {
    const nextIdx = (activeIdx + 1) % GUIDE_SECTIONS.length;
    setActiveSectionId(GUIDE_SECTIONS[nextIdx].id);
  };

  return (
    <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-3 lg:bottom-5 lg:right-5 z-40">
      {phase !== 'closed' ? (
        <aside
          role="dialog"
          aria-label="Explorer’s Scroll — WORLDSEED Field Guide"
          className="w-[min(92vw,410px)] flex flex-col items-stretch drop-shadow-[0_14px_34px_rgba(3,0,1,0.22)]"
        >
          {/* Top Stationary Turned Wooden Roller */}
          <div className="relative z-10 flex items-center justify-between gap-2 px-3 py-2.5 rounded-t-[14px] rounded-b-[4px] border-2 border-[#704214] bg-gradient-to-b from-[#9A6E42] via-[#7F5933] to-[#633A12] text-[#F5F2E9] shadow-sm">
            {/* Left & Right Wooden Finial Caps */}
            <span aria-hidden="true" className="w-2.5 h-5 rounded-full bg-[#EAAB6F] border border-[#704214] shrink-0" />

            <div className="flex items-center gap-2 min-w-0 flex-1">
              <ScrollText className="w-4 h-4 text-[#F7D9BC] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-[10px] font-medium text-[#F7D9BC] font-ui leading-tight">
                  Explorer’s Scroll
                </p>
                <p className="font-display text-sm font-semibold text-[#F5F2E9] truncate leading-tight">
                  {viewMode === 'toc' ? 'Field Handbook Contents' : activeSection.title}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {viewMode === 'section' && (
                <button
                  type="button"
                  onClick={() => setViewMode('toc')}
                  className="inline-flex items-center gap-1 rounded-[7px] px-2 py-1 text-xs font-medium bg-[#F5F2E9]/15 text-[#F5F2E9] hover:bg-[#F5F2E9]/25 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Contents</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleCloseScroll}
                aria-label="Roll up Explorer’s Scroll"
                title="Roll up scroll"
                className="inline-flex items-center justify-center w-7 h-7 rounded-[7px] text-[#F7D9BC] hover:bg-[#F5F2E9]/20 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <span aria-hidden="true" className="w-2.5 h-5 rounded-full bg-[#EAAB6F] border border-[#704214] shrink-0" />
          </div>

          {/* Unfurling Aged Parchment Sheet (Physical Downward Reveal) */}
          <div
            style={{
              maxHeight: unfurled ? '68vh' : '0px',
              clipPath: unfurled ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)',
              transition:
                'max-height 360ms cubic-bezier(0.22, 1, 0.36, 1), clip-path 360ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="mx-1.5 overflow-hidden border-x-2 border-[#7F5933] bg-[#F5F2E9] flex flex-col"
          >
            {/* Subtle Paper Fiber Header Shadow */}
            <div
              aria-hidden="true"
              className="h-2.5 bg-gradient-to-b from-[#704214]/15 to-transparent shrink-0"
            />

            {/* Scrollable Guide Body */}
            <div
              style={{
                opacity: unfurled ? 1 : 0,
                transition: 'opacity 240ms ease 100ms',
              }}
              className="flex-1 overflow-y-auto px-4 pb-4 pt-1 space-y-4"
            >
              {viewMode === 'toc' ? (
                <div className="space-y-2">
                  <p className="text-xs text-[#5E574C]">
                    Select any chapter of the WORLDSEED field handbook:
                  </p>
                  <div className="space-y-1.5">
                    {GUIDE_SECTIONS.map((sec, idx) => {
                      const Icon = SECTION_ICONS[sec.id];
                      const isCurrent = sec.id === activeSectionId;
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          onClick={() => {
                            setActiveSectionId(sec.id);
                            setViewMode('section');
                          }}
                          className={cn(
                            'w-full text-left rounded-[10px] px-3 py-2 border transition-colors cursor-pointer flex items-start gap-2.5',
                            isCurrent
                              ? 'bg-[#C8D5B9]/45 border-[#01411C]'
                              : 'bg-[#FAF8F2] border-[rgba(112,66,20,0.14)] hover:border-[#7F5933]'
                          )}
                        >
                          <Icon
                            className="w-4 h-4 text-[#2E8B57] mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="font-ui text-sm font-semibold text-[#030001]">
                              {idx + 1}. {sec.title}
                            </p>
                            <p className="text-xs text-[#5E574C]">{sec.shortNote}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-[10px] bg-[#C8D5B9]/60 border border-[#01411C]/20 flex items-center justify-center text-[#01411C] shrink-0">
                        <ActiveIcon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-[#52796F] tabular-nums">
                          Chapter {activeIdx + 1} of {GUIDE_SECTIONS.length}
                        </p>
                        <h2 className="font-display text-lg font-semibold text-[#030001] truncate">
                          {activeSection.title}
                        </h2>
                      </div>
                    </div>
                    <SectionDiagram sectionId={activeSection.id} />
                  </div>

                  <p className="text-sm font-medium text-[#01411C] leading-relaxed bg-[#FAF8F2] rounded-[10px] border border-[rgba(112,66,20,0.14)] p-3">
                    {activeSection.lead}
                  </p>

                  {activeSection.resources && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeSection.resources.map((res) => (
                        <div
                          key={res.name}
                          className="rounded-[8px] border border-[rgba(112,66,20,0.14)] bg-[#FAF8F2] px-3 py-2"
                        >
                          <p className="text-xs font-semibold text-[#704214]">{res.name}</p>
                          <p className="text-xs text-[#3B352C]">{res.role}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <ul className="space-y-2 text-xs sm:text-[13px] text-[#3B352C] leading-relaxed">
                    {activeSection.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#2E8B57] shrink-0"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="text-[11px] font-medium text-[#704214] border-t border-[rgba(112,66,20,0.14)] pt-2.5">
                    {activeSection.availabilityNote}
                  </p>
                </div>
              )}
            </div>

            {/* Chapter Controls Inside Parchment Sheet */}
            <div className="px-4 py-2 bg-[#E2DFD2]/70 border-t border-[#7F5933]/20 flex items-center justify-between gap-2 shrink-0">
              {viewMode === 'section' ? (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1.5 text-xs font-medium text-[#030001] hover:bg-[#F5F2E9] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1.5 text-xs font-medium text-[#01411C] hover:bg-[#F5F2E9] cursor-pointer"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </>
              ) : (
                <span className="text-[11px] text-[#5E574C]">
                  Tap any chapter to read
                </span>
              )}

              <button
                type="button"
                onClick={handleCloseScroll}
                className="rounded-[8px] bg-[#01411C] text-[#F5F2E9] px-3 py-1.5 text-xs font-medium hover:bg-[#2E8B57] cursor-pointer"
              >
                Roll Up
              </button>
            </div>
          </div>

          {/* Bottom Riding Wooden Roller Bar (Moves down as parchment unfurls, rolls up on close) */}
          <div className="relative z-10 h-4 rounded-full border-2 border-[#704214] bg-gradient-to-b from-[#9A6E42] via-[#7F5933] to-[#633A12] flex items-center justify-between px-1.5 shadow-md">
            <span aria-hidden="true" className="w-2 h-3 rounded-full bg-[#EAAB6F] border border-[#704214]" />
            <span aria-hidden="true" className="h-[1.5px] flex-1 mx-2 bg-[#F7D9BC]/35 rounded-full" />
            <span aria-hidden="true" className="w-2 h-3 rounded-full bg-[#EAAB6F] border border-[#704214]" />
          </div>
        </aside>
      ) : (
        /* Compact Rolled Parchment Scroll Button at Rest */
        <button
          type="button"
          onClick={handleOpenScroll}
          aria-label="Open Explorer’s Scroll field guide"
          title="Open Explorer’s Scroll (How WORLDSEED Works)"
          className="group flex items-center gap-2 rounded-[14px] border border-[#7F5933]/50 bg-[#F5F2E9] px-3 py-2 shadow-[0_5px_16px_rgba(3,0,1,0.16)] hover:-translate-y-0.5 hover:bg-[#F7D9BC]/80 transition-transform duration-150 cursor-pointer min-h-[44px]"
        >
          <svg
            width="34"
            height="30"
            viewBox="0 0 34 30"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            {/* Turned Wooden Dowels */}
            <rect x="2" y="4" width="30" height="4.5" rx="2.2" fill="#704214" />
            <rect x="2" y="21.5" width="30" height="4.5" rx="2.2" fill="#704214" />
            {/* Rolled Aged Parchment Body */}
            <rect
              x="5"
              y="6.5"
              width="24"
              height="17"
              rx="3"
              fill="#F7D9BC"
              stroke="#7F5933"
              strokeWidth="1.3"
            />
            <path d="M5 10.5 H29" stroke="#EAAB6F" strokeWidth="1.2" />
            <path d="M5 19.5 H29" stroke="#EAAB6F" strokeWidth="1.2" />
            {/* Leaf & Seed Wax Seal */}
            <circle cx="17" cy="15" r="4.8" fill="#2E8B57" stroke="#01411C" strokeWidth="1" />
            <path d="M17 12.2 C18.8 13.4, 18.8 16.2, 17 17.4 C15.2 16.2, 15.2 13.4, 17 12.2 Z" fill="#E1DE33" />
          </svg>
          <span className="hidden sm:inline font-display text-xs font-semibold text-[#01411C] whitespace-nowrap">
            Field Guide
          </span>
        </button>
      )}
    </div>
  );
}
