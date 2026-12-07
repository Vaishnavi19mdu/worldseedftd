import type { SettlementEra } from './world';

export type ResearchPreviewVisual = 'irrigation' | 'joinery' | 'astrolabe';

export interface ResearchTopic {
  id: string;
  title: string;
  era: string;
  requiredEra?: SettlementEra;
  summary: string;
  apCost: number;
  stoneCost: number;
  benefit: string;
  implemented: boolean;
  previewVisual: ResearchPreviewVisual;
}
