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
  concrete: {
    material: 'Concrete',
    tagline: 'Slab volume, ready-mix or full bags.',
    description: 'Estimate concrete for rectangular slabs. Calculate cubic metres or cubic yards, account for waste and price ready-mix or whole premixed bags.',
    intro: 'Estimate the volume for one or more identical rectangular slabs. Compare the measured requirement with the buying quantity for ready-mix or premixed bags.',
    surface: 'Slab measurements',
    product: 'Concrete and pricing',
    formula: 'Net volume = length × width × thickness × number of slabs. Multiply by (1 + waste ÷ 100). For bags, divide by the manufacturer’s mixed yield and round up to a whole bag.',
    example: 'One 4 × 3 m slab at 100 mm thick has a volume of 1.2 m³. With 10% extra, allow 1.32 m³. Bags yielding 15 L of mixed concrete require 88 bags.',
    questions: [
      ['What should I enter for bag yield?', 'Use the volume of mixed concrete published for the exact bag you plan to buy. A weight printed on the bag does not tell you how much mixed concrete it produces.'],
      ['What does the imperial mode use?', 'The order volume is in cubic yards, and the bag yield is in cubic feet. Enter thickness in inches. A supplier may round to the next order increment.'],
      ['Can I use this to choose a slab thickness?', 'Enter a thickness from the project specification. The calculator estimates quantity from your measurements. Structural dimensions, concrete strength and reinforcement require separate design.'],
    ],
  },
  pavers: {
    material: 'Pavers',
    tagline: 'Paver counts, joints and complete packs.',
    description: 'Estimate pavers for a patio or path from surface dimensions, exclusions, joint width and waste. Calculate loose pieces or whole packs and material cost.',
    intro: 'Work out how many pavers to order for a rectangular patio, terrace or path. Enter the face dimensions and planned joint width.',
    surface: 'Paving measurements',
    product: 'Pavers and pricing',
    formula: 'Net area = length × width − excluded area. One module covers (face length + joint) × (face width + joint). Divide the waste-adjusted area by the module area, round up to pieces, then round up to packs if specified.',
    example: 'A 4 × 3 m patio with 10% extra needs 13.2 m² of coverage. A 200 × 100 mm paver with 2 mm joints gives about 641 pieces. At 50 pieces per pack, order 13 packs.',
    questions: [
      ['Do I subtract joint area separately?', 'The module already includes one joint along each direction. Enter the face dimensions before adding the joint. A blank joint uses the paver face alone.'],
      ['How do I handle a border or a curved edge?', 'Estimate a differently sized border separately. Use the actual layout to estimate cuts, and adjust the waste allowance where offcuts cannot be reused.'],
      ['What units and prices should I enter?', 'Use metres and millimetres, or feet and inches. Enter the price of one loose piece or the full pack that matches the pieces-per-pack field.'],
    ],
  },
  brick: {
    material: 'Bricks',
    tagline: 'Single-leaf running bond and full packs.',
    description: 'Estimate bricks for a single wall leaf in running bond. Account for openings, the visible brick face, mortar joints, waste and full packs.',
    intro: 'Estimate the bricks for one leaf of a rectangular wall in running bond. Use the brick face seen from the front and subtract the measured area of openings.',
    surface: 'Wall measurements',
    product: 'Bricks and pricing',
    formula: 'Net wall area = length × height − openings. Divide by (face length + mortar joint) × (face height + mortar joint). Apply the waste factor to the unrounded requirement, then round up to pieces and full packs.',
    example: 'A 5 × 2 m wall with 215 × 65 mm brick faces and 10 mm joints requires about 593 bricks before waste. With 10% extra, allow 652 bricks, or seven 100-brick packs.',
    questions: [
      ['Which face should I measure?', 'Measure the horizontal length and vertical height of the visible face. Use millimetres or inches for the face and the joint, and metres or feet for the wall.'],
      ['Does this cover cavity walls or other bonds?', 'The estimate covers one leaf in running bond. Other bonds, returns and multiple leaves need separate quantities based on their actual layout.'],
      ['Does the count include mortar or structural design?', 'The spacing accounts for a mortar joint, but mortar volume, wall stability, lintels and reinforcement are separate from this materials estimate.'],
    ],
  },
  gravel: {
    material: 'Gravel',
    tagline: 'Loose volume, supplier density and bags.',
    description: 'Estimate gravel volume, tonnage or full bags from the area, depth and supplier’s bulk density. Use metric tonnes or US short tons and calculate cost.',
    intro: 'Estimate the gravel for one or more matching rectangular areas. Use a supplier’s bulk density to convert volume to weight for loose orders or bags.',
    surface: 'Coverage measurements',
    product: 'Gravel and pricing',
    formula: 'Volume = length × width × depth × number of areas. Apply the extra allowance to that volume. Multiply by the supplied bulk density to get weight. For bags, divide by bag weight and round up.',
    example: 'A 4 × 3 m area at 50 mm depth needs 0.6 m³, or 0.66 m³ with 10% extra. At a supplied density of 1,600 kg/m³, that is 1.056 t, equivalent to 53 bags of 20 kg.',
    questions: [
      ['Which density is appropriate?', 'Ask the supplier for the bulk density of the specific material in the condition it is sold. Grade, moisture and compaction can affect the weight for the same volume.'],
      ['What is the difference between a tonne and a short ton?', 'Metric tonnes contain 1,000 kg. A US short ton contains 2,000 lb. The calculator converts between these units when you switch systems.'],
      ['Can I enter the price per cubic yard or per short ton?', 'Choose loose material by volume or by weight. The selected units determine the price basis shown beside the input. Bag pricing uses your bag weight and the price per bag.'],
    ],
  },
  mulch: {
    material: 'Mulch',
    tagline: 'Garden beds, loose volume and full bags.',
    description: 'Estimate mulch volume for rectangular beds, compare loose orders and whole bags, and save a material shopping list.',
    intro: 'Work out how much mulch to buy for garden beds. Enter the additional layer depth, subtract uncovered areas, and compare supplier bag volumes or bulk prices.',
    surface: 'Garden bed measurements',
    product: 'Mulch and pricing',
    formula: 'Net area = (length × width − excluded area) × identical beds. Volume = net area × additional depth × (1 + allowance ÷ 100). Divide by the labelled bag volume and round up for bag orders.',
    example: 'A 4 × 3 m bed at an illustrative 75 mm additional depth requires 0.9 m³ (900 L). With no extra allowance, 50 L bags require 18 bags. At 6 EUR per bag, the material cost is 108 EUR.',
    questions: [
      ['How many bags of mulch are in one cubic yard?', 'One cubic yard is 27 cubic feet. At 2 ft³ per bag, 13.5 bags equal one cubic yard by volume, so buy 14 full bags to meet or exceed it. At 3 ft³ per bag, buy 9. Use the actual label.'],
      ['How do I top up existing mulch?', 'Enter the additional depth only: if your target depth is 3 inches and the existing uniform layer is 1 inch, enter 2 inches. Measure variable depths separately. Do not treat these example depths as recommendations.'],
      ['How do I choose the layer depth?', 'Choose depth for the material, soil and plants using appropriate local horticultural guidance. Keep mulch away from trunks and stems. The calculator estimates quantity, not plant care or suitability.'],
      ['Can I estimate irregular or circular beds?', 'Split an irregular area into measured rectangles, or enter an equivalent rectangular area for a volume estimate. Measure each excluded area and subtract it per identical bed. This tool is not a layout or delivery estimator.'],
    ],
  },
  wallpaper: {
    material: 'Wallpaper',
    tagline: 'Individual drops, pattern repeats and rolls.',
    description: 'Estimate full wallpaper rolls for one wall or a rectangular room. Calculate drops from roll width, wall height, trimming and straight pattern repeats.',
    intro: 'Measure a single wall or all four walls of a rectangular room. Estimate rolls from full-height drops, including trimming and an optional straight pattern match.',
    surface: 'Wall measurements',
    product: 'Rolls, pattern and pricing',
    formula: 'Round each wall width up to full roll widths. Add trimming to the wall height. For straight match, round each cut up to a whole vertical repeat. Round usable drops per roll down, then round rolls to buy up.',
    example: 'A 4 × 3 m room needs 28 drops from a 530 mm roll. At 2.5 m high and 100 mm of total trim, each free-match drop uses 2.6 m. A 10.05 m roll yields three drops, so buy ten rolls.',
    questions: [
      ['What is free match versus straight match?', 'Free match cuts need only height and trim. Straight match aligns adjacent drops at the same vertical repeat. Use a layout or supplier estimate for half-drop and other offset patterns.'],
      ['Should I subtract door and window areas?', 'A wall still needs full-height drops across many openings. The estimate uses the full width of every wall. Review large openings against the actual drop layout before buying.'],
      ['How do I measure the roll and allow for trims?', 'Use the dimensions printed on the roll. Enter the combined top and bottom trim. A straight match may also require extra starting trim between rolls depending on the printed motif.'],
    ],
  },
} as const satisfies Record<Slug, {
  material: string; tagline: string; description: string; intro: string; surface: string;
  product: string; formula: string; example: string; questions: readonly (readonly [string, string])[];
}>;

export function toolPath(slug: Slug) {
  return `/calculators/${slug}/`;
}
