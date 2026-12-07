import type { AreaUnit } from './units.ts';

export interface EstimateInput {
  area: number;
  allowance: number;
  coverage: number;
  unit: AreaUnit;
}

function amount(value: unknown, min: number, max: number, label: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
    throw new Error(`${label} must be between ${min} and ${max}.`);
  }
  return value;
}

export function estimateInput(data: unknown): EstimateInput {
  if (!data || typeof data !== 'object' || !('area' in data) || !('allowance' in data) || !('coverage' in data) ||
    !('unit' in data) || (data.unit !== 'm2' && data.unit !== 'ft2')) throw new Error('Check the areas, allowance and unit.');
  return {
    area: amount(data.area, 0.01, 1_000_000, 'Measured area'),
    allowance: amount(data.allowance, 0, 100, 'Allowance percentage'),
    coverage: amount(data.coverage, 0.01, 1_000_000, 'Package coverage'),
    unit: data.unit,
  };
}

export function quantityEstimate(input: EstimateInput) {
  const { area, allowance, coverage } = estimateInput(input);
  const required = area * (1 + allowance / 100);
  const quotient = required / coverage;
  const integer = Math.round(quotient);
  const closeToInteger = Math.abs(integer - quotient) <= 4 * Number.EPSILON * quotient;
  return { required, packages: closeToInteger ? integer : Math.ceil(quotient) };
}
