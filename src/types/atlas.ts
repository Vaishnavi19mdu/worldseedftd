import type { BiomeId, SettlementEra } from './world';

export type AtlasIslandKind = 'home' | 'neighbor';

export interface AtlasIslandSpec {
  id: string;
  name: string;
  kind: AtlasIslandKind;
  biomeId: BiomeId;
  x: number;
  y: number;
  labelOffsetY: number;
  era: SettlementEra;
  population: number | null;
  stewardHandle: string;
  knownResources: string[];
  discoveredLandmarks: string[];
  relation: string;
  description: string;
  silhouettePath: string;
  innerPath: string;
  accentHex: string;
  landmarkKind: 'hearth' | 'orchard' | 'mesa' | 'frostpeak' | 'atoll';
}

export interface SailingRouteSpec {
  id: string;
  fromId: string;
  toId: string;
  path: string;
  start: [number, number];
  control: [number, number];
  end: [number, number];
  vesselX: number;
  vesselY: number;
}

export interface ArchipelagoWorldEvent {
  id: string;
  title: string;
  summary: string;
  status: 'active' | 'preview';
  relatedIslandId?: string;
}
