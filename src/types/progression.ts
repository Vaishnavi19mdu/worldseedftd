export type AchievementKind =
  | 'action'
  | 'building'
  | 'farm'
  | 'research'
  | 'discovery'
  | 'leadership'
  | 'day'
  | 'level'
  | 'milestone';

export interface AchievementRecord {
  id: string;
  kind: AchievementKind;
  title: string;
  description: string;
  xp: number;
  day: number;
  unlockedAtIso: string;
}

export interface XpBreakdown {
  stewardship: number;
  civilization: number;
  natureAndCommunity: number;
  total: number;
}

export interface DayCompletionSummary {
  completedDay: number;
  newDay: number;
  xpEarned: number;
  breakdown: XpBreakdown;
  previousTotalXp: number;
  newTotalXp: number;
  previousLevel: number;
  newLevel: number;
  leveledUp: boolean;
  levelBenefitNote: string | null;
  newAchievements: AchievementRecord[];
}

export interface ArchitectProgressionState {
  totalXp: number;
  level: number;
  lastCompletedDayAwarded: number;
  awardedRewardIds: string[];
  achievements: AchievementRecord[];
}

export interface AudioPreferences {
  enabled: boolean;
  volume: number;
}
