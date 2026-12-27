// All words, prices and rules for the site live in this one file.

export const BRAND = {
  name: 'Saat Masale',
  devanagari: 'सात मसाले',
  makerUrl: 'https://jeet-panchaal-portfolio.web.app',
  maker: 'Jeet Panchaal',
  conceptDone: 'This is a concept, so nothing was sent or charged.',
};

// ---------- pages ----------
export type RoutePath = '/' | '/menu' | '/checkout' | '/order' | '/reserve' | '/about' | '/visit' | '/kitchen';

export const PAGES: Record<RoutePath | '/404', { title: string; description: string; noindex?: boolean }> = {
  '/': {
    title: 'Saat Masale | Regional Indian kitchen in Mumbai (concept site)',
    description: 'Seven regional masalas, one Mumbai kitchen. Order delivery or pickup, or reserve a table. A concept restaurant site by Jeet Panchaal.',
  },
  '/menu': {
    title: 'Menu and ordering | Saat Masale',
    description: 'Order from seven regions: Kolhapur, Malvan, Chettinad, Awadh, Bengal, Kashmir and Kathiawar. Choose your portion, spice level and add-ons.',
  },
  '/checkout': { title: 'Checkout | Saat Masale', description: 'Choose delivery or pickup and check your total in rupees. Concept checkout: nothing is charged.', noindex: true },
  '/order': { title: 'Track your order | Saat Masale', description: 'Follow a concept order from the kitchen to the door.', noindex: true },
  '/reserve': { title: 'Reserve a table | Saat Masale', description: 'Pick a date, a time and your party size for a table at Saat Masale, a concept restaurant in Mumbai.' },
  '/about': { title: 'The seven masalas | Saat Masale', description: 'Why a steel spice tin with seven bowls became a restaurant menu, and what goes into each regional masala.' },
  '/visit': { title: 'Hours, location and contact | Saat Masale', description: 'Opening hours, how pickup and delivery work, and fictional contact details for Saat Masale, a concept restaurant.' },
  '/kitchen': { title: 'Kitchen screen demo | Saat Masale', description: 'The back-office side of the concept: incoming orders on a live board that updates the customer tracker.', noindex: true },
  '/404': { title: 'Page not found | Saat Masale', description: 'This page is not on the menu.', noindex: true },
};

export const NAV: { to: RoutePath; label: string }[] = [
  { to: '/menu', label: 'Menu' },
  { to: '/reserve', label: 'Reserve' },
  { to: '/about', label: 'About' },
  { to: '/visit', label: 'Visit' },
];

// ---------- ordering rules ----------
export const RULES = {
  gstRate: 0.05,
  packing: 20,
  deliveryFee: 49,
  freeDeliveryFrom: 799,
  /** Opening hours in Mumbai time, 24-hour clock. */
  opens: 12,
  closes: 23,
  slotMinutes: 30,
  maxParty: 10,
  bookingDays: 30,
  /** Seconds after ordering at which the demo tracker reaches each stage. */
  demoStageSeconds: [0, 10, 26, 48],
};

export const DELIVERY_AREAS = ['Bandra', 'Khar', 'Santacruz', 'Mahim', 'Dadar', 'Lower Parel', 'Worli', 'Bandra Kurla Complex'];

export const SAMPLE_CUSTOMER = { name: 'Asha', address: 'Flat 7, Sample Apartments', area: 'Dadar' };

export const SPICE_LEVELS = ['Mild', 'Medium', 'Hot'] as const;

// ---------- the seven regions ----------
export type RegionId = 'kolhapur' | 'malvan' | 'chettinad' | 'awadh' | 'bengal' | 'kashmir' | 'kathiawar';
export type SectionId = RegionId | 'breads' | 'sweets';

export interface Region {
  id: RegionId;
  name: string;
  devanagari: string;
  masala: string;
  ingredients: string;
  story: string;
  colour: string;
  heroDish: string;
}

export const REGIONS: Region[] = [
  {
    id: 'kolhapur', name: 'Kolhapur', devanagari: 'कोल्हापूर', masala: 'Kanda lasun masala',
    ingredients: 'Dried red chilli, onion, garlic, dry coconut, coriander seed',
    story: 'Onion and garlic are fried dark before they meet the chilli, so the heat arrives with some sweetness behind it. It keeps for months and goes into almost everything we cook from Kolhapur.',
    colour: '#B3200F', heroDish: 'tambda-rassa',
  },
  {
    id: 'malvan', name: 'Malvan', devanagari: 'मालवण', masala: 'Malvani masala',
    ingredients: 'Bedgi chilli, coriander seed, fennel, star anise, nagkesar',
    story: 'A coastal blend made for fish and coconut. Bedgi chillies bring more colour than fire, and fennel keeps the finish cool.',
    colour: '#D2601A', heroDish: 'prawn-sukka',
  },
  {
    id: 'chettinad', name: 'Chettinad', devanagari: 'चेट्टिनाड', masala: 'Chettinad masala',
    ingredients: 'Black pepper, kalpasi, marathi mokku, fennel, curry leaf',
    story: 'Kalpasi is a lichen, and it smells of rain on stone. With black pepper and marathi mokku it gives these dishes their dark, woody edge.',
    colour: '#4B2A17', heroDish: 'chicken-chettinad',
  },
  {
    id: 'awadh', name: 'Awadh', devanagari: 'अवध', masala: 'Potli masala',
    ingredients: 'Khus root, rose petal, green cardamom, sandalwood, bay leaf',
    story: 'The spices are tied in muslin and lowered into the pot, then lifted out before serving. You taste them without ever finding one.',
    colour: '#A8803C', heroDish: 'subz-tehri',
  },
  {
    id: 'bengal', name: 'Bengal', devanagari: 'बंगाल', masala: 'Panch phoron',
    ingredients: 'Fenugreek, nigella, cumin, mustard, fennel',
    story: 'Five whole seeds, never ground. They go into hot mustard oil first and crackle for a few seconds, and the whole dish is built on that oil.',
    colour: '#D9A400', heroDish: 'shorshe-maach',
  },
  {
    id: 'kashmir', name: 'Kashmir', devanagari: 'कश्मीर', masala: 'Ver masala',
    ingredients: 'Kashmiri chilli, praan shallot, garlic, dry ginger, black cardamom',
    story: 'Ver is pounded, shaped into discs and dried in the sun. We crumble a piece in at the end, the way you would season with stock.',
    colour: '#8E1B22', heroDish: 'rogan-josh',
  },
  {
    id: 'kathiawar', name: 'Kathiawar', devanagari: 'काठियावाड', masala: 'Lasaniyo masalo',
    ingredients: 'Garlic, red chilli, cumin, coriander seed, groundnut oil',
    story: 'Garlic and chilli pounded together while the garlic is still wet. It is loud, and it is why the plain bajra and jowar breads make sense beside it.',
    colour: '#E2861B', heroDish: 'sev-tameta',
  },
];

export const SECTIONS: { id: SectionId; name: string; note: string }[] = [
  ...REGIONS.map((r) => ({ id: r.id as SectionId, name: r.name, note: `${r.masala}: ${r.ingredients.toLowerCase()}.` })),
  { id: 'breads', name: 'Breads and rice', note: 'Made to order, in portions for one.' },
  { id: 'sweets', name: 'Sweet and cold', note: 'To finish with, or to put a fire out.' },
];

// ---------- add-ons ----------
export const ADDONS = {
  rassa: { name: 'Extra rassa, 150 ml', price: 60 },
  egg: { name: 'Boiled egg', price: 30 },
  onions: { name: 'Crisp fried onions', price: 25 },
  ghee: { name: 'Spoon of ghee', price: 35 },
  kachumber: { name: 'Onion and lemon', price: 20 },
  papad: { name: 'Roasted papad', price: 25 },
  sev: { name: 'More sev', price: 30 },
  butter: { name: 'White butter', price: 30 },
} as const;
export type AddonId = keyof typeof ADDONS;

// ---------- dishes ----------
export interface Dish {
  id: string;
  section: SectionId;
  name: string;
  description: string;
  veg: boolean;
  /** 0 = no heat, 1 mild, 2 medium, 3 hot */
  spice: 0 | 1 | 2 | 3;
  price: number;
  /** Price of a half portion, when the dish comes in two sizes. */
  half?: number;
  contains: string[];
  addons: AddonId[];
}

export const DISHES: Dish[] = [
  // Kolhapur
  { id: 'tambda-rassa', section: 'kolhapur', name: 'Tambda Rassa Chicken', description: 'Chicken on the bone in a thin, brick-red broth. Pour it, don’t spoon it.', veg: false, spice: 3, price: 420, half: 260, contains: ['Coconut', 'Sesame'], addons: ['rassa', 'egg', 'kachumber'] },
  { id: 'pandhra-rassa', section: 'kolhapur', name: 'Pandhra Rassa', description: 'The white one: a thin broth of chicken stock, coconut milk and white pepper. Gentle until the last sip.', veg: false, spice: 1, price: 240, half: 150, contains: ['Coconut', 'Nuts', 'Sesame'], addons: ['rassa', 'kachumber'] },
  { id: 'akkha-masoor', section: 'kolhapur', name: 'Akkha Masoor', description: 'Whole brown lentils cooked down slowly with plenty of garlic, highway-dhaba style. Best over rice.', veg: true, spice: 2, price: 280, half: 170, contains: ['Dairy'], addons: ['butter', 'onions', 'kachumber'] },
  // Malvan
  { id: 'surmai-fry', section: 'malvan', name: 'Surmai Tawa Fry', description: 'Kingfish steaks, rubbed with Malvani masala and crusted in semolina.', veg: false, spice: 2, price: 560, contains: ['Fish', 'Gluten'], addons: ['kachumber', 'papad'] },
  { id: 'prawn-sukka', section: 'malvan', name: 'Kolambi Sukka', description: 'Prawns tossed nearly dry with fresh coconut, kokum and curry leaf.', veg: false, spice: 2, price: 520, half: 320, contains: ['Shellfish', 'Coconut'], addons: ['kachumber', 'papad'] },
  { id: 'kaju-usal', section: 'malvan', name: 'Kaju Usal', description: 'Tender cashews in a thick coconut gravy, as good with bhakri as with rice.', veg: true, spice: 1, price: 390, half: 240, contains: ['Nuts', 'Coconut'], addons: ['kachumber', 'papad'] },
  // Chettinad
  { id: 'chicken-chettinad', section: 'chettinad', name: 'Chicken Chettinad', description: 'Black pepper, roasted coconut and kalpasi, reduced until it clings to the chicken.', veg: false, spice: 3, price: 440, half: 270, contains: ['Coconut'], addons: ['egg', 'onions'] },
  { id: 'mushroom-varuval', section: 'chettinad', name: 'Kaalan Milagu Varuval', description: 'Button mushrooms fried in ghee with crushed pepper and shallots.', veg: true, spice: 2, price: 340, half: 210, contains: ['Dairy'], addons: ['onions', 'papad'] },
  { id: 'kuzhi-paniyaram', section: 'chettinad', name: 'Kuzhi Paniyaram', description: 'Seven crisp rice-batter dumplings, soft in the middle, with green chilli and mustard seed.', veg: true, spice: 1, price: 240, contains: ['Mustard'], addons: ['ghee'] },
  // Awadh
  { id: 'galouti-kebab', section: 'awadh', name: 'Galouti Kebab', description: 'Five patties of finely minced mutton, seared on the tawa. No chewing needed.', veg: false, spice: 1, price: 540, contains: ['Dairy', 'Nuts'], addons: ['onions', 'kachumber'] },
  { id: 'mutton-nihari', section: 'awadh', name: 'Mutton Nihari', description: 'Shank cooked overnight until the marrow thickens the gravy.', veg: false, spice: 2, price: 560, half: 340, contains: ['Gluten', 'Dairy'], addons: ['ghee', 'onions'] },
  { id: 'subz-tehri', section: 'awadh', name: 'Subz Tehri', description: 'Yellow rice, potato, peas and carrot, sealed in the pot and opened at the pass.', veg: true, spice: 1, price: 320, half: 200, contains: ['Dairy'], addons: ['ghee', 'onions', 'papad'] },
  // Bengal
  { id: 'shorshe-maach', section: 'bengal', name: 'Shorshe Maach', description: 'Fish steaks on the bone in a sharp yellow mustard gravy, with whole green chillies. It clears the head.', veg: false, spice: 2, price: 540, half: 330, contains: ['Fish', 'Mustard'], addons: ['kachumber'] },
  { id: 'kosha-mangsho', section: 'bengal', name: 'Kosha Mangsho', description: 'Mutton on the bone, stirred in its own masala for three hours until it turns dark and clings.', veg: false, spice: 2, price: 550, half: 335, contains: ['Mustard', 'Dairy'], addons: ['onions', 'kachumber'] },
  { id: 'cholar-dal', section: 'bengal', name: 'Cholar Dal', description: 'Chana dal with whole spices popped in ghee, a green chilli and a little sugar.', veg: true, spice: 1, price: 270, half: 165, contains: ['Dairy', 'Mustard'], addons: ['ghee', 'papad'] },
  // Kashmir
  { id: 'rogan-josh', section: 'kashmir', name: 'Rogan Josh', description: 'Mutton in a red oil coloured by Kashmiri chilli, with dry ginger and fennel.', veg: false, spice: 2, price: 560, half: 340, contains: ['Dairy'], addons: ['ghee', 'onions'] },
  { id: 'dum-olav', section: 'kashmir', name: 'Dum Olav', description: 'Baby potatoes, pricked, fried and simmered until the gravy reaches the centre.', veg: true, spice: 2, price: 310, half: 190, contains: ['Dairy', 'Mustard'], addons: ['ghee', 'papad'] },
  { id: 'kokur-yakhni', section: 'kashmir', name: 'Kokur Yakhni', description: 'Chicken in a warm white yoghurt gravy with fennel and dried mint.', veg: false, spice: 0, price: 440, half: 270, contains: ['Dairy'], addons: ['ghee'] },
  // Kathiawar
  { id: 'sev-tameta', section: 'kathiawar', name: 'Sev Tameta', description: 'Sour, garlicky tomatoes with a heap of thick sev stirred through. Eat it before the sev gives in.', veg: true, spice: 2, price: 260, half: 160, contains: ['Peanut oil'], addons: ['sev', 'kachumber'] },
  { id: 'ringan-olo', section: 'kathiawar', name: 'Ringan no Olo', description: 'Aubergine charred whole over the flame, then mashed with spring onion and green chilli.', veg: true, spice: 2, price: 290, half: 175, contains: ['Peanut oil'], addons: ['butter', 'kachumber'] },
  { id: 'lasaniya-batata', section: 'kathiawar', name: 'Bharela Bateka', description: 'Small whole potatoes stuffed and simmered in garlic and chilli. The loudest dish on the menu.', veg: true, spice: 3, price: 250, half: 155, contains: ['Peanut oil'], addons: ['sev', 'butter'] },
  // Breads and rice
  { id: 'jowar-bhakri', section: 'breads', name: 'Jowar Bhakri', description: 'Small sorghum breads patted out by hand, with chilli thecha and chopped onion.', veg: true, spice: 0, price: 80, contains: ['Peanuts'], addons: [] },
  { id: 'khamiri-roti', section: 'breads', name: 'Khamiri Roti', description: 'Two soft, slightly sour breads from an overnight dough.', veg: true, spice: 0, price: 110, contains: ['Gluten', 'Dairy'], addons: [] },
  { id: 'ghee-parotta', section: 'breads', name: 'Ghee Parotta', description: 'Two coiled, flaky breads, crushed between the palms at the last second.', veg: true, spice: 0, price: 120, contains: ['Gluten', 'Dairy'], addons: [] },
  { id: 'ambemohar-rice', section: 'breads', name: 'Ambemohar Rice', description: 'Short-grain rice from Maharashtra that smells faintly of mango blossom.', veg: true, spice: 0, price: 130, contains: [], addons: [] },
  // Sweet and cold
  { id: 'shahi-tukda', section: 'sweets', name: 'Shahi Tukda', description: 'Bread fried in ghee, soaked in syrup and topped with thickened milk, cashews and raisins.', veg: true, spice: 0, price: 210, contains: ['Gluten', 'Dairy', 'Nuts'], addons: [] },
  { id: 'mishti-doi', section: 'sweets', name: 'Mishti Doi', description: 'Caramelised yoghurt, set overnight in a clay bowl that you keep.', veg: true, spice: 0, price: 140, contains: ['Dairy', 'Nuts'], addons: [] },
  { id: 'solkadhi', section: 'sweets', name: 'Solkadhi', description: 'Kokum and coconut milk, chilled and pink. Order it with anything hot.', veg: true, spice: 0, price: 110, contains: ['Coconut'], addons: [] },
  { id: 'masala-chaas', section: 'sweets', name: 'Masala Chaas', description: 'Thin buttermilk with roasted cumin and black salt.', veg: true, spice: 0, price: 80, contains: ['Dairy'], addons: [] },
];

export const SIGNATURES = ['tambda-rassa', 'shorshe-maach', 'dum-olav'];

/** One small set of specials for each day, Sunday first. */
export const SPECIALS: { dishes: string[]; note: string }[] = [
  { dishes: ['mutton-nihari', 'khamiri-roti', 'shahi-tukda'], note: 'Sunday is nihari day. It goes on the stove on Saturday night.' },
  { dishes: ['akkha-masoor', 'jowar-bhakri', 'masala-chaas'], note: 'An easy, meat-free Monday from Kolhapur.' },
  { dishes: ['mushroom-varuval', 'ghee-parotta', 'solkadhi'], note: 'Pepper first, then something cold.' },
  { dishes: ['kosha-mangsho', 'cholar-dal', 'mishti-doi'], note: 'A full Bengali table for the middle of the week.' },
  { dishes: ['sev-tameta', 'ringan-olo', 'jowar-bhakri'], note: 'Thursday belongs to Kathiawar and its garlic.' },
  { dishes: ['surmai-fry', 'prawn-sukka', 'solkadhi'], note: 'Fish Friday, the Malvan way.' },
  { dishes: ['rogan-josh', 'dum-olav', 'ambemohar-rice'], note: 'A slow Saturday from Kashmir.' },
];

// ---------- fictional visit details ----------
export const VISIT = {
  address: ['Seven Bowl Lane (an invented street)', 'Mumbai, Maharashtra'],
  hours: [
    { days: 'Every day', time: '12 noon to 11 pm' },
    { days: 'Last table', time: '9:30 pm' },
    { days: 'Last delivery order', time: '10:30 pm' },
  ],
  email: 'hello@saatmasale.example',
};

// ---------- orders already on the kitchen board ----------
export const SEED_ORDERS: { name: string; mode: 'delivery' | 'pickup'; area?: string; minutesAgo: number; stage: 0 | 1 | 2; channel: 'website' | 'whatsapp'; lines: { dish: string; qty: number; half?: boolean; spice?: 0 | 1 | 2; addons?: AddonId[]; note?: string }[] }[] = [
  { name: 'Farhan', mode: 'delivery', area: 'Khar', minutesAgo: 27, stage: 2, channel: 'website', lines: [{ dish: 'rogan-josh', qty: 1, spice: 1 }, { dish: 'khamiri-roti', qty: 2 }] },
  { name: 'Meera', mode: 'pickup', minutesAgo: 14, stage: 1, channel: 'whatsapp', lines: [{ dish: 'sev-tameta', qty: 1, spice: 0, addons: ['sev'], note: 'Pack the sev separately' }, { dish: 'jowar-bhakri', qty: 1 }, { dish: 'masala-chaas', qty: 2 }] },
  { name: 'Kabir', mode: 'delivery', area: 'Worli', minutesAgo: 9, stage: 1, channel: 'website', lines: [{ dish: 'surmai-fry', qty: 2, spice: 2 }, { dish: 'solkadhi', qty: 2 }] },
  { name: 'Ila', mode: 'delivery', area: 'Mahim', minutesAgo: 2, stage: 0, channel: 'website', lines: [{ dish: 'tambda-rassa', qty: 1, half: true, spice: 1, addons: ['rassa'] }, { dish: 'ambemohar-rice', qty: 1 }] },
];
