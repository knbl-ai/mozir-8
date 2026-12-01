// Solaire Residence, Chapel Road No. 1, St. James, Barbados. Everything the page says, with where each fact comes from.
// Sources (office box, ~/Reposatories/apt3d/data):
//   SHEETS = orders/_intake/solaire-2bed/sheet-101…112.pdf (MGA Architecture, stamped by the Barbados architects' board),
//            each floor's area table read off the sheet; levels from the elevations and section 112.
//   COPY   = orders/ord_873c6973…/page/copy.json (room names, lines, captions, areaSold).
//   POI    = orders/ord_873c6973…/apt/highlights/poi.json (OSM places + OSRM foot routes, computed 2026-11-12).
//   FINAL  = projects/Solaire-Barbados/suite/signature/final/final.json (the approved photographs, walk order).
// TODO marks an open question for the admin: never fill one in without a source.
export const MEDIA = '/projects/solaire';

// open questions, shown on the page as quiet TODO marks until the admin decides
export const TODO = {
 place: 'Holetown · Paynes Bay · Holders Hill — to confirm',          // which place name the titles carry
 wordmark: 'our serif, or a trace of the gate sign — to confirm',
 suite: 'Suite 301 on sheet 105 (south end) — inferred, to confirm',
 why: 'Why Barbados: tax, ownership and flights need cited public sources',
 drives: 'Drive times not computed yet',
 sale: 'Which other homes are for sale — to confirm',
} as const;

export const PROJECT = {
 name: 'Solaire Residence',
 address: 'Chapel Road No. 1, St. James, Barbados',     // SHEETS 101 (location plan)
 coast: 'The west coast of Barbados',
 architects: 'MGA Architecture',                         // SHEETS title blocks: the only credit the drawings name
} as const;

// The hero home: the 2-bed end suite at the south-west corner of the west block, 2nd floor.
export const HOME = {
 id: '301',                 // SHEETS 105, inferred (TODO.suite)
 area: '143.1 m²',          // SHEETS 105 area table; COPY areaSold
 areaFt: '1,540 sq ft',     // COPY areaSold
 beds: 2, floor: 2,         // COPY where.floor
 aspect: 'West to the sea · South',   // COPY aspect
 glass: '16 ft',            // SHEETS 105: the sliding glass from the living room to the veranda
} as const;

// The building in figures. Floors and levels: SHEETS 103–107 and section 112. Total and roof: site-plan table, SHEETS 102.
export const BUILDING = {
 floors: 5,
 total: '4,526 m²', totalFt: '48,717 sq ft', roof: '1,086 m²',
 levels: [0.15, 3.65, 7.15, 10.65, 14.15, 17.65],   // m: ground, 1st, 2nd, 3rd, 4th, roof
} as const;

// Each floor as its sheet's area table gives it. 'ours' is the hero home. The 3rd-floor sheet labels its suites 301/302,
// which clashes with the 2nd floor (TODO): kept as printed, marked *, until confirmed. 4th floor areas: sheet 107 table.
export type Home = { id: string; type: string; area?: string; ours?: true };
export type Floor = { n: number; name: string; area: string; homes: Home[]; also: string[] };
export const FLOORS: Floor[] = [
 { n: 0, name: 'Ground floor', area: '758.5 m²', also: ['Core 206 m²', 'Pool', 'Parking under the studio wing'], homes: [
  { id: '101', type: '2-bed', area: '143.1 m²' }, { id: '102', type: '2-bed', area: '133.1 m²' }, { id: '103', type: '2-bed', area: '133.1 m²' }, { id: '104', type: '2-bed', area: '143.1 m²' }] },
 { n: 1, name: 'First floor', area: '1,073 m²', also: ['Amenities 166 m²', 'Storage 80 m²'], homes: [
  { id: '201', type: '2-bed', area: '143.1 m²' }, { id: '202', type: '2-bed', area: '133.1 m²' }, { id: '203', type: '2-bed', area: '133.1 m²' }, { id: '204', type: '2-bed', area: '143.1 m²' }, { id: '205', type: 'Studio', area: '80 m²' }] },
 { n: 2, name: 'Second floor', area: '987.3 m²', also: [], homes: [
  { id: '301', type: '2-bed', area: '143.1 m²', ours: true }, { id: '302', type: '2-bed', area: '133.1 m²' }, { id: '303', type: '2-bed', area: '133.1 m²' }, { id: '304', type: '2-bed', area: '143.1 m²' },
  { id: '305', type: 'Studio', area: '80 m²' }, { id: '306', type: 'Studio', area: '80 m²' }, { id: '307', type: 'Studio', area: '80 m²' }] },
 { n: 3, name: 'Third floor', area: '959 m²', also: ['Lounge 105 m²', 'Services 108 m²'], homes: [
  { id: '301*', type: '3-bed suite', area: '291.1 m²' }, { id: '302*', type: '3-bed suite', area: '291.1 m²' }] },
 { n: 4, name: 'Fourth floor', area: '748 m²', also: ['Open roofed terraces at both ends'], homes: [
  { id: '401', type: '3-bed penthouse', area: '291.1 m²' }, { id: '402', type: '3-bed penthouse', area: '291.1 m²' }] },
];

// The homes by type: our count of the sheets' unit labels (12 two-bed, 4 studios, 2 three-bed suites, 2 penthouses).
export const HOME_TYPES: [string, string][] = [
 ['2-bed suites', '133.1 – 143.1 m² · ground to second floor'],
 ['Studios', '80 m² · in the east wing'],
 ['3-bed suites', '291.1 m² · third floor'],
 ['Penthouses', '291.1 m² · 3 bedrooms · fourth floor'],
];

// Walking routes (POI, OSRM foot profile). Drive times are not computed yet (TODO.drives).
export const WALKS: [string, number][] = [
 ['Paynes Bay Beach', 2], ['Jordans Supermarket', 23], ['Good Shepherd Primary School', 26], ['Oxnards Recreational Park', 28],
];

export const CREDITS = [
 ['Architecture', PROJECT.architects],
] as const;

// ---- The suite on show: 301, the 2-bed end suite at the south-west corner of the 2nd floor (sheet 105; order copy.json:
// "2-Bed End Suite", 143.1 m², west and south). Its photographs: suite/signature/final/final.json (17, walk order), its
// top-down: final/top.png. Room names and lines: copy.json rooms. zone: the room on the top-down picture (2048 × 1152), in
// thousandths of its width and height, measured on the picture; at: where its label would sit.
export type Shot = { id: string; alt: string };
export type Room = { id: string; name: string; line: string; zone: string; shots: Shot[] };
export const SUITE = { floor: 2, id: '301' } as const;
export const ROOMS: Room[] = [
 { id: 'foyer', name: 'Entry foyer', line: 'The entrance from the open breezeway, open to the kitchen.', zone: '806,434 962,434 962,799 806,799', shots: [
  { id: 'g-entry', alt: 'The entry foyer, open to the kitchen' }, { id: 'c-marble', alt: 'Marble beside the desk' }] },
 { id: 'kitchen', name: 'Kitchen', line: 'Kitchen run, island and breakfast bar, open to the dining table.', zone: '610,455 791,455 791,938 610,938', shots: [
  { id: 'g-kitchen', alt: 'The kitchen' }, { id: 'g-kitchen-2', alt: 'Kitchen, dining and living' }, { id: 'c-island', alt: 'The Calacatta bar top' }, { id: 'c-crystal', alt: 'The ribbon-wave pendant' }] },
 { id: 'living', name: 'Living & dining', line: 'Sliding glass to the veranda on the west, windows to the south.', zone: '190,455 498,455 498,552 610,552 610,938 190,938', shots: [
  { id: 'g-living', alt: 'The living room and the veranda' }, { id: 'a-living', alt: 'The sofa, turned to the sea' }] },
 { id: 'veranda', name: 'Veranda', line: 'The covered veranda along the whole west front, facing the sea.', zone: '21,49 184,49 184,938 21,938', shots: [
  { id: 'g-veranda', alt: 'The covered veranda' }, { id: 'a-veranda', alt: 'The veranda in the late morning' }] },
 { id: 'bed1', name: 'Primary bedroom', line: 'Sliding glass to the veranda, a fitted closet and an open dressing area by the ensuite.', zone: '190,52 389,52 389,260 493,260 493,431 190,431', shots: [
  { id: 'g-bed1', alt: 'The primary bedroom, the veranda beyond' }, { id: 'c-headboard', alt: 'The bedside' }] },
 { id: 'ensuite', name: 'Ensuite', line: 'Double vanity and a walk-in shower behind a glass door.', zone: '391,52 596,52 596,260 391,260', shots: [
  { id: 'g-ensuite', alt: 'The ensuite' }, { id: 'c-vanity', alt: 'The ensuite basin and bronze' }] },
 { id: 'bed2', name: 'Bedroom 2', line: 'A long high-level window and a fitted closet.', zone: '607,52 801,52 801,434 607,434', shots: [
  { id: 'g-bed2', alt: 'Bedroom 2' }] },
 { id: 'bath2', name: 'Shower room', line: 'Shower, WC and basin, off the hall to bedroom 2.', zone: '498,260 607,260 607,538 498,538', shots: [
  { id: 'g-bath2', alt: 'The shower room' }, { id: 'c-onyx', alt: 'The shower-room basin' }] },
];
