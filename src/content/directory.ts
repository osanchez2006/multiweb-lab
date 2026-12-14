import type { Slug } from '../lib/tools.ts';

export const categories = {
  decorating: 'Painting & decorating',
  flooring: 'Flooring & tiling',
  construction: 'Construction materials',
  garden: 'Garden & landscaping',
  planning: 'Project planning',
} as const;
export type Category = keyof typeof categories;

export const directoryData: Record<Slug, { category: Category; terms: string; related: readonly Slug[] }> = {
  paint: { category: 'decorating', terms: 'roller coverage coats wall primer cans', related: ['wallpaper', 'flooring', 'tile'] },
  flooring: { category: 'flooring', terms: 'wood boards laminate vinyl underlay floor', related: ['tile', 'paint', 'insulation'] },
  tile: { category: 'flooring', terms: 'ceramic porcelain bathroom splashback wall floor grout', related: ['flooring', 'pavers', 'paint'] },
  concrete: { category: 'construction', terms: 'cement slab ready mix bags cubic yards volume', related: ['gravel', 'brick', 'pavers'] },
  pavers: { category: 'garden', terms: 'patio path paving block walkway courtyard', related: ['gravel', 'concrete', 'brick'] },
  brick: { category: 'construction', terms: 'brickwork masonry mortar wall running bond pallet', related: ['concrete', 'pavers', 'gravel'] },
  gravel: { category: 'garden', terms: 'stone aggregate driveway tonne ton tons tonnage depth', related: ['pavers', 'concrete', 'mulch'] },
  insulation: { category: 'construction', terms: 'batt roll loft attic wall insulation coverage packages thermal estimate', related: ['flooring', 'paint', 'brick'] },
  mulch: { category: 'garden', terms: 'garden landscaping bark wood chips cubic yards bags litres liters top up bed', related: ['gravel', 'pavers', 'concrete'] },
  wallpaper: { category: 'decorating', terms: 'roll strips drops pattern wallcovering walls', related: ['paint', 'tile', 'flooring'] },
};

export function searchTerms(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/[a-z0-9]+/g) ?? [];
}
