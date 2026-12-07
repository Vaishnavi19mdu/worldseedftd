import type {
  ArchitectAppearance,
  ArchitectHeadgearId,
  ArchitectMetallicDetail,
} from '../types';

export interface ArchitectHeadgearSpec {
  id: ArchitectHeadgearId;
  label: string;
  description: string;
}

export interface ArchitectMetallicSpec {
  id: ArchitectMetallicDetail;
  label: string;
  primaryHex: string;
  highlightHex: string;
  strokeHex: string;
}

export const ARCHITECT_METALLIC_SPECS: Record<
  ArchitectMetallicDetail,
  ArchitectMetallicSpec
> = {
  gold: {
    id: 'gold',
    label: 'Warm Gold',
    primaryHex: '#DFB643',
    highlightHex: '#F3DC7A',
    strokeHex: '#704214',
  },
  silver: {
    id: 'silver',
    label: 'Burnished Silver',
    primaryHex: '#C7D2DA',
    highlightHex: '#EDF2F6',
    strokeHex: '#465460',
  },
};

export const ARCHITECT_HEADGEAR_CATALOG: ArchitectHeadgearSpec[] = [
  {
    id: 'simple_circlet',
    label: 'Ornamental Circlet',
    description: 'Slender wrought band with a quiet central crest.',
  },
  {
    id: 'golden_leaf_circlet',
    label: 'Golden Leaf Circlet',
    description: 'Delicate woven laurel leaves forged in warm gold.',
  },
  {
    id: 'silver_leaf_circlet',
    label: 'Silver Leaf Circlet',
    description: 'Fine silvered willow leaves curving around the brow.',
  },
  {
    id: 'small_crown',
    label: 'Steward’s Crown',
    description: 'Refined low-profile crown with three measured spires.',
  },
  {
    id: 'jeweled_headband',
    label: 'Jeweled Headband',
    description: 'Embroidered brow band inset with an emerald stone.',
  },
  {
    id: 'nature_crown',
    label: 'Nature Crown',
    description: 'Twined living oak sprigs and tiny sunlit blossoms.',
  },
  {
    id: 'ceremonial_headpiece',
    label: 'Ceremonial Headpiece',
    description: 'Arching heraldic crest worn for council gatherings.',
  },
  {
    id: 'simple_headband',
    label: 'Traveler’s Headband',
    description: 'Practical woven cloth band fastened with a clasp.',
  },
];

export const DEFAULT_ARCHITECT_APPEARANCE: ArchitectAppearance = {
  metallicDetail: 'gold',
  headgearId: 'simple_circlet',
  homeBuildingId: 'bld-initial-hearth',
  homeAnchorXZ: { x: 0.72, z: 0.64 },
};

export function getArchitectMetallicSpec(
  detail?: ArchitectMetallicDetail
): ArchitectMetallicSpec {
  return ARCHITECT_METALLIC_SPECS[detail === 'silver' ? 'silver' : 'gold'];
}

export function getArchitectHeadgearSpec(
  headgearId?: ArchitectHeadgearId
): ArchitectHeadgearSpec {
  return (
    ARCHITECT_HEADGEAR_CATALOG.find((item) => item.id === headgearId) ??
    ARCHITECT_HEADGEAR_CATALOG[0]
  );
}
