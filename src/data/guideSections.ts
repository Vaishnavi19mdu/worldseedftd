export type GuideSectionId =
  | 'welcome'
  | 'island'
  | 'resources'
  | 'action-points'
  | 'stewardship'
  | 'growth'
  | 'farming-research'
  | 'nature'
  | 'universe'
  | 'journal';

export interface GuideResourceItem {
  name: string;
  role: string;
}

export interface GuideSection {
  id: GuideSectionId;
  title: string;
  shortNote: string;
  lead: string;
  points: string[];
  availabilityNote: string;
  resources?: GuideResourceItem[];
}

export const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'welcome',
    title: 'Welcome Architect',
    shortNote: 'Your role as island founder and steward.',
    lead: 'You are the Architect of a living civilization. Shape your island, guide its inhabitants, and watch your world evolve day by day.',
    points: [
      'Choose a biome and seed phrase when founding your world to sculpt its shoreline, streams, and groves.',
      'Customize your civilization’s tunic and cloak color under Civilization Identity—every villager carries that color across the island.',
      'Pull the braided rope tucked along the top edge anytime to sweep visual daylight through Dawn, Day, Sunset, and Night.',
    ],
    availabilityNote: 'Playable now: World creation, 3D island inspection, clothing colors, and pull-cord sky preview.',
  },
  {
    id: 'island',
    title: 'Your Island',
    shortNote: 'Biomes, terrain regions, and Land Expansion.',
    lead: 'Your island is a continuous 3D diorama beginning with 25 selectable regions (5×5) that can expand +15% after Day 3.',
    points: [
      'Regions span shorelines, fertile meadows, forest groves, and rocky ridges shaped by Verdant, Arid, or Frost biomes.',
      'After completing Day 3, unlock Land Expansion to raise a connected eastern shelf (+15% surface area, +4 buildable plots).',
      'Tap any terrain plot to inspect its elevation and construct compatible buildings directly onto the landscape.',
    ],
    availabilityNote: 'Playable now: Continuous 3D terrain, plot inspector, Day 3 Land Expansion (+15%), and persistent environment props.',
  },
  {
    id: 'resources',
    title: 'Resources',
    shortNote: 'The six foundational WORLDSEED stores.',
    lead: 'Six core resources define the WORLDSEED economy as your settlement matures:',
    points: [
      'Timber, Stone, Grain, and Harmony are actively earned and spent today across building and stewardship.',
      'Full Food, Water, Energy, and Knowledge networks expand deeper in upcoming simulation phases.',
    ],
    resources: [
      { name: 'Food / Grain', role: 'Sustains inhabitants and grows from foraging, farms, and terraced fields.' },
      { name: 'Water', role: 'Supports hillside irrigation channels and coastal settlement survival.' },
      { name: 'Wood / Timber', role: 'Used for fences, farms, hearths, boats, and timber expansion.' },
      { name: 'Stone', role: 'Used for retaining walls, quarries, beacon towers, and masonry research.' },
      { name: 'Energy (AP)', role: 'Daily stewardship energy spent directing actions, construction, and study.' },
      { name: 'Knowledge', role: 'Guides research breakthroughs such as Terrace Irrigation and navigation charts.' },
    ],
    availabilityNote: 'Playable now: Timber, Stone, Grain, Harmony, and Daily AP. Water & Knowledge systems expand in future phases.',
  },
  {
    id: 'action-points',
    title: 'Action Points',
    shortNote: '3 daily AP for labor, building & research.',
    lead: 'Each new day begins with 3 fresh Action Points (AP) to guide your settlement.',
    points: [
      'Stewardship actions, building construction, and active research projects each spend AP.',
      'Action Points never carry over—use them thoughtfully before advancing the world clock.',
      'Pulling the day/night rope changes only lighting and villager mood, never your AP or day count.',
    ],
    availabilityNote: 'Playable now: Full 3-AP daily loop with automatic morning refresh.',
  },
  {
    id: 'stewardship',
    title: 'Daily Stewardship',
    shortNote: 'Four once-per-day efforts shaping the island.',
    lead: 'Direct four signature daily actions from Actions & Build, each available once per day:',
    points: [
      'Forage the Grove (1 AP): +4 Timber, +2 Grain — leaves foraging baskets at the forest edge.',
      'Gather Shorestone (1 AP): +4 Stone — stacks tide-washed boulders on the outer headland.',
      'Tend Village Commons (1 AP): +1 Grain, +3 Harmony — sets hearth tea seating and livens village life.',
      'Chart Neighbor Strait (2 AP): +2 Timber, +2 Grain, +4 Harmony — launches a lantern skiff and scouts a neighbor across the atlas.',
    ],
    availabilityNote: 'Playable now: All four actions, once-per-day locks, completion toasts, and map highlights.',
  },
  {
    id: 'growth',
    title: 'Civilization Growth',
    shortNote: 'Eras, structures, and settler behavior.',
    lead: 'As buildings rise and days pass, your village grows from Sprout into Hamlet, Commons, and Harbor.',
    points: [
      'Every completed structure draws a new settler to your island and contributes daily yields.',
      'Farmers tend fields, foragers walk forest paths, builders check stone sites, and villagers gather around hearths at dusk.',
      'At night, movement settles and warm lantern light glows from windows and watchtowers.',
    ],
    availabilityNote: 'Playable now: Era progression, population growth, and time/role-based 3D settlers.',
  },
  {
    id: 'farming-research',
    title: 'Farming & Research',
    shortNote: 'Small Farms now; Terraced Farms unlocked via study.',
    lead: 'Agriculture begins with a fenced Small Farm on open meadow ground before advancing to engineered terraces.',
    points: [
      'Small Farm (1 AP · 4 Timber, 1 Stone): Swaying vegetable rows, wooden fence, tool crate, and +3 daily Grain.',
      'Terrace Irrigation Channels (Research · 1 AP, 4 Stone): Playable study that unlocks the stepped Terraced Farm and grants +1 bonus Grain per Terraced Farm.',
      'Curved Cedar Joinery & Tide & Star Charts appear on the Research Track as previews for upcoming phases.',
    ],
    availabilityNote: 'Playable now: Small Farm & Terrace Irrigation research. Joinery & Star Charts arrive in a future phase.',
  },
  {
    id: 'nature',
    title: 'Nature and Environment',
    shortNote: 'Biome integrity, streams, and stewardship.',
    lead: 'Every biome—Verdant pines, Arid sandstone oases, and Frost peaks—keeps its own ecological rhythm.',
    points: [
      'Development respects streams, coastlines, and native flora rather than overwriting biome identity.',
      'Stewardship balances stonecraft and farming with Harmony so the commons flourish.',
    ],
    availabilityNote: 'Playable now: Biome-authentic flora & environment props. Full biodiversity/pollution meters arrive in future phases.',
  },
  {
    id: 'universe',
    title: 'Shared Universe',
    shortNote: 'Navigable parchment archipelago atlas & neighboring coves.',
    lead: 'Across the wide ocean surrounding your island lie Oakhaven Reach, Bramble Mesa, Alder Frostpeak, and Saffron Atoll.',
    points: [
      'Drag to pan, scroll or pinch to zoom, and click the corner Mini-Map on the hand-painted Archipelago Atlas to inspect any island.',
      'Send voyages via Chart Neighbor Strait to lift fog, reveal landmarks, light up discovery glows, and earn +50 XP.',
      'Sailing ships glide along charted sea routes and lanterns glow warmly when you pull the sky curtain toward Sunset or Night.',
    ],
    availabilityNote: 'Playable now: Navigable parchment atlas, Chart Strait discoveries & 3D Exploration Preview. Live multiplayer events arrive later.',
  },
  {
    id: 'journal',
    title: 'Field Journal',
    shortNote: '2D ascending map, XP rank & achievement history.',
    lead: 'Your Field Journal records every morning’s harvest, your Architect XP progression, and an upward 2D illustrated map of your journey.',
    points: [
      'Advancing a day presents a Day Completed popup with earned XP, level progress, and a celebration chime (adjustable in Chimes & Audio).',
      'Click milestones from the Starting Cove upward to review the exact day structures and discoveries occurred.',
      'Your persistent Achievement History logs every stewardship action, structure, research breakthrough, discovery, and rank-up.',
    ],
    availabilityNote: 'Playable now: 2D ascending world map, Day Completed rewards, Architect levels & Achievement History.',
  },
];

export function getContextualGuideSectionId(pathname: string): GuideSectionId {
  if (pathname.startsWith('/island')) return 'island';
  if (pathname.startsWith('/actions')) return 'stewardship';
  if (pathname.startsWith('/leader')) return 'welcome';
  if (pathname.startsWith('/report')) return 'journal';
  if (pathname.startsWith('/universe')) return 'universe';
  return 'welcome';
}
