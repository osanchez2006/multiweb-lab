import { tools, type Field, type Slug } from './tools.ts';
import { toDisplay, unitLabel, type Dimension, type UnitSystem } from './units.ts';

type Values = Readonly<Record<string, number | undefined>>;
type Frame = { x: number; y: number; width: number; height: number };
type Label = { x: number; y: number; text: string };
export type Sketch = {
  frame: Frame;
  axis: string;
  lengthLabel: Label;
  widthLabel: Label;
  description: string;
  detail: string;
  tile?: { width: number; height: number };
};

const sketchFields: Record<Slug, readonly string[]> = {
  paint: ['length', 'width', 'height'],
  flooring: ['length', 'width'],
  tile: ['length', 'width', 'tileLength', 'tileWidth'],
};

const numberFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
const display = (value: number, dimension: Dimension, system: UnitSystem) =>
  `${numberFormat.format(toDisplay(value, dimension, system))} ${unitLabel(dimension, system)}`;
const px = (value: number) => Math.round(value * 10) / 10;

export function isSketchField(slug: Slug, field: string): boolean {
  return sketchFields[slug].includes(field);
}

export function buildSketch(slug: Slug, values: Values, system: UnitSystem): Sketch | undefined {
  const groups: Field[][] = tools[slug].fields;
  const measurements = new Map<string, number>();
  for (const field of groups.flat().filter(({ id }) => isSketchField(slug, id))) {
    const value = values[field.id];
    if (value === undefined || !Number.isFinite(value) || value < field.min || value > field.max) return;
    measurements.set(field.id, value);
  }

  const length = measurements.get('length')!;
  const width = measurements.get('width')!;
  const scale = Math.min(210 / length, 96 / width);
  const drawnLength = px(Math.max(20, length * scale));
  const drawnWidth = px(Math.max(20, width * scale));
  const x = px(136 - drawnLength / 2);
  const y = px(85 - drawnWidth / 2);
  const right = x + drawnLength;
  const bottom = y + drawnWidth;
  const topAxis = y - 15;
  const rightAxis = right + 15;
  const lengthLabel = { x: 136, y: topAxis - 5, text: display(length, 'length', system) };
  const widthLabel = { x: rightAxis + 7, y: 85, text: display(width, 'length', system) };

  const axis = [
    `M${x} ${y - 4}V${topAxis - 4} M${right} ${y - 4}V${topAxis - 4} M${x} ${topAxis}H${right}`,
    `M${right + 4} ${y}H${rightAxis + 4} M${right + 4} ${bottom}H${rightAxis + 4} M${rightAxis} ${y}V${bottom}`,
    ...[[x, topAxis], [right, topAxis], [rightAxis, y], [rightAxis, bottom]].map(([ax, ay]) =>
      `M${px(ax - 2.5)} ${px(ay + 2.5)}l5 -5`),
  ].join(' ');

  let detail = '';
  let tile: Sketch['tile'];
  if (slug === 'paint') {
    detail = `Wall height ${display(measurements.get('height')!, 'length', system)}`;
  } else if (slug === 'tile') {
    const tileLength = measurements.get('tileLength')!;
    const tileWidth = measurements.get('tileWidth')!;
    tile = {
      width: px(Math.max(6, Math.min(drawnLength, (tileLength / length) * drawnLength))),
      height: px(Math.max(6, Math.min(drawnWidth, (tileWidth / width) * drawnWidth))),
    };
    detail = `Tile face ${display(tileLength, 'tileLength', system)} × ${display(tileWidth, 'tileLength', system)}`;
  }

  return {
    frame: { x, y, width: drawnLength, height: drawnWidth },
    axis, lengthLabel, widthLabel, detail, tile,
    description: `Length ${lengthLabel.text}, width ${widthLabel.text}.${detail ? ` ${detail}.` : ''}`,
  };
}

export function renderSketch(container: HTMLElement, sketch: Sketch | undefined) {
  const svg = container.querySelector('svg')!;
  const detail = container.querySelector<HTMLElement>('[data-sketch-detail]')!;
  const empty = container.querySelector<HTMLElement>('[data-sketch-empty]')!;
  svg.toggleAttribute('hidden', !sketch);
  empty.hidden = Boolean(sketch);
  detail.hidden = !sketch?.detail;
  if (!sketch) return;

  const setNumbers = (element: SVGElement, values: Record<string, number>) => {
    for (const [name, value] of Object.entries(values)) element.setAttribute(name, String(value));
  };
  setNumbers(svg.querySelector<SVGRectElement>('[data-sketch-frame]')!, sketch.frame);
  svg.querySelector('[data-sketch-axis]')!.setAttribute('d', sketch.axis);
  for (const [key, label] of [['length', sketch.lengthLabel], ['width', sketch.widthLabel]] as const) {
    const text = svg.querySelector<SVGTextElement>(`[data-sketch-label="${key}"]`)!;
    setNumbers(text, { x: label.x, y: label.y });
    text.textContent = label.text;
  }
  const pattern = svg.querySelector<SVGPatternElement>('pattern');
  if (pattern) {
    setNumbers(pattern, { x: sketch.frame.x, y: sketch.frame.y, ...sketch.tile });
    if (sketch.tile) pattern.querySelector('path')!.setAttribute('d', `M0 ${sketch.tile.height}V0H${sketch.tile.width}`);
  }
  svg.querySelector('desc')!.textContent = sketch.description;
  detail.textContent = sketch.detail;
}
