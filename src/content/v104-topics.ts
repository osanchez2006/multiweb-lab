import type { Slug } from '../lib/tools.ts';
export const topicLinks: Partial<Record<Slug,readonly Slug[]>> = {
  "siding": [
    "house-wrap",
    "drip-edge",
    "insulation"
  ],
  "house-wrap": [
    "flashing-tape",
    "siding",
    "metal-roof"
  ],
  "flashing-tape": [
    "fascia",
    "house-wrap",
    "roof-underlayment"
  ],
  "fascia": [
    "soffit",
    "flashing-tape",
    "insulation"
  ],
  "soffit": [
    "gutter",
    "fascia",
    "metal-roof"
  ],
  "gutter": [
    "downspout",
    "soffit",
    "roof-underlayment"
  ],
  "downspout": [
    "ridge-cap",
    "gutter",
    "insulation"
  ],
  "ridge-cap": [
    "drip-edge",
    "downspout",
    "metal-roof"
  ],
  "drip-edge": [
    "siding",
    "ridge-cap",
    "roof-underlayment"
  ],
  "board-and-batten": [
    "wainscoting",
    "fence-stain",
    "paint"
  ],
  "wainscoting": [
    "acoustic-panels",
    "board-and-batten",
    "wallpaper"
  ],
  "acoustic-panels": [
    "door-paint",
    "wainscoting",
    "baseboard"
  ],
  "door-paint": [
    "window-film",
    "acoustic-panels",
    "paint"
  ],
  "window-film": [
    "primer-and-paint",
    "door-paint",
    "wallpaper"
  ],
  "primer-and-paint": [
    "fence-stain",
    "window-film",
    "baseboard"
  ],
  "fence-stain": [
    "board-and-batten",
    "primer-and-paint",
    "paint"
  ],
  "fence-pickets": [
    "deck-fasteners",
    "railing-balusters",
    "fence"
  ],
  "deck-fasteners": [
    "railing-balusters",
    "fence-pickets",
    "decking"
  ],
  "railing-balusters": [
    "fence-pickets",
    "deck-fasteners",
    "board-foot"
  ],
  "drywall-tape": [
    "drywall-screws",
    "wall-stud-count",
    "drywall"
  ],
  "drywall-screws": [
    "corner-bead",
    "drywall-tape",
    "joint-compound"
  ],
  "corner-bead": [
    "wall-stud-count",
    "drywall-screws",
    "insulation"
  ],
  "wall-stud-count": [
    "drywall-tape",
    "corner-bead",
    "drywall"
  ],
  "floor-underlay": [
    "carpet-padding",
    "floor-transition",
    "flooring"
  ],
  "carpet-padding": [
    "stair-carpet",
    "floor-underlay",
    "tile"
  ],
  "stair-carpet": [
    "stair-nosing",
    "carpet-padding",
    "carpet"
  ],
  "stair-nosing": [
    "tile-edge-trim",
    "stair-carpet",
    "flooring"
  ],
  "tile-edge-trim": [
    "tile-spacers",
    "stair-nosing",
    "tile"
  ],
  "tile-spacers": [
    "floor-transition",
    "tile-edge-trim",
    "carpet"
  ],
  "floor-transition": [
    "floor-underlay",
    "tile-spacers",
    "flooring"
  ],
  "countertop": [
    "cabinet-hardware",
    "shelf-boards",
    "plywood-sheathing"
  ],
  "cabinet-hardware": [
    "shelf-boards",
    "countertop",
    "linear-feet"
  ],
  "shelf-boards": [
    "countertop",
    "cabinet-hardware",
    "square-footage"
  ],
  "concrete-curb": [
    "concrete-wall",
    "fill-dirt",
    "concrete"
  ],
  "concrete-wall": [
    "concrete-removal",
    "concrete-curb",
    "gravel"
  ],
  "concrete-removal": [
    "excavation",
    "concrete-wall",
    "cubic-yard"
  ],
  "excavation": [
    "fill-dirt",
    "concrete-removal",
    "concrete"
  ],
  "fill-dirt": [
    "concrete-curb",
    "excavation",
    "gravel"
  ],
  "compost-mix": [
    "lawn-topdressing",
    "drip-tubing",
    "raised-bed-soil"
  ],
  "lawn-topdressing": [
    "artificial-turf",
    "compost-mix",
    "mulch"
  ],
  "artificial-turf": [
    "garden-edging",
    "lawn-topdressing",
    "sod"
  ],
  "garden-edging": [
    "plant-spacing",
    "artificial-turf",
    "raised-bed-soil"
  ],
  "plant-spacing": [
    "landscape-fabric",
    "garden-edging",
    "mulch"
  ],
  "landscape-fabric": [
    "greenhouse-film",
    "plant-spacing",
    "sod"
  ],
  "greenhouse-film": [
    "drip-tubing",
    "landscape-fabric",
    "raised-bed-soil"
  ],
  "drip-tubing": [
    "compost-mix",
    "greenhouse-film",
    "mulch"
  ],
  "pool-volume": [
    "pond-liner",
    "tank-fill",
    "cubic-yard"
  ],
  "pond-liner": [
    "rainwater-harvest",
    "pool-volume",
    "raised-bed-soil"
  ],
  "rainwater-harvest": [
    "tank-fill",
    "pond-liner",
    "french-drain"
  ],
  "tank-fill": [
    "pool-volume",
    "rainwater-harvest",
    "cubic-yard"
  ],
  "paint": [
    "primer-and-paint",
    "door-paint",
    "exterior-paint"
  ],
  "drywall": [
    "drywall-tape",
    "drywall-screws",
    "joint-compound"
  ],
  "roof-underlayment": [
    "drip-edge",
    "ridge-cap",
    "gutter"
  ],
  "decking": [
    "deck-fasteners",
    "railing-balusters",
    "deck-stain"
  ],
  "fence": [
    "fence-pickets",
    "fence-stain",
    "chain-link-fence"
  ],
  "flooring": [
    "floor-underlay",
    "floor-transition",
    "baseboard"
  ],
  "tile": [
    "tile-spacers",
    "tile-edge-trim",
    "grout"
  ],
  "raised-bed-soil": [
    "compost-mix",
    "plant-spacing",
    "fill-dirt"
  ],
  "cubic-yard": [
    "fill-dirt",
    "pool-volume",
    "excavation"
  ],
  "concrete": [
    "concrete-wall",
    "concrete-curb",
    "concrete-footing"
  ],
  "square-footage": [
    "countertop",
    "siding",
    "flooring"
  ],
  "carpet": [
    "carpet-padding",
    "stair-carpet",
    "floor-transition"
  ],
  "mulch": [
    "landscape-fabric",
    "compost-mix",
    "garden-edging"
  ],
  "metal-roof": [
    "gutter",
    "fascia",
    "soffit"
  ],
  "wallpaper": [
    "board-and-batten",
    "wainscoting",
    "window-film"
  ]
};
export const searchAnswers: Partial<Record<Slug,readonly (readonly [string,string])[]>> = {
  "fill-dirt": [
    [
      "How many cubic yards of fill dirt do I need for a sloping area?",
      "For a rectangular zone with a linear depth change, multiply length and width by the average of the two end depths. In feet, divide cubic feet by 27 to obtain cubic yards. Keep supplier-specific loose-fill allowances separate from the geometric volume."
    ],
    [
      "How much dirt fills a 10 by 20 foot area 6 inches deep?",
      "The geometric volume is 100 cubic feet, or about 3.70 cubic yards. Enter the same depth at both ends for a uniform layer. Actual loose delivery quantity depends on the specified allowance."
    ]
  ],
  "pool-volume": [
    [
      "How many gallons are in a 12 by 24 foot pool with 4 feet of average water depth?",
      "A rectangular pool with these inside dimensions holds 1,152 cubic feet, about 8,618 US gallons (32,621 litres). This assumes straight sides and the stated average water depth."
    ],
    [
      "Can a pool volume calculator tell me how much chlorine to add?",
      "No. This calculator estimates water volume only. Chemical treatment requires separate product instructions, measured water chemistry and suitable safety guidance."
    ]
  ],
  "board-and-batten": [
    [
      "How do I calculate equal board and batten spacing?",
      "With an end batten on each side, choose enough intervals that the clear gaps do not exceed your target. Subtract the widths of all battens from the wall width, then divide the remaining distance by the interval count."
    ],
    [
      "Does board and batten wall spacing include the batten width?",
      "The clear gap excludes the batten itself. Centre-to-centre distance is the clear gap plus the actual batten width. Use measured finished widths rather than nominal timber dimensions."
    ]
  ],
  "compost-mix": [
    [
      "How much compost and soil do I need for a raised bed?",
      "First calculate the total fill volume from the inside dimensions. For a specified 25% compost fraction in 0.6 cubic metres, the geometric blend is 150 litres of compost and 450 litres of other soil. The percentage is an example, not a planting recommendation."
    ],
    [
      "Can I calculate the number of compost bags?",
      "Yes. Enter the actual volume per bag for each material. The calculator rounds each ingredient separately so that different bag sizes are handled correctly."
    ]
  ],
  "plant-spacing": [
    [
      "How many plants fit in a rectangular garden bed?",
      "With a specified rectangular grid, subtract the edge margins from each dimension, divide each usable span by its specified spacing, round down and add one position. Multiply the two counts. This does not select horticulturally suitable spacing."
    ],
    [
      "Can I calculate plant spacing for a triangular pattern?",
      "This tool uses aligned rectangular rows, not staggered or triangular arrangements. Do not use the result as a plant count for a different layout."
    ]
  ],
  "tank-fill": [
    [
      "How do I calculate water in a partially filled vertical cylindrical tank?",
      "Multiply pi by the square of the internal radius and by the measured water height. In metres this gives cubic metres. Multiply by 1,000 for litres. For horizontal cylinders a different formula is needed."
    ],
    [
      "How many gallons does one cubic metre hold?",
      "One cubic metre is 1,000 litres or approximately 264.172 US liquid gallons. Imperial gallons used in the UK differ."
    ]
  ],
  "wainscoting": [
    [
      "How many wainscoting panels do I need?",
      "Measure each continuous wall run and divide by the effective installed panel width, rounding up separately for each run. Doors, corners, decorative joints and waste may change the actual purchase."
    ]
  ],
  "siding": [
    [
      "How many siding panels cover 100 square feet?",
      "Use the effective exposed panel area rather than nominal panel size. For an exposed area of 8 square feet per panel, 100 square feet requires at least 13 panels before allowance and carton rounding."
    ]
  ],
  "fence-pickets": [
    [
      "How many fence pickets do I need for a 40 foot fence?",
      "For a specified 5.5-inch face and 0.5-inch clear gap, a straight 40-foot run requires 81 pickets with this conservative rounding method. Check the end cut and approved layout; this is a quantity estimate, not a safety spacing recommendation."
    ]
  ],
  "fence-stain": [
    [
      "How much stain do I need for both sides of a fence?",
      "Measure or calculate the actual exposed faces, add rail and edge surfaces if coated, multiply by specified coats and divide by the label coverage per coat. The result is a material estimate, not an assumed coverage rate."
    ]
  ]
};
