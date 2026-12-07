import type { AtlasIslandSpec, SailingRouteSpec } from '../types';

export const ARCHIPELAGO_ISLANDS: AtlasIslandSpec[] = [
  {
    id: 'home-fernhollow',
    name: 'Fernhollow',
    kind: 'home',
    biomeId: 'verdant',
    x: 205,
    y: 265,
    labelOffsetY: 84,
    era: 'Sprout',
    population: 7,
    stewardHandle: 'You (Architect)',
    knownResources: ['Timber', 'Grain', 'Stone', 'Harmony'],
    discoveredLandmarks: ['Landing Hearth', 'Cedar Spring', 'Tidewater Jetty'],
    relation: 'Home Island',
    description:
      'Your living settlement perched above tidewater coves, freshwater springs, and ancient cedar groves.',
    // Organic western multi-cove island
    silhouettePath:
      'M -68 -14 C -74 -44, -42 -66, -4 -62 C 32 -58, 66 -38, 72 -6 C 78 24, 52 56, 16 58 C -10 60, -24 44, -44 48 C -66 52, -74 16, -68 -14 Z',
    innerPath:
      'M -48 -10 C -50 -32, -24 -46, 2 -42 C 26 -38, 46 -22, 48 -4 C 50 18, 30 38, 6 38 C -16 38, -46 18, -48 -10 Z',
    accentHex: '#2E8B57',
    landmarkKind: 'hearth',
  },
  {
    id: 'neighbor-oakhaven',
    name: 'Oakhaven Reach',
    kind: 'neighbor',
    biomeId: 'verdant',
    x: 470,
    y: 162,
    labelOffsetY: 74,
    era: 'Commons',
    population: 28,
    stewardHandle: 'u/mosskeeper',
    knownResources: ['Orchard Grain', 'Cedar Timber', 'Herbs'],
    discoveredLandmarks: ['Twin-Bay Orchard', 'Timber Boathouse', 'Mossy Aqueduct'],
    relation: 'Allied',
    description:
      'A twin-bayed verdant peninsula famous for heirloom apple orchards and timber boathouses.',
    // Twin-crescent elongated peninsula
    silhouettePath:
      'M -64 6 C -66 -26, -34 -52, 8 -48 C 34 -45, 58 -36, 68 -14 C 76 6, 62 32, 36 36 C 14 40, 2 22, -16 32 C -36 44, -62 32, -64 6 Z',
    innerPath:
      'M -42 2 C -42 -18, -18 -34, 10 -30 C 32 -28, 46 -16, 46 -2 C 46 14, 24 22, 6 18 C -14 14, -42 22, -42 2 Z',
    accentHex: '#8F9779',
    landmarkKind: 'orchard',
  },
  {
    id: 'neighbor-bramble',
    name: 'Bramble Mesa',
    kind: 'neighbor',
    biomeId: 'arid',
    x: 685,
    y: 355,
    labelOffsetY: 78,
    era: 'Hamlet',
    population: 16,
    stewardHandle: 'u/tidereader',
    knownResources: ['Sandstone', 'Desert Dates', 'Terracotta Clay'],
    discoveredLandmarks: ['Redrock Canyon', 'Emerald Oasis Pool', 'Adobe Kilns'],
    relation: 'Curious',
    description:
      'Sun-baked sandstone bluffs stepped around an emerald spring canyon and warm adobe kilns.',
    // Broad stepped headland & canyon notch
    silhouettePath:
      'M -62 -24 C -36 -50, 16 -56, 54 -34 C 76 -20, 74 16, 54 38 C 32 58, -12 52, -40 40 C -68 28, -80 0, -62 -24 Z',
    innerPath:
      'M -38 -14 C -18 -32, 16 -34, 38 -20 C 52 -10, 48 16, 32 26 C 12 36, -24 26, -38 12 Z',
    accentHex: '#D9795B',
    landmarkKind: 'mesa',
  },
  {
    id: 'neighbor-alder',
    name: 'Alder Frostpeak',
    kind: 'neighbor',
    biomeId: 'frost',
    x: 915,
    y: 175,
    labelOffsetY: 82,
    era: 'Harbor',
    population: 41,
    stewardHandle: 'u/stonecarver',
    knownResources: ['Granite', 'Spruce Timber', 'Lantern Oil'],
    discoveredLandmarks: ['Twin Glacial Peaks', 'North Pine Fjord', 'Coastal Beacon Tower'],
    relation: 'Allied',
    description:
      'Twin glacial peaks towering above deep pine fjords and a tall coastal stone beacon.',
    // Angular Nordic fjord silhouette
    silhouettePath:
      'M -72 14 L -56 -28 L -18 -58 L 28 -48 L 66 -18 L 70 22 L 32 46 L -4 34 L -38 48 Z',
    innerPath:
      'M -42 8 L -28 -22 L -6 -36 L 24 -28 L 44 -6 L 38 20 L 6 24 L -26 24 Z',
    accentHex: '#52796F',
    landmarkKind: 'frostpeak',
  },
  {
    id: 'neighbor-saffron',
    name: 'Saffron Atoll',
    kind: 'neighbor',
    biomeId: 'verdant',
    x: 1055,
    y: 365,
    labelOffsetY: 72,
    era: 'Sprout',
    population: null,
    stewardHandle: 'u/reedweaver',
    knownResources: ['Sea Salt', 'Reed Fiber', 'Tide Grain'],
    discoveredLandmarks: ['Turquoise Lagoon Ring', 'Drifting Reed Rafts', 'Tidebar Shoals'],
    relation: 'Distant',
    description:
      'A crescent sandbar ring cradling calm turquoise shallows, wild reeds, and drifting rafts.',
    // Crescent reef / lagoon arc
    silhouettePath:
      'M -56 -16 C -40 -52, 20 -56, 52 -24 C 66 -8, 60 28, 32 42 C 12 52, 8 34, 24 20 C 36 8, 30 -18, 6 -24 C -18 -30, -34 -6, -28 16 C -22 32, -46 38, -56 16 Z',
    innerPath:
      'M -42 -6 C -30 -32, 12 -36, 36 -14 C 46 -2, 42 18, 24 26 C 32 10, 26 -14, 2 -18 C -20 -22, -32 -4, -34 10 Z',
    accentHex: '#EAAB6F',
    landmarkKind: 'atoll',
  },
];

export const ARCHIPELAGO_ROUTES: SailingRouteSpec[] = [
  {
    id: 'route-home-oakhaven',
    fromId: 'home-fernhollow',
    toId: 'neighbor-oakhaven',
    path: 'M 255 245 Q 355 182 415 178',
    start: [255, 245],
    control: [355, 182],
    end: [415, 178],
    vesselX: 335,
    vesselY: 196,
  },
  {
    id: 'route-home-bramble',
    fromId: 'home-fernhollow',
    toId: 'neighbor-bramble',
    path: 'M 262 292 Q 465 372 620 356',
    start: [262, 292],
    control: [465, 372],
    end: [620, 356],
    vesselX: 446,
    vesselY: 335,
  },
  {
    id: 'route-oakhaven-alder',
    fromId: 'neighbor-oakhaven',
    toId: 'neighbor-alder',
    path: 'M 535 162 Q 715 128 848 168',
    start: [535, 162],
    control: [715, 128],
    end: [848, 168],
    vesselX: 702,
    vesselY: 146,
  },
  {
    id: 'route-bramble-alder',
    fromId: 'neighbor-bramble',
    toId: 'neighbor-alder',
    path: 'M 738 320 Q 832 270 886 216',
    start: [738, 320],
    control: [832, 270],
    end: [886, 216],
    vesselX: 814,
    vesselY: 266,
  },
  {
    id: 'route-bramble-saffron',
    fromId: 'neighbor-bramble',
    toId: 'neighbor-saffron',
    path: 'M 754 366 Q 890 404 995 376',
    start: [754, 366],
    control: [890, 404],
    end: [995, 376],
    vesselX: 880,
    vesselY: 384,
  },
];
