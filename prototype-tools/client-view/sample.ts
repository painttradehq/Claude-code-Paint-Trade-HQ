// Sample data shaped like the server's rows (GET /estimates/{id}/client-rows and GET /invoices/{id}/client-rows).
// The lines visible in Josh's 28 Dec screenshots of EST-0073 / INV-0043 are copied word for word.
// The client is made up, the rooms not visible in the screenshots are sample lines (chosen so the subtotal, optional total and payment
// terms come to the screenshot's figures: $5,388.04, 7 optional items + $914.40, total $5,926.84), and the logo / photos are stand-ins.

const svg = (w: number, h: number, body: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;
export const LOGO = svg(160, 56, '<rect x="1" y="1" width="158" height="54" rx="8" fill="#F4F2EE" stroke="#C9C3B6" stroke-dasharray="4 3"/><text x="80" y="33" text-anchor="middle" font-family="Arial" font-size="13" fill="#8E897E">Your logo here</text>');
const photo = (a: string, b: string) => svg(800, 500, `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/><text x="400" y="262" text-anchor="middle" font-family="Arial" font-size="22" fill="rgba(255,255,255,.85)">Project photo</text>`);

const BUSINESS = {
  business_name: 'Josh Sano Painting and Restoration',
  abn: '54643772041',
  address: '4/328 Upper Heidelberg Road, Ivanhoe Victoria 3079',
  phone: '03 9125 9070',
  email: 'painting@joshsano.com.au',
  logo_url: LOGO,
  validity_days: 30,
  about_us_blurb: 'Melbourne painting and restoration company. MPA member and 2025 MPA Vic/Tas High Distinction winner. You deal with us directly, from first quote to final walk-through.',
  ratings: [{ platform: 'google', rating: 4.9, count: 87, url: '' }, { platform: 'hipages', rating: 4.8, count: 41, url: '' }],  // stand-in review ratings
  about_us_stats: [{ value: '25+ yrs', label: 'Combined experience' }, { value: '$5M', label: 'Public liability' }, { value: '5–7 yr', label: 'Workmanship warranty' }, { value: 'BP 5735649', label: 'Insurance policy number' }],  // 4th stat: Josh, 28 Dec — fill the empty spot with the insurance number (a Quote setup setting, no code)
  payment_milestones: [{ label: 'Deposit', pct: 30 }, { label: 'Progress payment 1 of 2', pct: 23.33 }, { label: 'Progress payment 2 of 2', pct: 23.33 }, { label: 'Final', pct: 23.34 }],
  terms: [
    { t: 'Your quote', d: "Your quote covers only the surfaces, preparation, products and coats it lists. It's valid for 30 days, and the total includes GST. To accept, sign below or reply by email, then pay the deposit." },
    { t: 'Deposit and progress payments', d: 'The deposit shown in the payment terms on your quote confirms your job, or less where the law sets a lower maximum. Please pay it into the trust account details we provide. A progress payment is due within two days of our written notice, and the final payment is due on completion.' },
    { t: 'Variations and call-out fees', d: "Any change to the scope, materials, price or completion date must be agreed in writing and signed by both of us. If a surface isn't sound or needs extra repair work, that's a variation and we'll document it the same way. Any call-out fees or extra costs will be given to you in advance." },
    { t: 'Extensions of time', d: "We're entitled to a reasonable extension of time if delays are beyond our control, such as rain, heavy dew or extreme heat for exterior work. Please help us avoid delays by keeping the site accessible and making timely decisions on colours and materials." },
    { t: 'Access', d: "Please give us full access to the work area during working hours, plus use of power, water and a toilet. Remove any obstructions before we arrive. If we're delayed because we can't access the site, we charge $75 per hour per painter or subcontractor." },
    { t: 'Standard of work and materials', d: 'We work to the professional standards set by the relevant authorities. We use high-quality, fit-for-purpose products from Dulux, Berger, Taubmans, Haymes or Resene. Please confirm your colours in writing before we start.' },
    { t: 'Surfaces, older homes and hidden damage', d: "New paint won't hide every dent, crack or old patch. Fine cracks at timber joins are natural movement, not a paint defect. If we find rot, water damage or failing old paint, we'll show you and treat the fix as a variation. Homes painted before 1970 may have lead paint, so we test and work lead-safe, and quote any extra cost first. We don't remove asbestos." },
    { t: 'Damage to property', d: "Please remove personal belongings from the work area. If something irreplaceable can't be moved, tell us and we'll take extra care. We're not responsible for damage that was there before we started. If damage is caused solely by us, we'll cover the cost to fix it. If we share responsibility, costs are shared in proportion." },
    { t: 'Insurance', d: 'JSPR holds public liability insurance of at least $5 million, covering liability to third parties for death, personal injury or property damage (policy number BP 5735649).' },
    { t: 'Cleanup', d: 'Unless agreed otherwise, we remove excess and demolished materials and leave the area clean and tidy. Disposal charges may apply for some materials. We never wash paint into drains.' },
    { t: 'Warranty', d: "Our work is covered by a 5 to 7-year warranty against peeling, flaking or blistering caused by faulty application. The period for your job is on your quote, starting from completion once the job is paid in full. It doesn't cover natural yellowing of enamel paints, normal wear and tear, sun fading, damage, or surface problems we didn't cause. To claim, call or email us with photos. We'll inspect and fix covered problems at no cost to you. This warranty is in addition to your other rights and remedies under the law. Our goods and services come with guarantees that cannot be excluded under the Australian Consumer Law. For major failures with the service, you are entitled: to cancel your service contract with us; and to a refund for the unused portion, or to compensation for its reduced value. You are also entitled to choose a refund or replacement for major failures with goods. If a failure with the goods or a service does not amount to a major failure, you are entitled to have the failure rectified in a reasonable time. If this is not done you are entitled to a refund for the goods and to cancel the contract for the service and obtain a refund of any unused portion. You are also entitled to be compensated for any other reasonably foreseeable loss or damage from a failure in the goods or service." },
    { t: 'Photos and marketing', d: "We may use photos and videos of your project on our website, social media and other marketing. We never show your name, house number or anything that identifies your address. If you'd rather we didn't use your project, tell us in writing before work starts." },
  ],
};

const A = (area_id: string, area_name: string, area_dims: string, area_note: string, area_order: number) => ({ area_id, area_name, area_dims, area_note, area_order });
const living = A('living', 'Living room', '3.5 × 5.5 × 2.4 m', '', 0);
const kitchen = A('kitchen', 'Kitchen', '2.8 × 3.4 × 2.4 m', 'Not included: cabinets and tiles', 1);
const bed1 = A('bed1', 'Bedroom 1', '3.2 × 3.6 × 2.4 m', '', 2);
const bed2 = A('bed2', 'Bedroom 2', '3 × 3.3 × 2.4 m', '', 3);
const hall = A('hall', 'Hallway', '1.2 × 6 × 2.4 m', '', 4);
const bath = A('bath', 'Bathroom', '2 × 2.9 × 2.4 m', 'Ceiling only.', 5);
const plaster = A('plaster', 'Plaster repairs', '', '', 6);
const site = A('site', 'Site & setup', '', '', 7);

const CEIL = 'prep · 2 coats · Ceiling and cornices. Prep: fill, sand and spot prime with Haymes Prepcoat Primer Sealer. Paint: Haymes NewLife Interior Ceiling Flat, 2 coats. Paint included.';
const WALLS = 'prep: General wall preparation before painting · 2 coats · Prep: fill, sand and spot prime with Haymes Prepcoat Primer Sealer. Paint: Dulux Wash&Wear Low Sheen, 2 coats. Paint included.';
const SKIRT = '2 coats · Optional. Skirtings. Prep: sand, fill and spot prime with Haymes Prepcoat Primer Sealer. Paint: Haymes Trimplus Semi Gloss, 2 coats. Paint included.';
const DOOR = '2 coats · Optional. Door and frame, both sides. Prep: sand, fill and spot prime with Haymes Prepcoat Primer Sealer. Paint: Haymes Trimplus Semi Gloss, 2 coats. Paint included.';

let n = 0;
const row = (area: any, name: string, sub: string, qty: number, unit_label: string, rate: number, optional = false) => ({ id: `r${++n}`, kind: 'labour', name, sub, qty, unit_label, rate, total: Math.round(qty * rate * 100) / 100, optional, ...area });

const ROWS = [
  row(living, 'Ceilings · Flat', CEIL, 19.25, 'm²', 18),
  row(living, 'Walls · Standard', WALLS, 43.2, 'm²', 18),
  row(living, 'Skirting · Square Edge / DAR', SKIRT, 13.7, 'lm', 12, true),
  row(kitchen, 'Ceilings · Flat', CEIL, 9.52, 'm²', 18),
  row(kitchen, 'Walls · Standard', WALLS, 22.08, 'm²', 18),
  row(kitchen, 'Skirting · Square Edge / DAR', SKIRT, 9.8, 'lm', 12, true),
  row(bed1, 'Ceilings · Flat', CEIL, 11.52, 'm²', 18),
  row(bed1, 'Walls · Standard', WALLS, 25.92, 'm²', 18),
  row(bed1, 'Skirting · Square Edge / DAR', SKIRT, 12.4, 'lm', 12, true),
  row(bed1, 'Doors · Flush', DOOR, 1, 'ea', 154.2, true),
  row(bed2, 'Ceilings · Flat', CEIL, 9.9, 'm²', 18),
  row(bed2, 'Walls · Standard', WALLS, 22.32, 'm²', 18),
  row(bed2, 'Skirting · Square Edge / DAR', SKIRT, 11.6, 'lm', 12, true),
  row(bed2, 'Doors · Flush', DOOR, 1, 'ea', 154.2, true),
  row(hall, 'Ceilings · Flat', CEIL, 7.2, 'm²', 18),
  row(hall, 'Walls · Standard', WALLS, 15.12, 'm²', 18),
  row(hall, 'Skirting · Square Edge / DAR', SKIRT, 3, 'lm', 12, true),
  row(bath, 'Ceilings · Flat', 'prep · primer · 2 coats · Clean off the mould, then 1 coat of Haymes Prepcoat Primer Sealer. Paint: Dulux Wash&Wear +PLUS Kitchen & Bathroom Low Sheen (mould resistant), 2 coats. Paint included.', 5.8, 'm²', 25),
  row(plaster, 'General · Labour – hourly', '2 coats · All plaster repairs: the large cracks in the living room, kitchen and both bedrooms, the old water damage on the lower walls in both bedrooms, and the plaster framing around the sliding door. Each one is opened up, sealed with Haymes Prepcoat Primer Sealer, patched and sanded, then sealed again, ready for the 2 finish coats.', 10, 'hr', 85),
  row(plaster, 'Repair materials', 'Plaster, fillers and other materials for the repairs.', 1, 'job', 150),
  row(site, 'Site set-up and pack-up', '1 hour a day over the 7-day job.', 7, 'hr', 85),
  row(site, 'Floor covering', 'prep · Floors in the work areas, about 59.9 m²: covered before we start and kept covered until the final clean-up.', 59.9, 'm²', 5),
];
const WHERE = ['Living room', 'Kitchen', 'Bedroom 1', 'Bedroom 2', 'Hallway'];

export const QDOC: any = {
  business_name: BUSINESS.business_name,
  business_profile: { ...BUSINESS, pdf_layout: { estimate_footer_text: '', estimate: undefined } },
  rows: ROWS,
  products_rows: [
    { brand: 'Haymes', name: 'NewLife Interior Ceiling Flat', colour: '', surfaces: ['Ceilings'], areas: WHERE },
    { brand: 'Dulux', name: 'Wash&Wear Low Sheen', colour: '', surfaces: ['Walls'], areas: WHERE },
    { brand: 'Haymes', name: 'Ultra Premium Trimplus Semi Gloss', colour: '', surfaces: ['Skirting', 'Doors'], areas: WHERE },
    { brand: 'Dulux', name: 'Wash&Wear +PLUS Kitchen&Bathroom Low Sheen', colour: '', surfaces: ['Ceilings'], areas: ['Bathroom'] },
  ],
  paint_line: null,
  disclosures: [],
  subtotal: 0, discount_amount: 0, tax_amount: 0, total: 0, optional_total: 0,
  discount: {},
  tax: { enabled: true, rate: 10, label: 'GST', inclusive: false },
  accepted_options: [],
};

export const EST: any = {
  status: 'draft',
  estimate_number: 'EST-0073',
  createdAt: '2026-12-22T06:00:00',
  clientName: 'Sam Taylor',
  clientAddress: '14 Elm Street, Fairfield VIC 3078',
  clientPhone: '0400 000 000',
  clientEmail: 'sam.taylor@example.com',
  jobAddressDetails: { address: '14 Elm Street', suburb: 'Fairfield', state: 'VIC', postcode: '3078' },
  est_duration: '7 days',
  presentation_enabled: true,
  presentation: {
    // Every block the presentation can have (Quote setup › Presentation), with stand-in photos, words and links
    drive_photos_url: 'https://example.com/photos', drive_videos_url: 'https://example.com/videos',
    blocks: [
      { type: 'hero', heading: 'Our work', photo: photo('#C8C1B2', '#8F8676'), caption: 'Kew · full interior repaint' },
      { type: 'grid', layout: '2x2', heading: '', photos: [photo('#D3CCBE', '#A79D8B'), photo('#C4CDD4', '#8C9AA6'), photo('#DCCBB8', '#B39A7E'), photo('#CFD3C6', '#9BA38C')], captions: ['Before', 'After', 'Hallway', 'Feature wall'] },
      { type: 'break' },
      { type: 'about', heading: 'A bit about us', text: BUSINESS.about_us_blurb },
      { type: 'grid', layout: '3wide', heading: '', photos: [photo('#D6C3C0', '#A4847F'), photo('#CDD5D9', '#97A6AD'), photo('#D8D2C4', '#ABA18A')], captions: ['Prep', 'Cutting in', 'Clean-up'] },
      { type: 'message', heading: 'A note for you', text: 'Thanks for having us out to look at the job. Any questions about the estimate, just call.' },
      { type: 'reviews' },
      { type: 'links' },
    ] },
};

export const INV_FIRST = 'Alex';
export const INV: any = {
  business_name: BUSINESS.business_name,
  business_profile: { business_name: BUSINESS.business_name, abn: BUSINESS.abn, address: BUSINESS.address, phone: BUSINESS.phone, email: BUSINESS.email, logo_url: LOGO },
  invoice_number: 'INV-0043',
  status: 'sent',
  issue_date: '2026-12-21',
  due_date: '2026-12-28',
  clientName: 'Alex Morgan',
  clientAddress: '8 Sample Road, Bulleen VIC 3105',
  clientPhone: '0400 111 222',
  clientEmail: 'alex.morgan@example.com',
  job_address: '8 Sample Road, Bulleen VIC 3105',
  covers: { kind: 'milestone', label: 'Deposit', pct: 30, quote_number: 'EST-0042', quote_total: 1650, quote_type: 'Residential Exterior', quote_address: '8 Sample Road, Bulleen VIC 3105' },
  rows: [{ id: 'i1', name: 'Deposit · 30% of quote EST-0042', detail: 'Deposit', scope: 'Prep and repaint the black metal front fence and gates', qty: 1, unit: 'job', rate: 450, total: 450 }],
  subtotal: 450,
  tax: { enabled: true, rate: 10, label: 'GST' },
  tax_amount: 45,
  total: 495,
  amount_paid: 0,
  balance: 495,
  pay_online: true,
  terms_days: 7,
  terms_text: '',
  payments: [],
  credits: [],
};
