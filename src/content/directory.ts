import type { Slug } from '../lib/tools.ts';
import { topicLinks } from './v104-topics.ts';
import { expansionDirectory } from '../lib/expansion.ts';

export const categories = {
  decorating: 'Painting & decorating',
  flooring: 'Flooring & tiling',
  construction: 'Construction materials',
  garden: 'Garden & landscaping',
  roofing: 'Roofing materials',
  carpentry: 'Decking & trim',
  measurement: 'Area & volume measurements',
  planning: 'Project planning',
} as const;
export type Category = keyof typeof categories;

export const directoryData: Record<Slug, { category: Category; terms: string; related: readonly Slug[] }> = {
  ...expansionDirectory,
  paint: { category: 'decorating', terms: 'roller coverage coats wall primer cans', related: ['exterior-paint', 'wallpaper', 'drywall'] },
  flooring: { category: 'flooring', terms: 'wood boards laminate vinyl underlay floor', related: ['square-footage', 'carpet', 'baseboard'] },
  tile: { category: 'flooring', terms: 'ceramic porcelain bathroom splashback wall floor grout', related: ['flooring', 'grout', 'tile-adhesive'] },
  concrete: { category: 'construction', terms: 'cement slab ready mix bags cubic yards volume', related: ['concrete-footing', 'cubic-yard', 'sand'] },
  pavers: { category: 'garden', terms: 'patio path paving block walkway courtyard', related: ['paver-base', 'polymeric-sand', 'decking'] },
  brick: { category: 'construction', terms: 'brickwork masonry mortar wall running bond pallet', related: ['mortar', 'concrete-block', 'retaining-wall-blocks'] },
  gravel: { category: 'garden', terms: 'stone aggregate driveway tonne ton tons tonnage depth', related: ['sand', 'paver-base', 'mulch'] },
  insulation: { category: 'construction', terms: 'batt roll loft attic wall insulation coverage packages thermal estimate', related: ['drywall', 'shingles', 'metal-roof'] },
  mulch: { category: 'garden', terms: 'garden landscaping bark wood chips cubic yards bags litres liters top up bed', related: ['raised-bed-soil', 'sod', 'grass-seed'] },
  wallpaper: { category: 'decorating', terms: 'roll strips drops pattern wallcovering walls', related: ['paint', 'baseboard', 'drywall'] },
};

for (const [slug,related] of Object.entries(topicLinks)) directoryData[slug as Slug].related=related;

export function searchTerms(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/[a-z0-9]+/g) ?? [];
}
