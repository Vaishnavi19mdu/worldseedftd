import { BookOpen, Check, Clock, FlaskConical } from 'lucide-react';
import { RESEARCH_TOPICS } from '../../data';
import { canStartResearch } from '../../engine';
import type { ResearchPreviewVisual, ResearchTopic, WorldState } from '../../types';
import { Button } from '../ui/Button';
import { Panel } from '../ui/Panel';

function ResearchIllustration({ kind }: { kind: ResearchPreviewVisual }) {
  if (kind === 'irrigation') {
    return (
      <svg width="78" height="54" viewBox="0 0 78 54" fill="none" aria-hidden="true" className="shrink-0 rounded-[8px] border border-[rgba(112,66,20,0.16)] bg-[#F5F2E9]">
        <path d="M6 42 L26 24 L50 24 L72 42 Z" fill="#C8D5B9" />
        <rect x="18" y="34" width="42" height="8" rx="1.5" fill="#704214" />
        <rect x="24" y="25" width="30" height="8" rx="1.5" fill="#7F5933" />
        <path d="M36 12 V38" stroke="#6FAAC4" strokeWidth="4" strokeLinecap="round" />
        <path d="M22 30 H56" stroke="#2E8B57" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'joinery') {
    return (
      <svg width="78" height="54" viewBox="0 0 78 54" fill="none" aria-hidden="true" className="shrink-0 rounded-[8px] border border-[rgba(112,66,20,0.16)] bg-[#F5F2E9]">
        <path d="M12 40 Q39 14 66 40" stroke="#7F5933" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M18 40 Q39 22 60 40" stroke="#EAAB6F" strokeWidth="2.5" fill="none" />
        <line x1="39" y1="18" x2="39" y2="42" stroke="#704214" strokeWidth="2.5" />
        <rect x="12" y="40" width="54" height="5" rx="1.5" fill="#8F9779" />
      </svg>
    );
  }
  return (
    <svg width="78" height="54" viewBox="0 0 78 54" fill="none" aria-hidden="true" className="shrink-0 rounded-[8px] border border-[rgba(112,66,20,0.16)] bg-[#F5F2E9]">
      <rect x="6" y="6" width="66" height="42" rx="4" fill="#1C324C" />
      <circle cx="24" cy="20" r="2" fill="#E1DE33" />
      <circle cx="38" cy="14" r="1.6" fill="#F5F2E9" />
      <circle cx="54" cy="22" r="2" fill="#E1DE33" />
      <path d="M24 20 L38 14 L54 22" stroke="#A9C7D8" strokeWidth="1" strokeDasharray="3 2" />
      <path d="M14 38 Q39 28 64 38" stroke="#6FAAC4" strokeWidth="2" fill="none" />
    </svg>
  );
}

interface ResearchTrackProps {
  world: WorldState;
  onStartResearch: (topic: ResearchTopic) => boolean;
}

export function ResearchTrack({ world, onStartResearch }: ResearchTrackProps) {
  return (
    <Panel tone="linen" className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#030001]">
            Island Research Track
          </h2>
          <p className="text-xs text-[#5E574C]">
            Unlock Terraced Farms through Terrace Irrigation study; later studies are marked as upcoming previews.
          </p>
        </div>
        <BookOpen className="w-5 h-5 text-[#704214] shrink-0" aria-hidden="true" />
      </div>

      <div className="space-y-3">
        {RESEARCH_TOPICS.map((topic) => {
          const isUnlocked = world.unlockedResearchIds.includes(topic.id);
          const check = canStartResearch(world, topic);

          return (
            <div
              key={topic.id}
              className="rounded-[12px] border border-[rgba(112,66,20,0.16)] bg-[#FAF8F2] p-3.5 flex flex-col sm:flex-row gap-3.5"
            >
              <ResearchIllustration kind={topic.previewVisual} />

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-display text-base font-semibold text-[#030001]">
                    {topic.title}
                  </p>
                  <span className="text-[11px] font-medium text-[#52796F]">
                    {topic.era}
                  </span>
                </div>

                <p className="text-xs text-[#3B352C]">{topic.summary}</p>
                <p className="text-[11px] font-medium text-[#704214] tabular-nums">
                  Cost: {topic.apCost} AP · {topic.stoneCost} Stone · Effect: {topic.benefit}
                </p>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                  {!topic.implemented ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E574C]">
                      <Clock className="w-3.5 h-3.5 text-[#704214]" aria-hidden="true" />
                      <span>Coming in a future phase</span>
                    </span>
                  ) : isUnlocked ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#01411C]">
                      <Check className="w-4 h-4 text-[#2E8B57]" aria-hidden="true" />
                      <span>Research Complete · Terraced Farm Unlocked</span>
                    </span>
                  ) : (
                    <Button
                      variant="primary"
                      disabled={!check.allowed}
                      onClick={() => onStartResearch(topic)}
                      className="px-3.5 py-1.5 min-h-[36px] text-xs"
                    >
                      <FlaskConical className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {check.allowed
                          ? `Research (${topic.apCost} AP, ${topic.stoneCost} Stone)`
                          : check.reason}
                      </span>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
