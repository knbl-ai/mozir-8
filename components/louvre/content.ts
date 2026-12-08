// Louvre Abu Dhabi Residences, Saadiyat Grove, Cultural District, Saadiyat Island, Abu Dhabi (Aldar Properties).
// A Signature demo for Beyond Real Estate (RESID-56). Everything the page says, with where each fact comes from.
// Sources (office box, ~/Reposatories/apt3d/data/projects/Louvre-Abu-Dhabi-Residences/source):
//   BROCHURE = "9-Aldar LOUVRE RESIDENCES.pdf" (61 pages; page numbers as in the PDF)
//   AG03     = "7-AG03 - ADM BUILDING R-15 LEVEL 4 to LEVEL 6" (W.S. Atkins for Aldar): building R-15, plot C2, sector SDN8,
//              each floor's area table (Unit Area-1 = gross sellable area, Ua = balcony); room labels on the plans
//   TYPES    = the six type sheets (Studio A/B, 1BR A, 2BR A, 2BR+maid B, 3BR A) with room sizes
//   OSRM     = router.project-osrm.org drives from the Grove plot (2026-12-06), see LocationMap.tsx
// Admin decisions 2026-12-06: the building is the hero; one home gets the interior set; unit numbers are not shown, areas
// are; Beyond Real Estate in the enquiry and the footer; open details are decided by us (it is a demo).
// Admin 2026-12-08 reverses the unit-number rule: the level plan shows each home's unit number (AG03's labels, 401–610;
// selector/building.json ids), and the home on show reads "On show · 609".
export const MEDIA = '/projects/louvre';

export const PROJECT = {
 name: 'Louvre Abu Dhabi Residences',
 short: 'Louvre Residences',
 district: 'Saadiyat Grove · Cultural District',      // BROCHURE p.9–10
 island: 'Saadiyat Island, Abu Dhabi',                 // BROCHURE p.9
 developer: 'Aldar',                                    // BROCHURE p.1, p.3
 partnership: 'For the first time, Louvre Abu Dhabi lends its name to a residential development.',   // BROCHURE p.4
 agent: 'Beyond Real Estate',                           // the client (RESID-56)
 agentMail: 'info@beyond-uae.com',                      // RESID-56 (the client's public address)
} as const;

// The home on show: a 2-bedroom with a maid's room in the middle of R-15's wing, level 6 (AG03). The measured site model
// (box louvre/model, views.json, 2026-12-07) shows 88 % of its living-room glass and 90 % of its balcony seeing the Louvre
// dome, ~465 m to the west-south-west, from one floor above the next home with the same view. The level-6 corner home
// first proposed sees it only past its corner (24 %). Type sheet: "2 Bedrooms + Maid's Room, Type B" (TYPES).
export const HOME = {
 level: 6,
 type: "2 bedrooms + maid's room",
 area: '140.2 m²',          // AG03 level 6, Unit Area-1 (140.21)
 areaFt: '1,509 sq ft',     // 140.21 × 10.764
 balcony: '12.1 m²',        // AG03 level 6, Ua (12.08)
 aspect: 'West-south-west · the Louvre dome',   // model: glass faces 235°, the dome at 253°
} as const;

// The building in figures, only what the material states. R-15 is one of the Louvre-branded buildings on the Grove's west
// edge (AG03 key plan); its total floors and the project's total homes are not in the material, so the page does not say them.
export const BUILDING = {
 name: 'R-15',
 traced: 27,                // AG03: levels 4–6, 7 + 10 + 10 homes (our count)
 range: '44.5 – 145.9 m²',  // AG03 tables, Unit Area-1
 storey: '4.1 m',           // AG03: volumetric space ÷ Unit Area-2 = 4.08 m floor to floor (ours)
} as const;

// The homes by type on the traced floors (our count of AG03's room labels; types named as the TYPES sheets name them).
export const HOME_TYPES: [string, string][] = [
 ['Studios', '44.5 – 48.1 m² · balcony on the front'],
 ['1 bedroom', '91.8 – 91.9 m² · corner balcony'],
 ['2 bedrooms', '111.8 – 132.1 m²'],
 ["2 bedrooms + maid's", '137.2 – 145.9 m² · the largest homes'],
];

// What residents have (BROCHURE p.33–42, amenities list p.47).
export const FACILITIES: [string, string][] = [
 ['Sunset deck', 'Infinity pool facing the Louvre'],
 ['Bien-être centre', 'Gym · sauna · yoga & pilates'],
 ['Cinéma Privé', 'A residents’ theatre'],
 ['Le Salon Détente', 'Lounge, library, meeting rooms'],
];
// Services (BROCHURE p.43–47)
export const SERVICES = ['24/7 concierge', 'Valet & doorman', 'Chef Privé', 'Art conseiller', 'Pet concierge', 'Housekeeping'];

// Interiors (BROCHURE p.49–52): two palettes, porcelain floors, wood-veneer doors, marble and metallic accents.
export const FINISHES = {
 light: 'Light Premium · taupe and creamy undertones',
 dark: 'Dark Premium · charcoal with slate-grey undertones',
} as const;

// "Why Saadiyat", written over the furnishing film. Public facts with their sources.
export const WHY: [string, string, string][] = [
 ['Freehold', 'Open to every nationality', 'Saadiyat Island is an Abu Dhabi investment zone (Abu Dhabi Law No. 13 of 2019, amending Law No. 3 of 2005: freehold for all nationalities in investment zones)'],
 ['Golden Visa', 'For property from AED 2 million', 'UAE Federal Authority for Identity and Citizenship (ICP), 10-year residence for property investors'],
 ['Museum privileges', 'Louvre Abu Dhabi membership', 'BROCHURE p.60: membership benefits and an annual residents’ event'],
 ['Estidama Pearl', 'Built to Abu Dhabi’s green rating', 'BROCHURE p.48'],
];

// ---- The home on show: its rooms in walk order, sizes from the type sheet (TYPES, 2BR + maid's Type B). Photographs arrive
// in public/projects/louvre/residence/<id>(.sm).webp; the top-down in plan/top-v.webp (upright, 1152 × 2048). Each room's
// zone is a polygon on that picture in thousandths of its width and height (x, y), traced from the worker's measured boxes
// (box: louvre/zones-top-v.json) and corrected against the picture 2026-12-07; the primary bedroom includes its walk-in closet.
export type Shot = { id: string; alt: string };
export type Room = { id: string; name: string; line: string; zone: string; shots: Shot[] };
export const ROOMS: Room[] = [
 { id: 'living', name: 'Living & dining', line: 'Floor-to-ceiling glass to the balcony, the dome beyond.', zone: '340,640 862,640 862,953 340,953', shots: [
  { id: 'g-living', alt: 'The living room, the Louvre dome through the glass' }, { id: 'c-marble', alt: 'Marble and a metallic edge' }] },
 { id: 'kitchen', name: 'Kitchen', line: 'An open kitchen to the living room, stone counter and island.', zone: '62,645 336,645 336,953 62,953', shots: [
  { id: 'g-kitchen', alt: 'The open kitchen' }] },
 { id: 'balcony', name: 'Balcony', line: '12.1 m², facing the Louvre across the water.', zone: '874,440 977,440 977,953 874,953', shots: [
  { id: 'g-balcony', alt: 'The balcony at sunset, the dome beyond' }] },
 { id: 'bed1', name: 'Primary bedroom', line: '3.9 × 3.6 m, a walk-in closet and its own bathroom.', zone: '421,50 866,50 866,267 62,267 62,203 421,203', shots: [
  { id: 'g-bed1', alt: 'The primary bedroom' }] },
 { id: 'bed2', name: 'Bedroom', line: '3.9 × 3.3 m, with a bathroom beside it.', zone: '460,283 859,283 859,505 460,505', shots: [
  { id: 'g-bed2', alt: 'The second bedroom' }] },
 { id: 'bath', name: 'Bathroom', line: 'Porcelain floor and walls, Light Premium.', zone: '62,50 403,50 403,198 62,198', shots: [
  { id: 'g-bath', alt: 'The primary bathroom' }] },
];
