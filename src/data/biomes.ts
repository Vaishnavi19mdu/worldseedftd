import type { BiomeDefinition, BiomeId } from '../types';
import { WORLDSEED_PALETTE } from '../utilities/palette';

export const BIOME_CATALOG: Record<BiomeId, BiomeDefinition> = {
  verdant: {
    id: 'verdant',
    name: 'Verdant',
    tagline: 'Mossy pine canopies, freshwater streams & fertile terraces',
    summary:
      'Lush grass meadows, layered oak and pine canopies, mossy boulders, and clear spring-fed waterfalls cascading into calm sea coves.',
    canopyColor: WORLDSEED_PALETTE.meadowGreen,
    secondaryCanopyColor: WORLDSEED_PALETTE.deepPine,
    shoreColor: WORLDSEED_PALETTE.sageMist,
    waterColor: WORLDSEED_PALETTE.tidewaterSky,
    deepWaterColor: WORLDSEED_PALETTE.slateMoss,
    rockColor: WORLDSEED_PALETTE.lichenOlive,
    highlightColor: WORLDSEED_PALETTE.sunburstPollen,
    startingBonus: { grain: 6, timber: 5 },
  },
  arid: {
    id: 'arid',
    name: 'Arid',
    tagline: 'Sculpted sandstone cliffs, desert oasis & warm terracotta slopes',
    summary:
      'Sun-baked sandstone plateaus, dry canyons, desert scrub, and hidden palm oases ringed by warm amber shoals.',
    canopyColor: WORLDSEED_PALETTE.lichenOlive,
    secondaryCanopyColor: WORLDSEED_PALETTE.cedarBark,
    shoreColor: WORLDSEED_PALETTE.sunlitSand,
    waterColor: WORLDSEED_PALETTE.terracottaAmber,
    deepWaterColor: WORLDSEED_PALETTE.umberEarth,
    rockColor: WORLDSEED_PALETTE.clayCoral,
    highlightColor: WORLDSEED_PALETTE.terracottaAmber,
    startingBonus: { stone: 6, harmony: 4 },
  },
  frost: {
    id: 'frost',
    name: 'Frost',
    tagline: 'Snow-draped ridges, frosted pines & glowing hearth windows',
    summary:
      'Crisp alpine snowfields, glacial ice shelves, frosted evergreen groves, and quiet lantern-lit settlements over pale tidewater.',
    canopyColor: WORLDSEED_PALETTE.deepPine,
    secondaryCanopyColor: WORLDSEED_PALETTE.slateMoss,
    shoreColor: WORLDSEED_PALETTE.parchment,
    waterColor: WORLDSEED_PALETTE.tidewaterSky,
    deepWaterColor: WORLDSEED_PALETTE.slateMoss,
    rockColor: WORLDSEED_PALETTE.stoneLinen,
    highlightColor: WORLDSEED_PALETTE.sageMist,
    startingBonus: { stone: 5, timber: 5 },
  },
};

export const BIOME_LIST: BiomeDefinition[] = [
  BIOME_CATALOG.verdant,
  BIOME_CATALOG.arid,
  BIOME_CATALOG.frost,
];
