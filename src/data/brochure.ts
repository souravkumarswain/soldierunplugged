export interface BatchInfo {
  id: string;
  label: string;
  dates: string;
  duration: string;
  startMonth: string;
}

export interface TrainingOffering {
  number: string;
  title: string;
  category: 'ssb' | 'mind' | 'character' | 'relationships';
}

export interface MethodologyItem {
  title: string;
  image: string;
  caption: string;
}

export interface PackingItem {
  id: string;
  text: string;
  category: 'apparel' | 'gear' | 'study' | 'grooming';
}

export interface RouteStop {
  id: string;
  name: string;
  role: string;
  distance?: string;
  detail: string;
  isDestination?: boolean;
}

export const PDF_BROCHURE_URL =
  '/assets/aistudio/Soldier_Unplugged_Mentorship_Programme_1_e7b26dc3.pdf';

export const SOCIAL_LINKS = {
  youtubeVideo: 'https://youtu.be/Gfiz3MR0b2c',
  youtubeVideoDisplay: 'youtu.be/Gfiz3MR0b2c',
  youtubeChannel: 'https://youtube.com/@soldierunplugged9791',
  instagram: 'https://www.instagram.com/col_bharwan_/',
  instagramHandle: '@col_bharwan_',
  googleMaps: 'https://maps.app.goo.gl/zAvjgykJv26c22ko8?g_st=ic',
  googleMapsDisplay: 'maps.app.goo.gl/zAvjgykJv26c22ko8',
};

export const CONTACTS = [
  {
    display: '9518175109',
    full: '09518175109',
    waNumber: '919518175109',
  },
  {
    display: '7696583847',
    full: '07696583847',
    waNumber: '917696583847',
  },
];

export const BATCHES: BatchInfo[] = [
  {
    id: '45',
    label: 'BATCH 45',
    dates: '02nd FEB – 22nd FEB',
    duration: '21 Days Residential',
    startMonth: 'February',
  },
  {
    id: '46',
    label: 'BATCH 46',
    dates: '25th FEB – 17th MAR',
    duration: '21 Days Residential',
    startMonth: 'February',
  },
  {
    id: '47',
    label: 'BATCH 47',
    dates: '14th APR – 04th MAY',
    duration: '21 Days Residential',
    startMonth: 'April',
  },
];

export const PILLARS = [
  { id: 'learn', label: 'LEARN', note: 'Clarity through real-world experience' },
  { id: 'belong', label: 'BELONG', note: 'A lifelong Monk Family bond' },
  { id: 'grow', label: 'GROW', note: 'Stronger in body, mind & character' },
  { id: 'heal', label: 'HEAL', note: 'Release fear, doubt & past wounds' },
  { id: 'reflect', label: 'REFLECT', note: 'Daily journaling & self-awareness' },
  { id: 'become', label: 'BECOME', note: 'One complete, authentic YOU' },
];

export const OFFERINGS: TrainingOffering[] = [
  { number: '01', title: 'Effective daily routine by fixing excuses', category: 'character' },
  { number: '02', title: 'Physical, mental & emotional conditioning', category: 'mind' },
  { number: '03', title: 'Better self-awareness', category: 'mind' },
  { number: '04', title: 'Personality development', category: 'ssb' },
  { number: '05', title: 'Daily practice sets for SSB candidates', category: 'ssb' },
  { number: '06', title: 'Strengthening self-belief & value system', category: 'character' },
  { number: '07', title: 'Improved public communication skills', category: 'ssb' },
  {
    number: '08',
    title: 'Bolstering self-esteem & self-respect through responsibility',
    category: 'character',
  },
  { number: '09', title: 'Counsel problems & teach you to face them head-on', category: 'mind' },
  { number: '10', title: 'Install discipline by teaching good habits', category: 'character' },
  { number: '11', title: 'Heal your relationships issues', category: 'relationships' },
  { number: '12', title: 'Help you discover your calling', category: 'character' },
  { number: '13', title: 'Fix relationship issues', category: 'relationships' },
  { number: '14', title: 'Build decision making capability', category: 'ssb' },
  { number: '15', title: 'Build strong moral & ethical code of conduct', category: 'character' },
];

export const MENTAL_CONDITIONING_FEATURE = {
  number: '16',
  title: 'MENTAL CONDITIONING',
  description:
    'To include fear management, self-doubt removal, stress handling, releasing past regrets & failures, over thinking, anger management, and healing emotional wounds.',
};

export const METHODOLOGY_ITEMS: MethodologyItem[] = [
  {
    title: 'PERSONAL INTERACTIONS',
    image: '/assets/brochure/method_personal.jpg',
    caption: 'One-on-one candid conversations that uncover blind spots and build authentic presence.',
  },
  {
    title: 'REFLECTIVE SESSIONS',
    image: '/assets/brochure/method_reflective.jpg',
    caption: 'Group circle dialogues where perspectives expand through honest collective reflection.',
  },
  {
    title: 'REAL-LIFE EXAMPLES',
    image: '/assets/brochure/method_examples.jpg',
    caption: 'Lessons tested on mountain grounds rather than memorized from coaching manuals.',
  },
  {
    title: 'MILITARY LIFE REAL STORIES',
    image: '/assets/brochure/method_military.jpg',
    caption: 'Unfiltered leadership and courage stories straight from 29 years in the Indian Army.',
  },
];

export const RULES_CONTRASTS = [
  { avoid: 'No excuses / victim stories', demand: 'Only Truth' },
  { avoid: 'No comfort zone', demand: 'Only Effort' },
  { avoid: 'No fake confidence', demand: 'Only Responsibility' },
];

export const PROMISES_18 = [
  { num: '01', text: 'We don’t judge you. We accept you as you are & we rebuild you.' },
  { num: '02', text: 'We train mental & emotional strength before physical strength.' },
  { num: '03', text: 'We break your weakness before the world does.' },
  { num: '04', text: 'We don’t comfort you. We confront you.' },
  { num: '05', text: 'We don’t flatter you. We forge you.' },
  { num: '06', text: 'We harden your mind before life hits you.' },
  { num: '07', text: 'We don’t build followers. We build warriors of character.' },
  { num: '08', text: 'We don’t teach motivation. We train for consistency.' },
  { num: '09', text: 'We give you reality, not sympathy.' },
  { num: '10', text: 'We give you direction & replace false comfort with reality checks.' },
  { num: '11', text: 'We replace confusion with clarity & fear with purpose.' },
  { num: '12', text: 'We replace excuses with ownership.' },
  { num: '13', text: 'We sharpen thinking & harden decision-making.' },
  { num: '14', text: 'Basics are mastered before greatness is chased.' },
  { num: '15', text: 'Discipline is not imposed. It is earned through pain & practice.' },
  { num: '16', text: 'We lead from the front, not from a chair.' },
  { num: '17', text: 'We walk with you, not above you.' },
  { num: '18', text: 'We make you mazboot (strong) – not majboor (helpless).' },
];

export const MONK_FAMILY_PHOTOS = [
  {
    src: '/assets/brochure/monk_family_1.jpg',
    alt: 'Soldier Unplugged batch youth cheering together outdoors',
    caption: 'Brotherhood & sisterhood forged in the mountains',
  },
  {
    src: '/assets/brochure/monk_family_2.jpg',
    alt: 'Col Rajeev Bharwan sitting with smiling local children',
    caption: 'Grounding empathy and community spirit',
  },
  {
    src: '/assets/brochure/monk_family_3.jpg',
    alt: 'Col Rajeev Bharwan serving meals to cadets sitting together outdoors',
    caption: 'Leading from the front — service before self',
  },
];

export const PACKING_ITEMS: PackingItem[] = [
  {
    id: 'formal-attire',
    text: 'One set of formal attire with tie and formal shoes. (For female participants, a well-presented suit or saree is acceptable. SSB aspirants are advised to carry a formal pant and shirt.)',
    category: 'apparel',
  },
  {
    id: 'sportswear',
    text: 'Two sets of sportswear along with one pair of sports shoes.',
    category: 'apparel',
  },
  {
    id: 'casual-thermals',
    text: 'Decent casual clothing for daily use. As temperatures may be low, please carry warm clothing including thermals, woollen cap, gloves, and thick socks.',
    category: 'apparel',
  },
  {
    id: 'sleeping-bag',
    text: 'A personal blanket or sleeping bag. (Blanket may be procured locally, if required.)',
    category: 'gear',
  },
  {
    id: 'party-wear',
    text: 'Party wear for the batch closing ceremony (optional).',
    category: 'apparel',
  },
  {
    id: 'water-bottle',
    text: 'One personal water bottle.',
    category: 'gear',
  },
  {
    id: 'tuesdays-with-morrie',
    text: 'The novel "Tuesdays with Morrie".',
    category: 'study',
  },
  {
    id: 'csr-issue',
    text: 'One issue of CSR (Competition Success Review – any month).',
    category: 'study',
  },
  {
    id: 'notebook',
    text: 'One notebook with sufficient stationery.',
    category: 'study',
  },
  {
    id: 'personal-diary',
    text: 'One personal diary for daily reflections and journaling.',
    category: 'study',
  },
  {
    id: 'yoga-mat',
    text: 'A yoga mat for physical and mindfulness sessions.',
    category: 'gear',
  },
  {
    id: 'shaving-kit',
    text: 'A shaving kit.',
    category: 'grooming',
  },
  {
    id: 'grooming-kit',
    text: 'A complete grooming kit with necessary toiletries.',
    category: 'grooming',
  },
  {
    id: 'blanket-hoodies',
    text: 'One blanket and two hoodies.',
    category: 'apparel',
  },
  {
    id: 'umbrella',
    text: 'One umbrella.',
    category: 'gear',
  },
];

export const ENROLLMENT_STEPS = [
  {
    step: '1',
    text: 'Pay Rs. 2,000 on the QR code. Share the transaction screenshot on either of the two contact numbers: 09518175109, 07696583847 along with the name and WhatsApp number of the candidate and the Batch no. enrolled for.',
  },
  {
    step: '2',
    text: 'On confirmation, enrolled candidate will be added to the respective Batch WhatsApp group.',
  },
  {
    step: '3',
    text: 'Balance amount to be submitted on arrival.',
  },
  {
    step: '4',
    text: 'To shift your batch, let us know within 4 days of your registration.',
  },
];

export const REFUND_POLICY = [
  { num: '1', text: 'Registration fee of Rs. 2,000 is non-refundable.' },
  { num: '2', text: 'However, the registration fee is transferable to the subsequent batches.' },
  {
    num: '3',
    text: 'On submission of Rs. 32,000, any withdrawal done till the first 3 days (including the condition of withdrawal before the course starts), will be done with deduction including 18% GST + Rs. 1,000 per day Mess Charges.',
  },
  {
    num: '4',
    text: 'Refund is applicable only if applied within the first 3 days of course commencement.',
  },
  {
    num: '5',
    text: 'Transfer of batch (if intended by the candidate) should be informed within 4 days of the registration. Failing to do so would then require a separate registration for the new batch.',
  },
];

export const NEAREST_POINTS = [
  { type: 'AIRPORT', name: 'Chandigarh', distance: '65 km' },
  { type: 'RAILWAY STATION', name: 'Kalka', distance: '36 km' },
  { type: 'BUS STAND', name: 'Dharampur', distance: '12 km' },
  { type: 'TOY TRAIN STATION', name: 'Kumarhatti', distance: '7.5 km' },
];

export const ROUTE_STOPS: RouteStop[] = [
  {
    id: 'ambala',
    name: 'Ambala',
    role: 'Transit Point (P1)',
    detail: 'OLA / Uber & Roadways buses connect Ambala directly with Chandigarh, Kalka, and Dharampur. Any bus heading towards Shimla or Solan drops you at Kumarhatti.',
  },
  {
    id: 'chandigarh',
    name: 'Chandigarh',
    role: 'Airport · Transit Point (P2)',
    distance: '65 km from campus',
    detail: 'Nearest airport to the campus. OLA / Uber & Roadways buses run frequently towards Shimla/Solan — get down at Kumarhatti.',
  },
  {
    id: 'kalka',
    name: 'Kalka',
    role: 'Railway Station · Transit Point (P3)',
    distance: '36 km from campus',
    detail: 'Nearest major railway station. Board the scenic Kalka–Shimla Toy Train to Kumarhatti, or take a Roadways bus / taxi.',
  },
  {
    id: 'dharampur',
    name: 'Dharampur',
    role: 'Bus Stand · Transit Point (P4)',
    distance: '12 km from campus',
    detail: 'Nearest major bus stand connecting all four transit points. Frequent buses & taxis run uphill to Kumarhatti.',
  },
  {
    id: 'kumarhatti',
    name: 'Kumarhatti',
    role: 'Toy Train Station',
    distance: '7.5 km from campus',
    detail: 'Drop-off point for Shimla/Solan buses. From Kumarhatti you have two options: 1. Walk 7.5 km  2. Take taxi.',
  },
  {
    id: 'koro',
    name: 'Koro',
    role: 'Landmark',
    distance: '200 m before campus',
    detail: 'Pass Koro Treehouse Resort on Koro Kaintahli Road and continue just 200 metres ahead.',
  },
  {
    id: 'kaithali',
    name: 'Kaithali',
    role: 'Campus Destination',
    distance: 'Laghech Ghat · Govt School',
    detail: 'Primary School Laghech Ghat, 200m from Koro Treehouse Resort on Koro Kaintahli Road, Kumarhatti, Himachal Pradesh.',
    isDestination: true,
  },
];
