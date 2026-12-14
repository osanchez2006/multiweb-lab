import type { Slug } from '../lib/tools';
import { expansionSeo } from '../lib/expansion';

// Human-readable search copy and additional US-unit worked examples.
export const seo = {
  ...expansionSeo,
  "paint": {
    "title": "Paint Calculator: Gallons, Litres & Cans for Walls",
    "description": "Find how much wall paint you need in US gallons or litres. Enter room size, doors, windows, coats and coverage to estimate full cans and material cost.",
    "heading": "How much paint do I need for a 12 × 10 ft room?",
    "example": "With 8 ft walls and 32 ft² of doors and windows, the paintable area is 320 ft². Two coats at an assumed 350 ft² per US gallon need 1.83 gallons. Add 10% and the target is about 2.01 gallons: three 1-gallon cans. Enter the actual coverage per coat and can size. This excludes the ceiling, trim and primer.",
    "purchase": "Compare full-can costs, not just price per gallon or litre. Save a separate estimate for each paint product."
  },
  "flooring": {
    "title": "Flooring Calculator: Boxes & Material Cost",
    "description": "Estimate laminate, vinyl plank or wood flooring boxes from square feet or metres, pack coverage and cutting waste. Compare laminate, vinyl or wood material and underlay costs.",
    "heading": "How many boxes of flooring for a 12 × 15 ft room?",
    "example": "A rectangular room of 180 ft² needs 198 ft² with an illustrative 10% cutting allowance. At 22 ft² per box, buy nine boxes. At $42 per box, the flooring material costs $378 before any underlay, delivery or labour. Enter the actual box coverage rather than the size of one board.",
    "purchase": "Use the same method for laminate packs, engineered wood and boxed luxury vinyl plank (LVP/LVT). Sheet vinyl, carpet seams and plank-by-plank layouts need different calculations."
  },
  "tile": {
    "title": "Tile Calculator: Floor & Wall Tiles, Boxes & Cost",
    "description": "Calculate how many floor or wall tiles and full boxes to buy using tile dimensions, surface area, cutting waste and price. Metric and US units.",
    "heading": "How many 12 × 24 inch tiles for an 8 × 10 ft floor?",
    "example": "The floor is 80 ft². With 10% extra, allow 88 ft². Each 12 × 24 in tile covers 2 ft², so the estimate is 44 tiles. At eight per carton, buy six cartons (48 tiles). At $30 per carton, material cost is $180. This is an area estimate, not a row-by-row layout; check joints and cuts separately.",
    "purchase": "Use the same area method for ceramic or porcelain floor and wall tiles. Measure each wall separately when tiling a shower or bathroom; order adhesive and grout separately."
  },
  "concrete": {
    "title": "Concrete Calculator: Slab Volume & Premixed Bags",
    "description": "Estimate concrete for rectangular slabs in cubic yards or cubic metres. Compare ready-mix volume with full bags using the supplier’s mixed yield.",
    "heading": "How many bags of concrete for a 10 × 10 ft slab?",
    "example": "At a specified thickness of 4 in, the measured volume is 100 × 4 ÷ 12 = 33.33 ft³. With 10% extra, allow about 36.67 ft³ (1.36 yd³). If one premixed bag yields 0.60 ft³, round up to 62 bags. This yield is illustrative, not universal for any bag weight.",
    "purchase": "Estimate a rectangular patio or driveway with dimensions supplied by your project plan. Compare delivery minimums and bag prices; do not use this tool to choose structural thickness or mix strength."
  },
  "pavers": {
    "title": "Paver Calculator: Patio Pavers, Packs & Material Cost",
    "description": "Calculate how many pavers you need for a rectangular patio or path in square feet or metres, including joints, cutting allowance and full packs.",
    "heading": "How many 4 × 8 inch pavers for a 12 × 12 ft patio?",
    "example": "The patio is 144 ft². If the actual paver face is 3⅞ × 7⅞ in and the joint is ⅛ in, the module is 4 × 8 in, or 32 in². The area estimate is 648 pavers before waste, or 713 with 10% extra. At 50 pieces per pack, order 15 packs (750 pieces). Use the actual face and joint measurements, not an already joint-inclusive nominal size.",
    "purchase": "The material price excludes labour, edging, bedding sand and base. If your specification calls for a gravel base, estimate that layer separately using the gravel calculator."
  },
  "brick": {
    "title": "Brick Calculator: Bricks per Wall, Packs & Cost",
    "description": "Calculate how many bricks you need for a single-leaf wall in square feet or metres. Allow for openings, mortar joints, waste and full packs.",
    "heading": "How many bricks per square foot of wall?",
    "example": "For an illustrative brick face of 7⅝ × 2⅝ in and a ⅜ in mortar joint, one module is 8 × 3 in (24 in²). That is 144 ÷ 24 = 6 bricks per ft² before waste. A 10 × 8 ft wall with 10 ft² of openings needs 420 bricks before waste, or 462 with 10% extra. Confirm the face dimensions and joint width for your actual brick.",
    "purchase": "Estimate the number of bricks and material cost for a single wall leaf in running bond. Mortar quantity, different bonds, structural design and labour are outside this calculator."
  },
  "gravel": {
    "title": "Gravel Calculator: Cubic Yards, Tons & Bags",
    "description": "Work out how much gravel to buy for a rectangular path, driveway or specified base layer. Estimate volume, weight, full bags and material cost.",
    "heading": "How much gravel for a 12 × 10 ft area?",
    "example": "For a specified 3 in layer, the volume is 12 × 10 × 3 ÷ 12 = 30 ft³. With 10% extra, allow 33 ft³ (about 1.22 yd³). If the supplier’s bulk density is 100 lb/ft³, that equals 3,300 lb or 1.65 US short tons. This density is illustrative; check it with your supplier.",
    "purchase": "Compare loose gravel by cubic yard or tonne with bags sold by weight. Do not assume a density or layer thickness for load-bearing or drainage design."
  },
  "insulation": {
    "title": "Insulation Calculator: Batts, Rolls & Packs",
    "description": "Estimate how many insulation packages to buy from net square feet or metres, labelled coverage and allowance. For specified batt or roll products.",
    "heading": "How many insulation packages for 400 sq ft?",
    "example": "For a measured net area of 400 ft² and an illustrative 5% extra, allow 420 ft². If the selected product label specifies 40 ft² per package at its required rating, round 420 ÷ 40 up to 11 packages. At an illustrative $55 per pack, the material cost is $605. These are sample inputs, not a recommended product or rating.",
    "purchase": "Check the actual cavity width, product specification and installation requirements before buying. The calculator does not determine thermal performance, energy savings, fire safety or suitability."
  },
  "mulch": {
    "title": "Mulch Calculator: Cubic Yards, Bags & Cost",
    "description": "Calculate mulch for garden beds in cubic yards or cubic metres. Compare bulk volume, full bags and material cost using your supplier's bag size.",
    "heading": "How many bags of mulch for a 12 × 10 ft garden bed?",
    "example": "A 120 ft² bed with a specified additional 3 in layer needs 120 × 3 ÷ 12 = 30 ft³ (about 1.11 yd³). With no extra allowance, 2 ft³ bags require 15 bags; 3 ft³ bags require 10. At $4 per 2 ft³ bag, the material estimate is $60. Use actual supplier volume and a suitable depth for your planting.",
    "purchase": "Compare the total cost of full bags with the supplier's loose-delivery increments and charges. Save each separate bed or material to your project, and record purchases as you go."
  },
  "wallpaper": {
    "title": "Wallpaper Calculator: Rolls, Drops & Pattern Repeat",
    "description": "Calculate how many rolls of wallpaper you need for a wall or room. Enter roll width, wall height, trim and straight pattern repeat in US or metric units.",
    "heading": "How many wallpaper rolls for a 12 × 10 ft room?",
    "example": "With 21 in wide wallpaper, each 12 ft wall needs seven drops and each 10 ft wall needs six, for 26 drops in total. For 8 ft walls and 4 in total trimming, each free-match drop needs 100 in. A 33 ft roll yields three drops; order nine rolls. For straight repeats, round each cut up to the next whole repeat before calculating the roll yield.",
    "purchase": "Check actual roll width, usable roll length, batch and pattern match. Offset or half-drop patterns need a separate layout. Large openings can affect how offcuts are reused."
  }
} as const satisfies Record<Slug, {title:string;description:string;heading:string;example:string;purchase:string}>;
