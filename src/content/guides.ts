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
  }
] as const satisfies readonly { slug: string; tool: Slug; title: string; description: string; sections: readonly (readonly [string,string])[] }[];
