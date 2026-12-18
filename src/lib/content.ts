export const tools = [
  {
    slug: 'time-duration-calculator', kind: 'duration', category: 'Time calculations',
    title: 'Time Duration Calculator',
    description: 'Find the hours and minutes between two clock times, dates or overnight endpoints, with optional daylight saving adjustments.',
    intro: 'Find the time between two clock readings. Supply dates and a time zone when you need elapsed time across a clock change.',
    formula: 'Duration = end timestamp − start timestamp. Wall-clock mode subtracts the displayed times and adds 24 hours for each calendar day crossed.',
    example: 'From 22:45 to 06:15 the next day is 7 hours 30 minutes. In elapsed mode, the same span can change if the clocks move overnight.',
    practical: 'Leave the end date empty to move a numerically earlier finish to the following day. With the same start and end time and no explicit end date, the result is zero. Enter both dates for a run longer than a day.',
    related: 'work-hours-calculator',
  },
  {
    slug: 'work-hours-calculator', kind: 'work', category: 'Time calculations',
    title: 'Work Hours and Break Calculator',
    description: 'Subtract scheduled or actual unpaid breaks from a shift and find net work hours in hours and minutes and decimal format.',
    intro: 'Calculate net working time, including overnight shifts and more than one unpaid break.',
    formula: 'Net work time = gross shift minutes − total unpaid break minutes.',
    example: 'A shift from 07:00 to 15:30 has 510 minutes. Subtract a 30-minute meal and a 10-minute break to get 470 minutes, or 7 hours 50 minutes.',
    practical: 'Enter only unpaid breaks. Paid breaks are already included in the clock span. Add multiple breaks as comma-separated minutes, for example 30, 10. For more than one date, use the planner.',
    related: 'time-duration-calculator',
  },
  {
    slug: 'decimal-hours-converter', kind: 'decimal', category: 'Time calculations',
    title: 'Decimal Hours Converter',
    description: 'Convert hours and minutes to decimal hours, and decimal hours to the nearest whole minute.',
    intro: 'Translate between clock-style durations and the decimal hours used on invoices or timesheets.',
    formula: 'Decimal hours = total minutes ÷ 60. To convert in the other direction, multiply decimal hours by 60 and round once to the nearest minute.',
    example: '7:45 is 465 ÷ 60 = 7.75 hours. Entering 7.3 decimal hours gives 7:18.',
    practical: 'The result shows decimal hours to four places. Add raw durations before rounding an aggregate. With decimal hours, 7.30 means 7 hours 18 minutes.',
    related: 'work-hours-calculator',
  },
  {
    slug: 'overtime-calculator', kind: 'overtime', category: 'Time calculations',
    title: 'Overtime Calculator',
    description: 'Split work time into regular and overtime hours using your own threshold, hourly rate and multiplier.',
    intro: 'Estimate gross earnings with one overtime threshold and a rate you supply.',
    formula: 'Regular hours = min(total, threshold). Overtime hours = max(0, total − threshold). Gross estimate = hourly rate × (regular + overtime × multiplier).',
    example: 'For 46.5 hours at $20 an hour, a 40-hour threshold and a 1.5 multiplier give 6.5 overtime hours and a gross estimate of $995.',
    practical: 'Use a threshold from your own agreement or policy. This model covers one threshold and one multiplier. It omits taxes, deductions, allowances and multiple overtime tiers.',
    related: 'work-hours-calculator',
  },
] as const;

export const publicPaths = [
  '/', '/tools/', '/planner/', '/timesheet-calculator/', '/rotating-shift-calendar/', '/privacy/',
  ...tools.map(tool => '/tools/' + tool.slug + '/'),
];
