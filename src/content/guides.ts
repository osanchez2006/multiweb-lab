import type { Slug } from '../lib/tools';
export const guides = [
  {
    "slug": "paint-cans",
    "tool": "paint",
    "title": "How many cans of paint do I need?",
    "description": "Estimate wall paint from room measurements, openings, coats and coverage, then compare full can sizes and costs.",
    "sections": [
      [
        "Measure the walls, not the floor",
        "A rectangular room 4 m long, 3 m wide and 2.5 m high has 35 m² of wall area. Subtract 4 m² of doors and windows: 31 m² remains. Measure any ceiling separately; this calculator estimates the four walls."
      ],
      [
        "Use coverage per coat",
        "At 10 m² per litre, two coats require 31 × 2 ÷ 10 = 6.2 L. With an illustrative 5% extra, allow 6.51 L. Use the actual product guidance; porous walls and colour changes may require more coats or primer."
      ],
      [
        "Compare full cans",
        "With 3 L cans, round 6.51 ÷ 3 up to three cans (9 L). At 18 EUR each, the total is 54 EUR. With 5 L cans at 27 EUR, two cans also cost 54 EUR but supply 10 L. Check whether smaller sizes or mixed pack sizes are available; the calculator assumes one selected can size."
      ],
      [
        "Before buying",
        "Check coverage, finish, colour batch and surface preparation. Enter prices in your chosen currency. Save estimates separately for paint and primer if the products differ."
      ]
    ]
  },
  {
    "slug": "tile-boxes",
    "tool": "tile",
    "title": "How many tiles and boxes of tiles do I need?",
    "description": "Convert surface area to tile counts and full boxes, with a worked example and practical advice about cuts and pack sizes.",
    "sections": [
      [
        "Measure the area",
        "A 3.6 m × 2.4 m floor has 8.64 m². If a permanently uncovered 0.6 m × 0.6 m section is excluded, net area is 8.28 m². Check the real boundaries before subtracting."
      ],
      [
        "Add an allowance and calculate individual tiles",
        "With an illustrative 10% allowance, the target is 9.108 m². One 300 mm × 600 mm tile covers 0.18 m². Divide 9.108 by 0.18 and round up: 51 tiles."
      ],
      [
        "Round up to boxes",
        "At six tiles per box, buy nine boxes, or 54 tiles. At 22 EUR per box the total is 198 EUR. A box may contain a different number or stated coverage; check the label."
      ],
      [
        "Check the layout before ordering",
        "Area calculations do not place individual tiles or account for grout-joint area. Dry-plan rows, cuts, pattern direction and transitions. Estimate adhesive, grout and trims separately and check batch consistency."
      ]
    ]
  },
  {
    "slug": "concrete-bags",
    "tool": "concrete",
    "title": "How many bags of concrete do I need for a slab?",
    "description": "Estimate concrete volume and whole bags from slab dimensions, thickness, waste and the supplier’s mixed yield.",
    "sections": [
      [
        "Convert thickness before multiplying",
        "For a rectangular slab 3 m × 2 m and an already specified thickness of 100 mm, convert 100 mm to 0.1 m. Volume is 3 × 2 × 0.1 = 0.6 m³, or 600 L."
      ],
      [
        "Allow for extra volume",
        "An illustrative 10% extra brings the order estimate to 0.66 m³ (660 L). Check levels and irregularities on site; the appropriate allowance depends on the work."
      ],
      [
        "Use mixed yield, not bag weight",
        "If each premixed bag yields 15 L of concrete, divide 660 by 15: 44 bags. At 5 EUR each, the estimate is 220 EUR. Confirm the exact mixed yield on the manufacturer's specification. Kilograms of dry mix cannot be substituted for litres of mixed concrete."
      ],
      [
        "Compare supplier options",
        "Ask ready-mix suppliers about minimum orders, delivery charges and increments. This calculator does not determine suitable slab thickness, reinforcement, strength or structural design. Obtain appropriate professional advice before construction."
      ]
    ]
  },
  {
    "slug": "gravel-volume",
    "tool": "gravel",
    "title": "How much gravel do I need for a garden path?",
    "description": "Calculate gravel volume from path dimensions and depth, then compare loose supply and bag quantities using supplier information.",
    "sections": [
      [
        "Start with measured volume",
        "A rectangular 6 m × 1.2 m path with a specified 50 mm gravel layer needs 6 × 1.2 × 0.05 = 0.36 m³, or 360 L."
      ],
      [
        "Account for the actual surface",
        "With an illustrative 10% allowance, the estimate is 0.396 m³. Measure changes in width or depth separately; compaction and ground preparation affect actual requirements."
      ],
      [
        "Check how the gravel is sold",
        "If the supplier sells 20 L bags, divide 396 L by 20 and round up: 20 bags. If sold by weight, ask the supplier for bulk density for the exact material and condition rather than assuming every gravel weighs the same. In the calculator, select loose gravel by volume for a volume estimate, or enter bulk density and bag weight when comparing bags sold by weight."
      ],
      [
        "Compare total delivery cost",
        "Check loose-delivery minimums, bag volume, shipping and handling. Treat layer depth as an input, not a recommendation for drainage, load-bearing or construction design."
      ]
    ]
  },

  {
    "slug": "bricks-per-square-foot",
    "tool": "brick",
    "title": "How many bricks per square foot or square metre?",
    "description": "Calculate bricks per square foot or square metre using actual brick faces and mortar joints, then work out your order quantity and full packs.",
    "sections": [
      [
        "Work out the brick module",
        "Measure the visible horizontal length and height of a brick, then add one mortar joint to each dimension. For a face of 7⅝ × 2⅝ in and a ⅜ in joint, the module is 8 × 3 in = 24 in². There are 144 in² in one square foot, so this example needs six bricks per ft² before waste. A different brick face or joint changes the answer. For example, a 7⅝ × 2¼ in face with ⅜ in joints gives an 8 × 2⅝ in module: 144 ÷ 21 ≈ 6.86 bricks per ft² by this area method. This is not a supplier's course-count table; use the actual face and project joint."
      ],
      [
        "Use metric measurements when appropriate",
        "For a 215 × 65 mm face with 10 mm joints, the module is 225 × 75 mm = 0.016875 m². Divide 1 m² by that value: about 59.26 bricks per m² before waste. Do not assume the same count for every brick size. Keep the unrounded rate until the total quantity is calculated. For a net 12 m² single-leaf wall, 12 ÷ 0.016875 ≈ 711.11; with an illustrative 5% allowance, round up to 747 bricks. If a pack contains 100, buy eight packs."
      ],
      [
        "Allow for openings and spare bricks",
        "For a 10 × 8 ft wall with a 10 ft² opening, use 70 ft² of net wall. At six bricks per ft², the base quantity is 420. A 10% illustrative allowance gives 462 bricks. If a pack contains 100, purchase five packs (500 bricks). At an assumed $75 per pack, the brick-only cost is $375."
      ],
      [
        "Check the scope before ordering",
        "This method estimates one rectangular wall leaf in running bond, not mortar volume, multiple leaves, returns, structural suitability or labour. Review the actual bond and cuts with your installer. Enter actual pack quantity and price, then save the estimate or download the shopping list."
      ]
    ]
  },
  {
    "slug": "pavers-12x12-patio",
    "tool": "pavers",
    "title": "How many pavers do I need for a 12 × 12 ft patio?",
    "description": "Compare paver counts for a 144-square-foot patio, including actual paver sizes, joint widths, cutting allowance and full packs.",
    "sections": [
      [
        "Measure the paved area",
        "A rectangular 12 × 12 ft patio is 144 ft², or 20,736 in². Subtract permanent uncovered areas only after checking the actual layout. Use the actual paver face dimensions and a joint width; if a nominal module already includes the joint, do not add it again."
      ],
      [
        "Compare two paver sizes",
        "With an illustrative 4 × 8 in joint-inclusive module, divide 20,736 by 32: 648 pavers. For a 12 × 12 in joint-inclusive module, divide by 144: 144 pavers. With 10% extra, round up to 713 and 159 pieces respectively. These are area estimates, not an installation pattern or an exact cutting plan."
      ],
      [
        "Turn loose pieces into packs",
        "If the first example is sold in packs of 50, round 713 ÷ 50 up to 15 packs (750 pavers). At an illustrative $40 per pack, material costs $600. Compare the total price of whole packs and check return policies for unopened packs."
      ],
      [
        "Plan the remaining layers separately",
        "Check boundaries, pattern direction, edging and drainage with the installation specification. Bedding sand, base material, labour and structural preparation are not included. If your project specifies a gravel layer, estimate its volume and supplier weight separately with the gravel calculator. Bedding sand volume must be calculated separately."
      ]
    ]
  },
  {
    "slug": "wallpaper-rolls-pattern-repeat",
    "tool": "wallpaper",
    "title": "How many wallpaper rolls do I need with a pattern repeat?",
    "description": "Calculate drops per wall and rolls to buy, then compare free-match and straight pattern repeat using a worked room example.",
    "sections": [
      [
        "Count full-height drops rather than wall area",
        "For a 12 × 10 ft room and 21 in wide wallpaper, each 12 ft wall needs ceil(144 ÷ 21) = 7 drops; each 10 ft wall needs ceil(120 ÷ 21) = 6. Four walls require 26 drops. The area-only method can miss unusable offcuts because each drop must reach the full wall height."
      ],
      [
        "Compare free match with straight repeat",
        "For an 8 ft wall, 4 in total trimming makes a 100 in drop. A 33 ft roll (396 in) yields three complete free-match drops, so buy nine rolls. With a 27 in straight repeat, each drop rounds up to 108 in and the roll still yields three drops. A 44 in straight repeat rounds each drop up to 132 in, again three drops before any start alignment loss. With a 48 in repeat, each cut is 144 in, leaving only two drops per roll, so the estimate rises to 13 rolls."
      ],
      [
        "Review start alignment and tricky openings",
        "Straight matching can require extra material to align the first drop, and half-drop or offset patterns require a different layout. Do not simply deduct doors and windows by area: check whether the offcuts can supply the pieces above and below openings. Confirm batch numbers, supplier advice and return terms."
      ],
      [
        "Compare the roll sizes and total cost",
        "Enter the actual usable roll length, width, height, trim and straight repeat into the calculator. At an illustrative $35 per roll, nine rolls cost $315, while thirteen cost $455. Save separate estimates for rooms with different wallpaper or pattern repeats."
      ]
    ]
  },
  {
    "slug": "paver-base-and-sand",
    "tool": "pavers",
    "title": "Paver Base and Bedding Sand: Volume Guide",
    "description": "Estimate separate gravel base and bedding sand quantities from a patio area and specified layer depths, in cubic yards or cubic metres.",
    "sections": [
      [
        "Start with the approved installation dimensions",
        "Measure the rectangular paved area. Obtain the required base and bedding depths from the installation specification for the site, paver and expected load. The numbers below are worked arithmetic examples only, not recommendations for layer depth, drainage, compaction or structural design."
      ],
      [
        "Calculate gravel and bedding sand separately",
        "For a 12 × 12 ft patio, the area is 144 ft². If the specification calls for a 4 in base and a 1 in bedding layer, the finished geometric volumes are 144 × 4 ÷ 12 = 48 ft³ (1.78 yd³) of base and 144 × 1 ÷ 12 = 12 ft³ (0.44 yd³) of bedding. Divide cubic feet by 27 to obtain cubic yards. Do not combine these materials or confuse bedding sand with jointing sand."
      ],
      [
        "Metric example for a different patio",
        "For a 4 × 3 m area, a specified 100 mm base gives 12 × 0.1 = 1.2 m³ and a specified 25 mm bedding layer gives 12 × 0.025 = 0.3 m³. Convert millimetres to metres before multiplying. Measure each separately for irregular shapes."
      ],
      [
        "Convert measured volume to an order quantity",
        "Finished geometric volume is not automatically loose delivered volume. Ask the supplier how to convert the required compacted volume for that material, and whether its quoted density or bag yield is for loose or compacted material. If the supplier confirms an order quantity of 1.6 m³ and sells 25 L bags of the same volume basis, divide 1,600 by 25: 64 bags. Do not add a universal compaction factor. Compare full packs, delivery minimums and prices."
      ],
      [
        "Make a material list",
        "Use the paver calculator for surface pieces and packs, and the gravel calculator for a separately specified layer and supplier density or yield. Use the paver base calculator for separate loose aggregate and bedding volumes, the sand calculator for weight-based bag orders and the polymeric sand calculator for product-chart joint coverage. Check the actual site, excavation and edging separately. Save separate estimates rather than treating the entire patio as one material."
      ]
    ]
  }
] as const satisfies readonly { slug: string; tool: Slug; title: string; description: string; sections: readonly (readonly [string,string])[] }[];
