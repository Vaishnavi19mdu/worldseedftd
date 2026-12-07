export interface ClothingPalette {
  id: string;
  label: string;
  hex: string;
  trimHex: string;
}

export type SettlerRole = 'farmer' | 'forager' | 'builder' | 'steward' | 'explorer';

export interface SettlerActivityPlan {
  id: string;
  role: SettlerRole;
  homeX: number;
  homeZ: number;
  workX: number;
  workZ: number;
  radius: number;
  speed: number;
  phase: number;
  goldDepositId?: string;
  goldTargetX?: number;
  goldTargetZ?: number;
}
