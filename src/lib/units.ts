export type UnitSystem = 'metric' | 'imperial';
export type Dimension = 'length' | 'area' | 'tileLength' | 'volume' | 'coverage' | 'bulkVolume'
  | 'boardFoot' | 'yieldVolume' | 'bulkMass' | 'bagMass' | 'density' | 'number' | 'percent';

const squareFoot = 0.09290304;
const usGallon = 3.785411784;
const cubicFoot = 0.3048 ** 3;
const pound = 0.45359237;

const units: Record<Dimension, Record<UnitSystem, readonly [symbol: string, factor: number]>> = {
  length: { metric: ['m', 1], imperial: ['ft', 0.3048] },
  area: { metric: ['m²', 1], imperial: ['ft²', squareFoot] },
  tileLength: { metric: ['mm', 0.001], imperial: ['in', 0.0254] },
  volume: { metric: ['L', 1], imperial: ['US gal', usGallon] },
  coverage: { metric: ['m²/L', 1], imperial: ['ft²/US gal', squareFoot / usGallon] },
  bulkVolume: { metric: ['m³', 1], imperial: ['yd³', 0.9144 ** 3] },
  boardFoot: { metric: ['m³', 1], imperial: ['board ft', squareFoot * 0.0254] },
  yieldVolume: { metric: ['L', 0.001], imperial: ['ft³', cubicFoot] },
  bulkMass: { metric: ['t', 1000], imperial: ['US short ton', 2000 * pound] },
  bagMass: { metric: ['kg', 1], imperial: ['lb', pound] },
  density: { metric: ['kg/m³', 1], imperial: ['lb/ft³', pound / cubicFoot] },
  number: { metric: ['', 1], imperial: ['', 1] },
  percent: { metric: ['%', 1], imperial: ['%', 1] },
};

export function unitLabel(dimension: Dimension, system: UnitSystem): string {
  return units[dimension][system][0];
}

export function fromDisplay(value: number, dimension: Dimension, system: UnitSystem): number {
  return value * units[dimension][system][1];
}

export function toDisplay(value: number, dimension: Dimension, system: UnitSystem): number {
  return value / units[dimension][system][1];
}

export function inputNumber(value: number, dimension: Dimension, system: UnitSystem): string {
  return String(Number(toDisplay(value, dimension, system).toPrecision(12)));
}
