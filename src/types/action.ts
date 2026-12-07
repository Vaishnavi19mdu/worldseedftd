import type { ResourcePool } from './world';

export type ActionCategory = 'gather' | 'steward' | 'voyage';

export type MapHighlightZone =
  | 'forest'
  | 'headland'
  | 'commons'
  | 'cove'
  | 'building';

export interface IslandActionDefinition {
  id: string;
  label: string;
  category: ActionCategory;
  summary: string;
  energyCost: number;
  resourceDelta: Partial<ResourcePool>;
  oncePerDay: boolean;
  highlightZone: MapHighlightZone;
  completionMessage: string;
}

export interface ActionLogItem {
  id: string;
  actionId: string;
  label: string;
  day: number;
  summary: string;
  resourceDelta?: Partial<ResourcePool>;
  apSpent?: number;
}

export interface ActionFeedbackNotice {
  id: string;
  title: string;
  apSpent: number;
  resourceDelta: Partial<ResourcePool>;
  highlightZone: MapHighlightZone;
  mapMessage: string;
  tileId?: string;
  actionId: string;
}
