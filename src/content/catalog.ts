import type { Slug } from '../lib/tools.ts';

export const catalog = {
  paint: {
    material: 'Paint',
    tagline: 'Wall area, coats and full cans.',
    description: 'Calculate how much wall paint to buy from room dimensions, door and window area, coverage per coat and can size. Estimate costs and export a shopping list.',
    intro: 'Estimate paint for the walls of a rectangular room. Allow for openings, multiple coats and waste, then find out how many full cans to buy.',
    surface: 'Room measurements',
    product: 'Paint and pricing',
    formula: 'Wall area = 2 × (length + width) × height − openings. Paint needed = wall area × coats ÷ coverage × (1 + waste ÷ 100). Divide by the can size and round up to a whole can.',
    example: 'A 5 × 4 m room with 2.5 m walls and 3 m² of openings has 42 m² of paintable wall. Two coats at 10 m²/L and 10% extra need 9.24 L. That means two 5 L cans.',
    questions: [
      ['What coverage should I enter?', 'Use the coverage per coat on the product label. Rough or porous surfaces may absorb more paint. If the label gives a range, the lower value gives a more conservative estimate.'],
      ['Can I include the ceiling, trim or primer?', 'This tool estimates four walls. Measure the ceiling and trim separately and check the coverage for each product. Count primer separately when it has a different coverage rate or price.'],
      ['What kind of gallon does the calculator use?', 'The imperial setting uses US liquid gallons. Convert a UK gallon-based product specification before entering it.'],
    ],
  },
  flooring: {
    material: 'Flooring',
    tagline: 'Floor area, boxes and optional underlay.',
    description: 'Estimate flooring boxes and optional underlay rolls from room size, package coverage and waste. Calculate material cost and download the shopping list.',
    intro: 'Work out how many boxes of laminate, vinyl or wood flooring to buy. Add separate underlay if your installation calls for it.',
    surface: 'Floor measurements',
    product: 'Flooring and pricing',
    formula: 'Net floor area = length × width − excluded area. Multiply it by (1 + waste ÷ 100), divide by the coverage per box and round up. The same adjusted area is used for any underlay rolls.',
    example: 'A 5 × 4 m floor has 20 m² to cover. With 10% extra, order at least 22 m². Boxes covering 2.2 m² each mean ten boxes.',
    questions: [
      ['How do I measure an irregular room?', 'Sketch the room and divide it into rectangles. Measure each rectangle, then add their areas. For an L-shaped room you can enter its bounding rectangle and subtract the missing corner.'],
      ['How much extra flooring should I allow?', 'Use the installer or product recommendation. Angled cuts, staggered joints and irregular rooms may require more than a simple straight layout. Check where full boards and offcuts can be reused.'],
      ['Does every floor need a separate underlay?', 'Check the flooring and subfloor instructions. Some boards have an attached backing, and an additional layer may be unsuitable. Enter roll coverage only if you are buying a separate underlay.'],
    ],
  },
  tile: {
    material: 'Tile',
    tagline: 'Tile counts, full boxes and cuts.',
    description: 'Count floor or wall tiles from surface dimensions, tile size, waste and tiles per box. Estimate the cost of full boxes and export a shopping list.',
    intro: 'Estimate tile counts for a rectangular floor, wall or splashback. Use the actual tile dimensions and pack size to turn coverage into full boxes.',
    surface: 'Surface measurements',
    product: 'Tiles and pricing',
    formula: 'Net surface area = length × width − excluded area. Multiply by (1 + waste ÷ 100), divide by the area of one tile and round up. Divide the resulting tile count by the tiles per box and round up again.',
    example: 'A 4 × 3 m surface with 10% extra needs 13.2 m². At 300 × 300 mm per tile, that is 147 tiles. With eight tiles per box, buy 19 boxes for a total of 152 tiles.',
    questions: [
      ['Should I include grout joints in the tile size?', 'Enter the actual tile face dimensions. This area estimate excludes grout joint area. Lay out the first rows with the specified joints to estimate cuts at each edge.'],
      ['How do patterns change the waste allowance?', 'Diagonal patterns, tight corners and large tiles can produce offcuts you cannot reuse. Check your layout against the walls and adjust the allowance with the installer.'],
      ['What about grout, adhesive and trims?', 'Estimate those separately using the product guidance and site measurements. For matching colour and finish, check that the boxes come from the same batch.'],
    ],
  },
} as const satisfies Record<Slug, {
  material: string; tagline: string; description: string; intro: string; surface: string;
  product: string; formula: string; example: string; questions: readonly (readonly [string, string])[];
}>;

export function toolPath(slug: Slug) {
  return `/calculators/${slug}/`;
}
