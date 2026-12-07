export const WORLDSEED_PALETTE = {
  meadowGreen: '#2E8B57',
  lichenOlive: '#8F9779',
  deepPine: '#01411C',
  sunburstPollen: '#E1DE33',
  terracottaAmber: '#EAAB6F',
  cedarBark: '#7F5933',
  umberEarth: '#704214',
  sunlitSand: '#F7D9BC',
  stoneLinen: '#E2DFD2',
  obsidianInk: '#030001',
  parchment: '#F5F2E9',
  sageMist: '#C8D5B9',
  slateMoss: '#52796F',
  clayCoral: '#D9795B',
  tidewaterSky: '#A9C7D8',
} as const;

export type WorldseedColorKey = keyof typeof WORLDSEED_PALETTE;
