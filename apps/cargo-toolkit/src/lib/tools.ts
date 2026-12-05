export const tools = [
  {
    slug: 'cbm', category: 'Volume & packaging', title: 'CBM and box volume calculator', label: 'CBM calculator',
    description: 'Calculate cubic metres and cubic feet for cartons, boxes and other rectangular packages in metric or imperial units.',
    method: 'Convert each outside measurement to metres. Multiply length × width × height to find the volume per carton, then multiply by the number of cartons. Divide cubic metres by 0.028316846592 to get cubic feet.',
    example: 'Six cartons measuring 60 × 40 × 35 cm each occupy 6 × 0.60 × 0.40 × 0.35 = 0.504 m³, or about 17.7986 ft³.',
    question: 'Does CBM equal the space a shipment needs?',
    answer: 'CBM adds up the rectangular envelopes of the packages. Loaded space can be larger because of gaps, pallets, stacking restrictions and handling clearance. Measure after packaging and use the outermost points.',
  },
  {
    slug: 'dimensional-weight', category: 'Billing weights', title: 'Dimensional and chargeable weight calculator', label: 'Dimensional weight calculator',
    description: 'Compare actual, dimensional and chargeable weight with your own divisor, billing unit and rounding rules.',
    method: 'Convert the sides to the billing unit. Apply optional upward dimension rounding, multiply the sides and divide by the divisor. Compare dimensional and actual weight, then apply the billing increment to the greater value.',
    example: 'A carton of 60 × 40 × 35 cm has 16.8 kg of dimensional weight at a divisor of 5,000 cm³/kg. With 5 kg actual weight and a 0.5 kg billing increment per piece, the estimate uses 17 kg per piece.',
    question: 'Can I use a common divisor for every shipment?',
    answer: 'Use the divisor and rounding written in your quote or service guide. Defaults here are example inputs. Service, route and account rules can change how dimensions and weight are billed.',
  },
  {
    slug: 'pallet', category: 'Pallet planning', title: 'Boxes per pallet calculator', label: 'Pallet calculator',
    description: 'Compare upright carton orientations on a pallet deck and estimate layers, cartons per pallet and pallet count.',
    method: 'For each upright orientation, multiply the number of whole cartons that fit across the width by the number that fit along the length. Use the higher result and multiply by the number of whole layers above the deck. Apply an optional payload cap by dividing it by the carton weight and rounding down.',
    example: 'An upright 60 × 40 × 35 cm carton fits six per layer on a 120 × 120 cm deck. A 15 cm deck and 155 cm total height leave 140 cm for four layers, giving 24 cartons before any payload limit.',
    question: 'What does the layout represent?',
    answer: 'The graphic represents one uniform upright layer for a single carton size without overhang. It helps compare geometry. Handle actual stacking, weight distribution, stability, equipment clearance and transport acceptance with the appropriate operator.',
  },
] as const;
