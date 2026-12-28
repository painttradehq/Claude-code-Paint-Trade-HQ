// Presentation makeover mock-up (Josh, 28 Dec: "make the mock-up with all of it including claude").
// Sample data only: the business details are the sample used in the estimate mock-up; people, reviews, photos, colours and
// Claude's words are stand-ins. Nothing here is built into the app — every business fills in its own.

export type BlockType = 'cover' | 'hero' | 'grid' | 'beforeAfter' | 'story' | 'process' | 'why' | 'team' | 'testimonials' | 'ratings' | 'colours' | 'badges' | 'video' | 'faq' | 'note' | 'similar' | 'cta' | 'break';
export type Bg = 'white' | 'tint' | 'brand';
export type Block = { id: string; type: BlockType; heading?: string; text?: string; bg?: Bg; photos?: string[]; captions?: string[]; items?: any[]; side?: 'left' | 'right'; cols?: number; count?: number; button?: string; url?: string; showDate?: boolean };
export type Theme = { accent: string; font: 'classic' | 'clean' | 'bold' };

export const BLOCK_INFO: Record<BlockType, { label: string; icon: string; desc: string }> = {
  cover: { label: 'Cover page', icon: '▣', desc: 'Your logo, a big photo and who it’s for. Always first.' },
  hero: { label: 'Big photo', icon: '▭', desc: 'One large photo with a heading and caption.' },
  grid: { label: 'Photo grid', icon: '▦', desc: '2, 3 or 4 photos across, with captions. Tap to enlarge.' },
  beforeAfter: { label: 'Before and after', icon: '◧', desc: 'A slider online, side by side in the PDF.' },
  story: { label: 'Photo and words', icon: '▤', desc: 'Your story or any text, with a photo on the left or right.' },
  process: { label: 'Our process', icon: '①', desc: 'Numbered steps from first visit to final walk-through.' },
  why: { label: 'Why choose us', icon: '✓', desc: 'A short list with icons.' },
  team: { label: 'Meet the team', icon: '☺', desc: 'Photo, name and role for each person.' },
  testimonials: { label: 'Testimonials', icon: '❝', desc: 'Words from past clients.' },
  ratings: { label: 'Review ratings', icon: '★', desc: 'Your Google, hipages and other ratings (Quote setup › Reviews & ratings).' },
  colours: { label: 'Colours for this job', icon: '◉', desc: 'Swatches filled from the estimate’s Products and colours.' },
  badges: { label: 'Guarantees and memberships', icon: '⬡', desc: 'Warranty, insurance, licences, memberships, awards.' },
  video: { label: 'Video', icon: '▶', desc: 'Plays on the page online; a QR code in the PDF.' },
  faq: { label: 'Common questions', icon: '?', desc: 'Questions and answers; opens and closes online.' },
  note: { label: 'Personal note', icon: '✎', desc: 'A note to the client, with fill-ins like their first name.' },
  similar: { label: 'Similar jobs', icon: '⌂', desc: 'Photos from your past jobs of the same type, picked automatically.' },
  cta: { label: 'Accept button', icon: '➜', desc: '“View and accept your estimate” — back to the estimate.' },
  break: { label: 'New PDF page', icon: '⤓', desc: 'Starts a new page in the PDF.' },
};
export const ADDABLE: BlockType[] = ['hero', 'grid', 'beforeAfter', 'story', 'process', 'why', 'team', 'testimonials', 'ratings', 'colours', 'badges', 'video', 'faq', 'note', 'similar', 'cta', 'break'];

// ---------- stand-in photos (SVG, no real photos)
const svgUri = (s: string) => 'data:image/svg+xml;utf8,' + encodeURIComponent(s);
export const ph = (a: string, b: string, label = 'Project photo', stripes = false) => svgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/>` +
  (stripes ? '<g opacity=".22">' + Array.from({ length: 14 }, (_, i) => `<rect x="${i * 90 + 20}" y="${80 + (i % 3) * 40}" width="${30 + (i % 4) * 14}" height="${500 + (i % 5) * 30}" fill="#5b4a3a"/>`).join('') + '</g>' : '<rect x="110" y="190" width="380" height="430" fill="rgba(255,255,255,.18)"/><rect x="560" y="260" width="520" height="360" fill="rgba(0,0,0,.07)"/>') +
  `<text x="600" y="410" font-family="Arial" font-size="40" fill="rgba(255,255,255,.88)" text-anchor="middle">${label}</text></svg>`);
export const face = (c: string, initials: string) => svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="${c}"/><circle cx="200" cy="160" r="78" fill="rgba(255,255,255,.55)"/><rect x="90" y="260" width="220" height="160" rx="100" fill="rgba(255,255,255,.55)"/><text x="200" y="385" font-family="Arial" font-size="34" fill="rgba(0,0,0,.45)" text-anchor="middle">${initials}</text></svg>`);
export const LOGO = svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="110" viewBox="0 0 320 110"><rect x="1" y="1" width="318" height="108" rx="14" fill="#F4F2EE" stroke="#D8D3C7" stroke-dasharray="6 5"/><text x="160" y="62" font-family="Arial" font-size="20" fill="#9B968A" text-anchor="middle">Your logo here</text></svg>`);

// The business's photo library (from its jobs and uploads), each tagged so Claude can pick
export const LIBRARY = [
  { id: 'p1', src: ph('#C8C1B2', '#8F8676', 'Living room · Kew'), tags: ['interior', 'living room'], job: 'Kew · Interior repaint · 2025' },
  { id: 'p2', src: ph('#D3CCBE', '#A79D8B', 'Hallway · Ivanhoe'), tags: ['interior', 'hallway'], job: 'Ivanhoe · Interior repaint · 2025' },
  { id: 'p3', src: ph('#C4CDD4', '#8C9AA6', 'Bedroom · Fairfield'), tags: ['interior', 'bedroom'], job: 'Fairfield · Interior repaint · 2024' },
  { id: 'p4', src: ph('#DCCBB8', '#B39A7E', 'Kitchen · Northcote'), tags: ['interior', 'kitchen'], job: 'Northcote · Interior repaint · 2025' },
  { id: 'p5', src: ph('#CFD3C6', '#9BA38C', 'Feature wall · Kew'), tags: ['interior', 'feature wall'], job: 'Kew · Interior repaint · 2025' },
  { id: 'p6', src: ph('#B9C4C9', '#7E8F98', 'Weatherboards · Heidelberg'), tags: ['exterior'], job: 'Heidelberg · Exterior repaint · 2025' },
  { id: 'p7', src: ph('#D6C3C0', '#A4847F', 'Prep · sanding'), tags: ['interior', 'process'], job: 'Bulleen · Interior repaint · 2024' },
  { id: 'p8', src: ph('#CDD5D9', '#97A6AD', 'Cutting in'), tags: ['interior', 'process'], job: 'Kew · Interior repaint · 2025' },
  { id: 'p9', src: ph('#D8D2C4', '#ABA18A', 'Clean-up'), tags: ['interior', 'process'], job: 'Ivanhoe · Interior repaint · 2025' },
  { id: 'p10', src: ph('#C9C2D6', '#8E86A6', 'Office fit-out · Richmond'), tags: ['commercial'], job: 'Richmond · Commercial · 2024' },
  { id: 'p11', src: ph('#D9CDBE', '#A99478', 'Heritage cornice · Carlton'), tags: ['heritage', 'interior'], job: 'Carlton · Heritage restoration · 2024' },
  { id: 'p12', src: ph('#BFD0C6', '#83A08E', 'Front fence · Bulleen'), tags: ['exterior'], job: 'Bulleen · Exterior · 2025' },
];
export const BEFORE = ph('#B8A994', '#7E6E5A', 'Before', true);
export const AFTER = ph('#EEEBE3', '#CFCAB9', 'After');
const L = (id: string) => LIBRARY.find((p) => p.id === id)!.src;

// ---------- the sample business, client and estimate
export const BUSINESS = { name: 'Josh Sano Painting and Restoration', abn: 'ABN 54643772041', phone: '03 9125 9070', email: 'painting@joshsano.com.au', address: '4/328 Upper Heidelberg Road, Ivanhoe Victoria 3079', accent: '#4B3E86',
  ratings: [{ platform: 'Google', mark: 'G', color: '#4285F4', rating: 4.9, count: 87 }, { platform: 'hipages', mark: 'hi', color: '#2F6F5E', rating: 4.8, count: 41 }] };
export const CLIENT = { first_name: 'Sam', name: 'Sam Taylor', address: '14 Elm Street, Fairfield VIC 3078', suburb: 'Fairfield', job_type: 'interior repaint', number: 'EST-0073', date: '22 Dec 2026', total: '$5,926.84' };
export const FILL_INS = [{ key: '{first_name}', label: 'First name' }, { key: '{suburb}', label: 'Suburb' }, { key: '{job_type}', label: 'Job type' }, { key: '{business}', label: 'Business' }];
export const fill = (s: string | undefined) => (s || '').replace(/\{first_name\}/g, CLIENT.first_name).replace(/\{suburb\}/g, CLIENT.suburb).replace(/\{job_type\}/g, CLIENT.job_type).replace(/\{business\}/g, BUSINESS.name);
// From the estimate's Products and colours (stand-in colour names until colours are confirmed on the estimate)
export const JOB_COLOURS = [
  { name: 'Warm white', product: 'Dulux Wash&Wear Low Sheen', where: 'Walls · living room, kitchen, bedrooms, hallway', hex: '#F1ECE1' },
  { name: 'Ceiling white', product: 'Haymes NewLife Interior Ceiling Flat', where: 'Ceilings', hex: '#F8F7F2' },
  { name: 'Soft stone', product: 'Dulux Wash&Wear Low Sheen', where: 'Feature wall · living room', hex: '#BDB5A6' },
  { name: 'Gloss white', product: 'Haymes Ultra Premium Trimplus Semi Gloss', where: 'Skirting and doors', hex: '#FBFAF6' },
];

let n = 0; export const uid = () => `b${Date.now().toString(36)}${(n++).toString(36)}`;
export const makeBlock = (type: BlockType): Block => {
  const b: Block = { id: uid(), type, bg: 'white' };
  switch (type) {
    case 'cover': Object.assign(b, { heading: 'Your {job_type} proposal', photos: [L('p1')], showDate: true }); break;
    case 'hero': Object.assign(b, { heading: 'Our work', photos: [L('p1')], captions: ['Kew · full interior repaint'] }); break;
    case 'grid': Object.assign(b, { heading: '', cols: 2, photos: [L('p2'), L('p3'), L('p4'), L('p5')], captions: ['Hallway', 'Bedroom', 'Kitchen', 'Feature wall'] }); break;
    case 'beforeAfter': Object.assign(b, { heading: 'Before and after', photos: [BEFORE, AFTER], captions: ['Before', 'After'] }); break;
    case 'story': Object.assign(b, { heading: 'A bit about us', side: 'right', photos: [L('p7')], text: 'Melbourne painting and restoration company. MPA member and 2025 MPA Vic/Tas High Distinction winner. You deal with us directly, from first quote to final walk-through.' }); break;
    case 'process': Object.assign(b, { heading: 'How we work', items: [
      { title: 'Estimate and colours', text: 'We measure up, price every room and help you choose colours.' },
      { title: 'Prep', text: 'Furniture moved and covered, floors protected, walls filled and sanded.' },
      { title: 'Painting', text: 'Two full coats with quality paint, cut in by hand.' },
      { title: 'Clean-up', text: 'Site cleaned every day; everything put back where it was.' },
      { title: 'Final walk-through', text: 'We go through every room with you before we call it done.' }] }); break;
    case 'why': Object.assign(b, { heading: 'Why choose us', items: [
      { icon: '🛡', title: 'Fully insured', text: '$5M public liability.' }, { icon: '🧹', title: 'Clean site', text: 'Floors and furniture protected, cleaned daily.' },
      { icon: '⏱', title: 'On time', text: 'We start and finish when we say.' }, { icon: '★', title: '5–7 year warranty', text: 'On workmanship.' }] }); break;
    case 'team': Object.assign(b, { heading: 'Meet the team', items: [
      { name: 'Jordan', role: 'Owner and estimator', photo: face('#C9C2D6', 'J') }, { name: 'Chris', role: 'Lead painter', photo: face('#C4CDD4', 'C') }, { name: 'Priya', role: 'Painter', photo: face('#D9CDBE', 'P') }] }); break;
    case 'testimonials': Object.assign(b, { heading: 'What our clients say', items: [
      { quote: 'Tidy, on time and the finish is beautiful. They covered everything and left the house cleaner than they found it.', name: 'Emma', suburb: 'Kew', stars: 5 },
      { quote: 'Great advice on colours and a fair price. We’ve already booked them for the outside.', name: 'Daniel', suburb: 'Ivanhoe', stars: 5 }] }); break;
    case 'ratings': Object.assign(b, { heading: 'Rated by our clients' }); break;
    case 'colours': Object.assign(b, { heading: 'Colours for your home' }); break;
    case 'badges': Object.assign(b, { heading: 'Guarantees and memberships', items: [
      { icon: '★', title: '5–7 year warranty', text: 'On workmanship' }, { icon: '🛡', title: '$5M public liability', text: 'Fully insured' },
      { icon: '⬡', title: 'MPA member', text: 'Master Painters Australia' }, { icon: '🏆', title: '2025 MPA Vic/Tas', text: 'High Distinction' }] }); break;
    case 'video': Object.assign(b, { heading: 'See a job from start to finish', url: 'https://youtube.com/…', captions: ['Kew interior repaint · 1 min 40'] }); break;
    case 'faq': Object.assign(b, { heading: 'Common questions', items: [
      { q: 'Do I need to move the furniture?', a: 'No. We move and cover it, and put it back when we finish each room.' },
      { q: 'How long will it take?', a: 'About 7 working days for this job. We’ll confirm a start date when you accept.' },
      { q: 'What happens if it rains?', a: 'This is an inside job, so weather doesn’t stop us.' },
      { q: 'Can I change a colour once you’ve started?', a: 'Yes, before that room is painted. After, it’s a variation we’ll price first.' }] }); break;
    case 'note': Object.assign(b, { heading: 'A note for you', bg: 'tint', text: 'Hi {first_name}, thanks for having us out to {suburb}. Everything for your {job_type} is in the estimate. Any questions, just call.' }); break;
    case 'similar': Object.assign(b, { heading: 'Jobs like yours', count: 3 }); break;
    case 'cta': Object.assign(b, { heading: 'Ready to go?', text: 'Look through your estimate, tick any extras you’d like, and accept online.', button: 'View and accept your estimate', bg: 'brand' }); break;
    case 'break': break;
  }
  return b;
};
const T = (types: BlockType[], tweak: (b: Block) => void = () => {}) => types.map((t) => { const b = makeBlock(t); tweak(b); return b; });

export const TEMPLATES: { key: string; name: string; desc: string; make: () => Block[] }[] = [
  { key: 'interior', name: 'Interior repaint', desc: 'Every block, for a full house job.', make: () => T(['cover', 'note', 'hero', 'grid', 'break', 'story', 'process', 'beforeAfter', 'why', 'break', 'colours', 'team', 'testimonials', 'ratings', 'badges', 'video', 'similar', 'faq', 'cta']) },
  { key: 'exterior', name: 'Exterior', desc: 'Before and after first, weather and prep.', make: () => T(['cover', 'beforeAfter', 'grid', 'process', 'why', 'break', 'testimonials', 'ratings', 'badges', 'cta'], (b) => { if (b.type === 'cover' || b.type === 'hero') b.photos = [L('p6')]; if (b.type === 'grid') b.photos = [L('p6'), L('p12'), L('p6'), L('p12')]; }) },
  { key: 'commercial', name: 'Commercial', desc: 'Straight to the point: process, cover, references.', make: () => T(['cover', 'story', 'grid', 'process', 'badges', 'break', 'testimonials', 'cta'], (b) => { if (b.type === 'cover') b.photos = [L('p10')]; if (b.type === 'grid') { b.cols = 3; b.photos = [L('p10'), L('p8'), L('p9')]; b.captions = ['Office', 'After hours', 'Handover']; } }) },
  { key: 'heritage', name: 'Heritage and restoration', desc: 'The story, the craft and the care.', make: () => T(['cover', 'story', 'beforeAfter', 'grid', 'process', 'badges', 'break', 'faq', 'testimonials', 'cta'], (b) => { if (b.type === 'cover' || b.type === 'story') b.photos = [L('p11')]; }) },
];

// ---------- Claude's sample suggestions (what Claude would write; in the app these come from Claude, from the business's own words and this quote)
export const CLAUDE = {
  story: [
    'We’re a Melbourne painting and restoration company — MPA members and 2025 MPA Vic/Tas High Distinction winners. You deal with us directly, from the first visit to the final walk-through, and we treat your home like our own: furniture covered, floors protected and the site left clean every day.',
    'Painting is all we do, and we take it seriously. MPA members, 2025 MPA Vic/Tas High Distinction winners, and the same small team from start to finish — so the people who quote your job are the people who paint it.',
  ],
  note: [
    'Hi {first_name}, thanks for having us out to {suburb}. We’ve priced your full {job_type} — ceilings, walls and skirting through the living room, kitchen, both bedrooms, the hallway and bathroom — and listed the doors and extra skirting as optional, so you can choose. If you’d like to see colour samples on your walls before you decide, we’re happy to bring them out.',
    'Hi {first_name}, it was great to see the house in {suburb}. Your estimate covers every room we walked through, with a few optional extras you can tick online. We can usually start within two weeks of you accepting — just let us know what suits.',
  ],
  faq: [[
    { q: 'Do I need to be home while you paint?', a: 'No. Most clients leave us a key; we lock up and send you a photo of each room at the end of the day.' },
    { q: 'How long will it take?', a: 'About 7 working days for this job. We’ll confirm a start date when you accept.' },
    { q: 'Is the paint included?', a: 'Yes — every product on your estimate is included in the price.' },
    { q: 'What if I want to add a room later?', a: 'We’ll price it as a variation before we start it, so there are no surprises.' }]],
  why: [[
    { icon: '🛡', title: 'Fully insured', text: '$5M public liability, so your home is covered.' }, { icon: '🏆', title: 'Award-winning', text: '2025 MPA Vic/Tas High Distinction.' },
    { icon: '🧹', title: 'Clean every day', text: 'Floors and furniture protected, site swept daily.' }, { icon: '★', title: 'Up to 7 years', text: 'Workmanship warranty on every job.' }]],
  process: [[
    { title: 'Colour advice', text: 'Samples on your walls before you decide.' }, { title: 'Protect and prep', text: 'Covers down, walls filled and sanded smooth.' },
    { title: 'Two full coats', text: 'Quality paint, cut in by hand.' }, { title: 'Walk-through', text: 'We check every room with you before we finish.' }]],
  photos: { pick: ['p1', 'p2', 'p3', 'p5'], why: 'Picked 4 photos from interior repaints like this one: a living room, a hallway, a bedroom and a feature wall — the same rooms as Sam’s estimate.' },
  tailor: [
    'Wrote a personal note from the estimate (rooms, optional extras, start time).',
    'Set "Jobs like yours" to interior repaints near Fairfield.',
    'Picked a cover photo of a living room like Sam’s.',
    'Filled "Colours for your home" from the estimate’s Products and colours.',
  ],
};
