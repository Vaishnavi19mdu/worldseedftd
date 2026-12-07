import { ARCHIPELAGO_ISLANDS, ARCHIPELAGO_ROUTES } from '../data';
import type { ArchipelagoWorldEvent, SailingRouteSpec, WorldState } from '../types';

export interface BezierSample {
  x: number;
  y: number;
  angleDeg: number;
}

/**
 * Evaluates a quadratic Bezier route curve at normalized parameter t in [0, 1]
 * and returns exact coordinates plus tangent heading angle in degrees.
 */
export function evaluateQuadraticBezier(
  start: [number, number],
  control: [number, number],
  end: [number, number],
  t: number
): BezierSample {
  const clamped = Math.max(0, Math.min(1, t));
  const inv = 1 - clamped;

  const x =
    inv * inv * start[0] +
    2 * inv * clamped * control[0] +
    clamped * clamped * end[0];
  const y =
    inv * inv * start[1] +
    2 * inv * clamped * control[1] +
    clamped * clamped * end[1];

  // Derivative B'(t) for smooth ship orientation along water current
  const dx =
    2 * inv * (control[0] - start[0]) + 2 * clamped * (end[0] - control[0]);
  const dy =
    2 * inv * (control[1] - start[1]) + 2 * clamped * (end[1] - control[1]);

  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x, y, angleDeg };
}

export interface ActiveVesselPlan {
  id: string;
  route: SailingRouteSpec;
  speed: number;
  phaseOffset: number;
  pingPong: boolean;
  label: string;
}

export function getActiveSailingVessels(world: WorldState | null): ActiveVesselPlan[] {
  const exploredIds = new Set(
    world?.environmentEffects.exploredNeighborIds ?? [
      'neighbor-oakhaven',
      'neighbor-alder',
    ]
  );
  exploredIds.add('home-fernhollow');

  const voyageCount = world?.environmentEffects.voyageCount ?? 0;

  return ARCHIPELAGO_ROUTES.filter((route, index) => {
    const bothKnown = exploredIds.has(route.fromId) && exploredIds.has(route.toId);
    // Always sail established allied routes; unlock outer lanes as charted or voyaged
    return bothKnown || (voyageCount > 0 && index === 1);
  }).map((route, idx) => {
    const dest = ARCHIPELAGO_ISLANDS.find((isl) => isl.id === route.toId);
    return {
      id: `vessel-${route.id}`,
      route,
      speed: 0.042 + idx * 0.008,
      phaseOffset: idx * 0.27,
      pingPong: true,
      label: dest ? `Trade skiff toward ${dest.name}` : 'Archipelago skiff',
    };
  });
}

export function deriveArchipelagoEvents(
  world: WorldState | null
): ArchipelagoWorldEvent[] {
  const exploredCount =
    world?.environmentEffects.exploredNeighborIds.length ?? 2;
  const voyageCount = world?.environmentEffects.voyageCount ?? 0;
  const newlyDiscovered = world?.environmentEffects.newlyDiscoveredIslandId;

  const events: ArchipelagoWorldEvent[] = [];

  if (newlyDiscovered) {
    const island = ARCHIPELAGO_ISLANDS.find((i) => i.id === newlyDiscovered);
    if (island) {
      events.push({
        id: `evt-discovery-${island.id}`,
        title: `New Charting: ${island.name}`,
        summary: `Coastal soundings confirmed off ${island.name}. Inspect its silhouette on the atlas.`,
        status: 'active',
        relatedIslandId: island.id,
      });
    }
  }

  events.push({
    id: 'evt-trade-currents',
    title: 'Warm Trade Currents',
    summary:
      voyageCount > 0
        ? `${voyageCount} straight voyage${voyageCount === 1 ? '' : 's'} logged · ${exploredCount} of 4 neighbor islands charted.`
        : 'Lantern skiffs ply steady routes between Fernhollow, Oakhaven Reach, and Alder Frostpeak.',
    status: 'active',
    relatedIslandId: 'neighbor-oakhaven',
  });

  events.push({
    id: 'evt-seasonal-exchange-preview',
    title: 'Seasonal Maritime Festival (Preview)',
    summary:
      'Cooperative harbor caravans and cross-island gift exchanges will open in a future Shared Universe update.',
    status: 'preview',
    relatedIslandId: 'neighbor-alder',
  });

  return events;
}
