import type { ResourcePool } from '../types';

export function formatDayLabel(day: number): string {
  return `Day ${day}`;
}

export function formatSignedDelta(value: number): string {
  if (value > 0) return `+${value}`;
  return `${value}`;
}

export function formatResourceSummary(delta: Partial<ResourcePool>): string {
  const parts: string[] = [];
  if (delta.timber) parts.push(`${formatSignedDelta(delta.timber)} Timber`);
  if (delta.stone) parts.push(`${formatSignedDelta(delta.stone)} Stone`);
  if (delta.grain) parts.push(`${formatSignedDelta(delta.grain)} Grain`);
  if (delta.harmony) parts.push(`${formatSignedDelta(delta.harmony)} Harmony`);
  if (delta.gold) parts.push(`${formatSignedDelta(delta.gold)} Gold`);
  return parts.length > 0 ? parts.join(' · ') : 'Balanced';
}
