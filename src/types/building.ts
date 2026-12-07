import type { ResourcePool, TerrainKind } from './world';

export type BuildingCategory = 'shelter' | 'harvest' | 'craft' | 'landmark';

export interface BuildingBlueprint {
  id: string;
  name: string;
  category: BuildingCategory;
  summary: string;
  apCost: number;
  cost: Partial<ResourcePool>;
  dailyYield: Partial<ResourcePool>;
  allowedTerrain: TerrainKind[];
  accentColor: string;
  requiresResearchId?: string;
}

export interface PlacedBuilding {
  instanceId: string;
  blueprintId: string;
  tileId: string;
  builtOnDay: number;
  upgraded?: boolean;
  upgradedOnDay?: number;
}
