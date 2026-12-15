export type AreaUnit = 'm2' | 'ft2';

const feetPerSquareMetre = 1 / (0.3048 ** 2);

export function convertArea(value: number, from: AreaUnit, to: AreaUnit): number {
  if (!Number.isFinite(value) || value < 0) throw new Error('Area must be a non-negative number.');
  if (from === to) return value;
  return from === 'ft2' ? value / feetPerSquareMetre : value * feetPerSquareMetre;
}
