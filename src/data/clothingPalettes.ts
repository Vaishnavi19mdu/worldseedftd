import type { ClothingPalette } from '../types';

export const CLOTHING_PALETTES: ClothingPalette[] = [
  { id: 'forest_green', label: 'Forest Green', hex: '#2E8B57', trimHex: '#01411C' },
  { id: 'sage', label: 'Sage', hex: '#8F9779', trimHex: '#52796F' },
  { id: 'ocean_blue', label: 'Ocean Blue', hex: '#2B6A88', trimHex: '#184056' },
  { id: 'sky_blue', label: 'Sky Blue', hex: '#A9C7D8', trimHex: '#52796F' },
  { id: 'terracotta', label: 'Terracotta', hex: '#D9795B', trimHex: '#704214' },
  { id: 'warm_amber', label: 'Warm Amber', hex: '#EAAB6F', trimHex: '#7F5933' },
  { id: 'burgundy', label: 'Burgundy', hex: '#86303D', trimHex: '#4E1A22' },
  { id: 'lavender', label: 'Lavender', hex: '#8E7DB3', trimHex: '#514472' },
  { id: 'ivory', label: 'Ivory', hex: '#F5F2E9', trimHex: '#7F5933' },
  { id: 'charcoal', label: 'Charcoal', hex: '#2E3136', trimHex: '#704214' },
];

export function getClothingPalette(colorId?: string): ClothingPalette {
  return (
    CLOTHING_PALETTES.find((palette) => palette.id === colorId) ??
    CLOTHING_PALETTES[0]
  );
}
