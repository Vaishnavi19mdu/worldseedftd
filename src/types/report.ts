import type { ResourcePool } from './world';

export type ChronicleTone = 'flourish' | 'steady' | 'weather';

export interface ChronicleEntry {
  id: string;
  title: string;
  note: string;
  tone: ChronicleTone;
}

export interface DailyReport {
  day: number;
  seasonLabel: string;
  weatherLabel: string;
  netDelta: Partial<ResourcePool>;
  entries: ChronicleEntry[];
  generatedAtIso: string;
}

export type MilestoneKind =
  | 'hearth'
  | 'camp'
  | 'garden'
  | 'quarry'
  | 'boathouse'
  | 'beacon'
  | 'research'
  | 'voyage'
  | 'ridge'
  | 'ruins';

export interface AtlasMilestone {
  id: string;
  title: string;
  status: 'achieved' | 'uncharted';
  dayAchieved: number | null;
  summary: string;
  discoveryNote: string;
  /** Normalized progression along island axis (0 = Starting Cove, 1 = Northern Crest) */
  u: number;
  /** Normalized cross-island lateral coordinate (-1 .. +1) */
  v: number;
  /** Legacy fallback coordinates */
  mapX: number;
  mapY: number;
  kind: MilestoneKind;
  relatedBuildingId?: string;
}
