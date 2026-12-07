import type { BiomeId, SettlementEra } from './world';

export type NeighborRelation = 'Allied' | 'Curious' | 'Distant';

export interface NeighborIsland {
  id: string;
  name: string;
  stewardHandle: string;
  biomeId: BiomeId;
  era: SettlementEra;
  dayCount: number;
  population: number;
  relation: NeighborRelation;
  specialty: string;
  motto: string;
}
