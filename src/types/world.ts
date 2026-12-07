export type BiomeId = 'verdant' | 'arid' | 'frost';

export type WorldMode = 'peaceful' | 'standard' | 'challenge';

export type WorldEmblemId =
  | 'sprout_leaf'
  | 'hearth_flame'
  | 'compass_star'
  | 'wave_crescent'
  | 'pine_crown'
  | 'sun_terrace';

export type WorldTimeOfDay = 'dawn' | 'day' | 'sunset' | 'night';

export type TerrainKind = 'water' | 'shore' | 'meadow' | 'forest' | 'ridge';

export type SettlementEra = 'Sprout' | 'Hamlet' | 'Commons' | 'Harbor';

export interface ResourcePool {
  timber: number;
  stone: number;
  grain: number;
  harmony: number;
  gold: number;
}

export interface IslandTile {
  id: string;
  col: number;
  row: number;
  terrain: TerrainKind;
  elevation: number;
  buildingId: string | null;
  isExpansion?: boolean;
}

export interface BiomeDefinition {
  id: BiomeId;
  name: string;
  tagline: string;
  summary: string;
  canopyColor: string;
  secondaryCanopyColor: string;
  shoreColor: string;
  waterColor: string;
  deepWaterColor: string;
  rockColor: string;
  highlightColor: string;
  startingBonus: Partial<ResourcePool>;
}

export interface WorldModeSpec {
  id: WorldMode;
  name: string;
  subtitle: string;
  description: string;
  rules: string[];
  plannedNote?: string;
  startingResourceOffset: Partial<ResourcePool>;
  buildingCostDelta: number;
  actionGrainHarmonyBonus: number;
  dailyGrainDelta: number;
}

export interface WorldEmblemSpec {
  id: WorldEmblemId;
  label: string;
  meaning: string;
}

