import { fieldActive, tools, type Field, type Slug } from './tools.ts';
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
  patternPath?: string;
};

export const rectangularSketchSlugs = ['sand','decking','drywall','grout','carpet','baseboard','sod','grass-seed','tile-adhesive','polymeric-sand','paver-base','screed','plywood-sheathing','drop-ceiling','asphalt','gravel-driveway'] as const satisfies readonly Slug[];
export const isRectangularSketch = (slug: Slug) => (rectangularSketchSlugs as readonly Slug[]).includes(slug);
const sketchFields: Partial<Record<Slug, readonly string[]>> = {
  ...Object.fromEntries(rectangularSketchSlugs.map(slug => [slug,['length','width']])),
  paint: ['length', 'width', 'height'],
  flooring: ['length', 'width'],
  tile: ['length', 'width', 'tileLength', 'tileWidth'],
  concrete: ['length', 'width', 'depth', 'count'],
  pavers: ['length', 'width', 'faceLength', 'faceWidth', 'joint'],
  brick: ['length', 'height', 'faceLength', 'faceWidth', 'joint'],
  gravel: ['length', 'width', 'depth', 'count'],
  mulch: ['length', 'width', 'depth', 'count'],
  insulation: ['length', 'width', 'count'],
  wallpaper: ['mode', 'length', 'width', 'height', 'rollWidth'],
};

export const supportsSketch = (slug: Slug) => Boolean(sketchFields[slug]);

const numberFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
const display = (value: number, dimension: Dimension, system: UnitSystem) =>
  `${numberFormat.format(toDisplay(value, dimension, system))} ${unitLabel(dimension, system)}`;
const px = (value: number) => Math.round(value * 10) / 10;

export function isSketchField(slug: Slug, field: string): boolean {
  return sketchFields[slug]?.includes(field) ?? false;
}

export function buildSketch(slug: Slug, values: Values, system: UnitSystem): Sketch | undefined {
  if (!sketchFields[slug]) return;
  const groups: Field[][] = tools[slug].fields;
  const measurements = new Map<string, number>();
  for (const field of groups.flat().filter(({ id }) => isSketchField(slug, id))) {
    if (!fieldActive(field, values)) continue;
    const value = values[field.id];
    if (value === undefined && field.optional) continue;
    if (value === undefined || !Number.isFinite(value) || value < field.min || value > field.max ||
      (field.integer && !Number.isInteger(value))) return;
    measurements.set(field.id, value);
  }

  const length = measurements.get('length')!;
  const elevation = slug === 'brick' || slug === 'wallpaper';
  const width = measurements.get(elevation ? 'height' : 'width')!;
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
  let patternPath: string | undefined;
  if (slug === 'paint') {
    detail = `Wall height ${display(measurements.get('height')!, 'length', system)}`;
  } else if (slug === 'tile' || slug === 'brick' || slug === 'pavers') {
    const tileLength = measurements.get(slug === 'tile' ? 'tileLength' : 'faceLength')!;
    const tileWidth = measurements.get(slug === 'tile' ? 'tileWidth' : 'faceWidth')!;
    const joint = measurements.get('joint') ?? 0;
    const course = slug === 'tile' ? 1 : 2;
    tile = {
      width: px(Math.max(6, Math.min(drawnLength, ((tileLength + joint) / length) * drawnLength))),
      height: px(Math.max(6, Math.min(drawnWidth, ((tileWidth + joint) / width) * drawnWidth * course))),
    };
    const name = slug === 'pavers' ? 'Paver' : slug === 'brick' ? 'Brick' : 'Tile';
    detail = `${name} face ${display(tileLength, 'tileLength', system)} × ${display(tileWidth, 'tileLength', system)}`;
    if (joint) detail += ` · joint ${display(joint, 'tileLength', system)}`;
    const { width: w, height: h } = tile;
    patternPath = course === 1 ? `M0 ${h}V0H${w}` : `M0 ${h / 2}V0H${w} M0 ${h / 2}H${w} M${w / 2} ${h / 2}V${h}`;
  } else if (slug === 'concrete' || slug === 'gravel' || slug === 'mulch') {
    const depth = display(measurements.get('depth')!, 'tileLength', system);
    const count = measurements.get('count')!;
    detail = slug === 'concrete' ? `Slab thickness ${depth} · ${count} identical slab(s)`
      : `Layer depth ${depth} · ${count} identical area(s)`;
  } else if (slug === 'wallpaper') {
    const roll = measurements.get('rollWidth')!;
    tile = { width: px(Math.max(6, Math.min(drawnLength, (roll / length) * drawnLength))), height: drawnWidth };
    patternPath = `M0 0V${drawnWidth}`;
    detail = `Roll width ${display(roll, 'tileLength', system)}`;
    if (measurements.has('width')) detail += ` · adjacent wall ${display(measurements.get('width')!, 'length', system)}`;
  }

  return {
    frame: { x, y, width: drawnLength, height: drawnWidth },
    axis, lengthLabel, widthLabel, detail, tile, patternPath,
    description: `Length ${lengthLabel.text}, ${elevation ? 'height' : 'width'} ${widthLabel.text}.${detail ? ` ${detail}.` : ''}`,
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
    if (sketch.patternPath) pattern.querySelector('path')!.setAttribute('d', sketch.patternPath);
  }
  svg.querySelector('desc')!.textContent = sketch.description;
  detail.textContent = sketch.detail;
}
