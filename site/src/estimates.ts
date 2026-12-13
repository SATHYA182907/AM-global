// Price ranges carried over from the client's old site. Confirm with the client before launch.
export type Tier = { size: string; title: string; min: number; max: number; timeline: string; deliver: string };
export type Division = { id: string; name: string; tiers: Tier[]; addons: { label: string; cost: number }[] };

export const divisions: Division[] = [
  {
    id: 'infotech', name: 'AM Infotech',
    tiers: [
      { size: 'Starter', title: 'Business website or landing page', min: 12000, max: 20000, timeline: '5 – 7 working days', deliver: '3 core pages' },
      { size: 'Professional', title: 'Web app with cloud setup', min: 25000, max: 45000, timeline: '10 – 14 working days', deliver: '6 modules' },
      { size: 'Enterprise', title: 'Custom portal or business system', min: 55000, max: 120000, timeline: '20 – 35 working days', deliver: 'Full custom build' },
    ],
    addons: [
      { label: '72-hour rush delivery', cost: 6000 },
      { label: 'Mobile app (PWA)', cost: 15000 },
      { label: 'Design and brand kit', cost: 8000 },
      { label: 'Yearly maintenance and hosting care', cost: 12000 },
    ],
  },
  {
    id: 'royal', name: 'A² Royal Events',
    tiers: [
      { size: 'Intimate', title: 'Private function with stage and decor', min: 35000, max: 70000, timeline: '7 – 10 days to prepare', deliver: 'Stage, floral mandap, sound' },
      { size: 'Grand', title: 'Royal wedding with cars and feast', min: 150000, max: 350000, timeline: '15 – 30 days to prepare', deliver: 'Stage, luxury cars, sound and lights, host, feast' },
      { size: 'Grand gala', title: 'Convention or VIP gala', min: 400000, max: 1000000, timeline: '30 – 60 days to prepare', deliver: 'Complete event management' },
    ],
    addons: [
      { label: 'Luxury car fleet (Audi, BMW, Mercedes-Benz, Jaguar)', cost: 35000 },
      { label: 'Grand bridal welcome', cost: 18000 },
      { label: 'Cinematic photography and drone live stream', cost: 22000 },
      { label: 'Live music, emcee and DJ lights', cost: 25000 },
    ],
  },
  {
    id: 'consultancy', name: 'AM Consultancy',
    tiers: [
      { size: 'Starter', title: 'Business check-up and growth plan', min: 10000, max: 18000, timeline: '3 – 5 working days', deliver: 'Written review and plan' },
      { size: 'Professional', title: 'Strategy and brand campaign', min: 22000, max: 40000, timeline: '10 – 15 working days', deliver: 'Growth roadmap and marketing' },
      { size: 'Ongoing', title: 'Monthly advisory and mentoring', min: 50000, max: 90000, timeline: 'Monthly', deliver: 'Regular mentoring' },
    ],
    addons: [
      { label: 'Fast-track review', cost: 5000 },
      { label: 'Social media campaign', cost: 12000 },
      { label: 'Workshops for your team', cost: 15000 },
      { label: 'Help with education accreditation', cost: 10000 },
    ],
  },
  {
    id: 'realestate', name: "AM Real Estate's",
    tiers: [
      { size: 'House plot', title: 'Residential land search', min: 8000, max: 15000, timeline: '3 – 7 days', deliver: 'Shortlist of checked plots' },
      { size: 'Commercial', title: 'Commercial plot with title check', min: 18000, max: 35000, timeline: '7 – 14 days', deliver: 'Full title check' },
      { size: 'Portfolio', title: 'High-value land purchase', min: 60000, max: 150000, timeline: '15 – 30 days', deliver: 'Search to registration' },
    ],
    addons: [
      { label: 'Site survey and boundary marking', cost: 6000 },
      { label: '30-year encumbrance check', cost: 8000 },
      { label: 'Fast-track highway land clearance', cost: 12000 },
      { label: 'Registration and paperwork', cost: 5000 },
    ],
  },
  {
    id: 'sbfood', name: 'SB Food Production',
    tiers: [
      { size: 'Sample', title: 'Shop starter pack', min: 3500, max: 8000, timeline: '2 – 3 days', deliver: 'Mixed spice blends' },
      { size: 'Bulk', title: 'Bulk supply for hotels and banquets', min: 15000, max: 35000, timeline: '4 – 7 days', deliver: 'Custom grinding and packs' },
      { size: 'Wholesale', title: 'Distributor or institution order', min: 50000, max: 150000, timeline: '7 – 14 days', deliver: 'Regular batch delivery' },
    ],
    addons: [
      { label: 'Custom airtight packaging', cost: 3000 },
      { label: 'Express delivery', cost: 2000 },
      { label: 'Your own roasted masala recipe', cost: 5000 },
      { label: 'Weekly delivery schedule', cost: 4000 },
    ],
  },
  {
    id: 'bundle', name: 'More than one',
    tiers: [
      { size: 'Pair', title: 'Website plus business advice', min: 30000, max: 55000, timeline: '10 – 15 days', deliver: 'Website and strategy' },
      { size: 'Event', title: 'Event, feast and event website', min: 180000, max: 400000, timeline: '20 – 30 days', deliver: 'A² Royal Events, SB Food and AM Infotech' },
      { size: 'Everything', title: 'All five companies', min: 450000, max: 1200000, timeline: 'Planned with you', deliver: 'Every company, one manager' },
    ],
    addons: [
      { label: 'One dedicated project manager', cost: 10000 },
      { label: 'Priority handling', cost: 15000 },
      { label: 'GST contract paperwork', cost: 5000 },
      { label: 'Yearly support across companies', cost: 25000 },
    ],
  },
];

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
