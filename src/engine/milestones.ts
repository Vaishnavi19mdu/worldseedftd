import { ARCHIPELAGO_ISLANDS, BUILDING_CATALOG } from '../data';
import type { AtlasMilestone, WorldState } from '../types';

export interface MapPoint {
  x: number;
  y: number;
}

/**
 * Projects normalized island coordinates (u: 0=Cove .. 1=Northern Crest, v: -1..+1 breadth)
 * onto either the wide horizontal desktop canvas (1200x520) or vertical mobile canvas (560x820).
 */
export function projectLandscapeCoord(
  u: number,
  v: number,
  isVertical: boolean
): MapPoint {
  if (isVertical) {
    return {
      x: Math.round(280 + v * 192),
      y: Math.round(724 - u * 598),
    };
  }
  return {
    x: Math.round(135 + u * 930),
    y: Math.round(265 + v * 165),
  };
}

export function deriveAtlasMilestones(world: WorldState): AtlasMilestone[] {
  const milestones: AtlasMilestone[] = [];

  const firstHearth = world.buildings.find((b) => b.blueprintId === 'timber_hearth');
  milestones.push({
    id: 'ms-first-hearth',
    title: 'First Hearth Lit',
    status: 'achieved',
    dayAchieved: firstHearth?.builtOnDay ?? 1,
    summary: `The founding campfire and Timber Hearth of ${world.name} took shelter above the landing cove.`,
    discoveryNote: 'Settlers stacked cedar beams and raised the first warm lantern above the shore.',
    u: 0.22,
    v: 0.08,
    mapX: 245,
    mapY: 745,
    kind: 'hearth',
    relatedBuildingId: firstHearth?.instanceId,
  });

  milestones.push({
    id: 'ms-settlement-established',
    title: 'Landing Cove Surveyed',
    status: 'achieved',
    dayAchieved: 1,
    summary: `${world.population} settlers surveyed the lower meadows and marked safe footpaths inland.`,
    discoveryNote: `Initial landing along the ${world.biomeId} coast yielded clean timber and fresh water.`,
    u: 0.14,
    v: -0.34,
    mapX: 342,
    mapY: 678,
    kind: 'camp',
  });

  // Real constructed buildings from WorldState (beyond the initial hearth)
  const farm = world.buildings.find(
    (b) => b.blueprintId === 'small_farm' || b.blueprintId === 'terraced_garden'
  );
  if (farm) {
    const isTerraced = farm.blueprintId === 'terraced_garden';
    const bp = BUILDING_CATALOG.find((item) => item.id === farm.blueprintId);
    milestones.push({
      id: `ms-farm-${farm.instanceId}`,
      title: isTerraced ? 'Terraced Farm Carved' : 'First Small Farm Tilled',
      status: 'achieved',
      dayAchieved: farm.builtOnDay,
      summary: isTerraced
        ? 'Stepped retaining-wall furrows were carved along the sunlit slope for seasonal millet and herbs.'
        : 'A fenced small farm plot was tilled in the meadow to cultivate steady grain stores.',
      discoveryNote: `${bp?.name ?? 'Farm'} now contributes daily harvest yields.`,
      u: 0.36,
      v: -0.44,
      mapX: 196,
      mapY: 605,
      kind: 'garden',
      relatedBuildingId: farm.instanceId,
    });
  }

  const boathouse = world.buildings.find((b) => b.blueprintId === 'reed_boathouse');
  if (boathouse) {
    milestones.push({
      id: `ms-boathouse-${boathouse.instanceId}`,
      title: 'Reed Boathouse Moored',
      status: 'achieved',
      dayAchieved: boathouse.builtOnDay,
      summary: 'A timber pier and reed boathouse anchored the cove for fishing and strait crossings.',
      discoveryNote: 'Warm trade currents were logged along the landing headland.',
      u: 0.08,
      v: 0.42,
      mapX: 138,
      mapY: 805,
      kind: 'boathouse',
      relatedBuildingId: boathouse.instanceId,
    });
  }

  const quarry = world.buildings.find((b) => b.blueprintId === 'quarry_cairn');
  if (quarry) {
    milestones.push({
      id: `ms-quarry-${quarry.instanceId}`,
      title: 'Quarry Cairn Opened',
      status: 'achieved',
      dayAchieved: quarry.builtOnDay,
      summary: 'Stonecutters traced durable rock veins beyond the river bridge for future masonry.',
      discoveryNote: 'Cut stone blocks are now stockpiled above the crossing.',
      u: 0.54,
      v: 0.36,
      mapX: 365,
      mapY: 492,
      kind: 'quarry',
      relatedBuildingId: quarry.instanceId,
    });
  }

  const beacon = world.buildings.find((b) => b.blueprintId === 'watch_lantern');
  if (beacon) {
    milestones.push({
      id: `ms-beacon-${beacon.instanceId}`,
      title: 'Lantern Tower Raised',
      status: 'achieved',
      dayAchieved: beacon.builtOnDay,
      summary: 'A slender stone lookout now guides skiffs home beneath dusk and starlit skies.',
      discoveryNote: 'From its gallery, scouts surveyed the distant northern ridge.',
      u: 0.64,
      v: -0.14,
      mapX: 255,
      mapY: 432,
      kind: 'beacon',
      relatedBuildingId: beacon.instanceId,
    });
  }

  // Real unlocked research milestones
  if (world.unlockedResearchIds.includes('terrace_irrigation')) {
    milestones.push({
      id: 'ms-research-terrace',
      title: 'Terrace Irrigation Mastered',
      status: 'achieved',
      dayAchieved: Math.max(1, world.day),
      summary: 'Stone-lined water channels now feed upland furrows from the central stream.',
      discoveryNote: 'Terraced Farm designs and bonus grain irrigation are active.',
      u: 0.46,
      v: -0.08,
      mapX: 280,
      mapY: 540,
      kind: 'research',
    });
  }

  // Real archipelago discoveries charted beyond the initial 2 neighbors
  const initialNeighbors = new Set(['neighbor-oakhaven', 'neighbor-alder']);
  const extraDiscoveries = world.environmentEffects.exploredNeighborIds.filter(
    (id) => !initialNeighbors.has(id)
  );
  extraDiscoveries.forEach((nid, idx) => {
    const island = ARCHIPELAGO_ISLANDS.find((i) => i.id === nid);
    milestones.push({
      id: `ms-voyage-${nid}`,
      title: `Charted ${island?.name ?? 'Distant Horizon'}`,
      status: 'achieved',
      dayAchieved: Math.max(1, world.day),
      summary: `Coastal skiffs crossed the outer strait and logged sightings of ${island?.name ?? 'a neighbor shore'}.`,
      discoveryNote: island?.description ?? 'Maritime route added to the Archipelago Atlas.',
      u: 0.12 + idx * 0.08,
      v: 0.62,
      mapX: 165,
      mapY: 790,
      kind: 'voyage',
    });
  });

  // Real Land Expansion milestone after Day 3 unlock
  if (world.landExpansion?.expanded) {
    milestones.push({
      id: 'ms-land-expansion',
      title: 'Eastern Horizon Expanded',
      status: 'achieved',
      dayAchieved: world.landExpansion.expandedOnDay ?? Math.max(4, world.day),
      summary:
        'A connected +15% eastern coastal shelf emerged beyond the cove, adding four new buildable plots.',
      discoveryNote:
        'Surveyors charted fertile meadow, woodland, and shoreline ground across the newly expanded coast.',
      u: 0.56,
      v: 0.84,
      mapX: 430,
      mapY: 485,
      kind: 'ridge',
    });
  }

  // Sort achieved milestones chronologically by day, then keep uncharted frontiers at the end
  milestones.sort((a, b) => (a.dayAchieved ?? 999) - (b.dayAchieved ?? 999));

  const ridgeSurveyed = extraDiscoveries.length > 0 || world.buildings.length >= 4;
  milestones.push({
    id: 'ms-uncharted-ridge',
    title: 'Whispering Pine Ridge',
    status: ridgeSurveyed ? 'achieved' : 'uncharted',
    dayAchieved: ridgeSurveyed ? Math.max(1, world.day) : null,
    summary: ridgeSurveyed
      ? 'Highland lookouts cleared trails along Whispering Pine Ridge above the river valley.'
      : 'Highland slopes beyond the river crossing, veiled in coastal mist.',
    discoveryNote: ridgeSurveyed
      ? 'Scouts mapped timber stands and stone outcrops across the eastern crest.'
      : 'Grow your settlement or chart neighbor waters to lift mist from this ridge.',
    u: 0.77,
    v: 0.28,
    mapX: 324,
    mapY: 298,
    kind: 'ridge',
  });

  milestones.push({
    id: 'ms-uncharted-ruins',
    title: 'Northern Stone Ring',
    status: 'uncharted',
    dayAchieved: null,
    summary: 'Weathered monoliths glimpsed through high mist at the far edge of the island.',
    discoveryNote: 'Uncharted frontier · Awaits future expedition.',
    u: 0.91,
    v: -0.1,
    mapX: 262,
    mapY: 145,
    kind: 'ruins',
  });

  return milestones;
}
