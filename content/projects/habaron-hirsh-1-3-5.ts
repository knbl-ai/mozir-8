// BARON Tel Aviv — HaBaron Hirsh 1, 3 and 5, Ramat Aviv Alef (Villar Ramat Aviv · Nachman Group · Maoz Price Architects).
// RESID-45. An unlisted page that is filled in step by step: the buildings are a white architect's-model placeholder
// rendered from the developer's Revit model (data/projects/HaBaron-Hirsh-1-3-5-Tel-Aviv/building on the box), the homes
// show real images only where an apartment has been produced (C1, B1, E) and a placeholder everywhere else.
// Unit numbers, types and room counts: the developer's floor charts (source/floor-charts/building-{1,3,5}.jpg, 2026-11-24).


export type L = { en: string; he: string };
export const BASE = '/projects/habaron-hirsh-1-3-5';
// The hero is the photoreal aerial (stills/aerial); each building's exact outline in it is a SAM 3 mask (fal, box-prompted,
// nearer buildings win where they overlap): m{n}.png for the highlight, ids.png (B1 red, B3 green, B5 blue, half size) for
// pointing at one.
export const HERO = { image: `${BASE}/hero2/hero.webp`, data: `${BASE}/hero2/hero.json`, mask: (n: number) => `${BASE}/hero2/m${n}.png`, ids: `${BASE}/hero2/ids.png` };
export const RING = { data: `${BASE}/ring/frames.json`, video: `${BASE}/ring/ring.mp4`, dir: `${BASE}/ring` };
export const EASE = [0.22, 1, 0.36, 1] as const;

export type BuildingNo = 1 | 3 | 5;
export const BUILDINGS: { n: BuildingNo; name: L; address: L; note: L }[] = [
 { n: 1, name: { en: 'Building 1', he: 'בניין 1' }, address: { en: 'HaBaron Hirsh 1', he: 'הברון הירש 1' }, note: { en: 'On the corner of Reading Street', he: 'בפינת רחוב רדינג' } },
 { n: 3, name: { en: 'Building 3', he: 'בניין 3' }, address: { en: 'HaBaron Hirsh 3', he: 'הברון הירש 3' }, note: { en: 'Between the two gardens', he: 'בין שתי הגינות' } },
 { n: 5, name: { en: 'Building 5', he: 'בניין 5' }, address: { en: 'HaBaron Hirsh 5', he: 'הברון הירש 5' }, note: { en: 'Beside the car-park entrance', he: 'ליד הכניסה לחניון' } },
];

// A home's place on the building: floors 0–6 have six slots along the building (slot 0 at the HaBaron Hirsh St end,
// the lowest number on the floor); floor 7 has three penthouses (p0 at the same end). The ring's outlines use these ids.
export type Unit = { id: string; building: BuildingNo; no: number; floor: number; slot: string; type: string; rooms: number };

type Row = [no: number, type: string, rooms: number][];
const floorsOf = (b: BuildingNo, rows: Row[]): Unit[] => rows.flatMap((row, floor) => row.map(([no, type, rooms], i) => ({
 id: `${b}-${no}`, building: b, no, floor, type, rooms, slot: floor === 7 ? `f7-p${i}` : `f${floor}-s${i}`,
})));
const typical = (start: number, f: [string, number][]): Row => f.map(([t, r], i) => [start + i, t, r]);
const A = (n: number): Row => typical(n, [['A MIRROR', 4], ['B MIRROR', 3], ['B', 3], ['B MIRROR', 3], ['B', 3], ['A', 4]]);
const C1 = (n: number): Row => typical(n, [['C1 MIRROR', 4], ['D MIRROR', 4], ['F', 4], ['E', 3], ['D', 4], ['C1', 4]]);

export const UNITS: Unit[] = [
 ...floorsOf(1, [
  typical(1, [['Ground D', 4], ['Ground B MIRROR', 3], ['Ground B', 3], ['Ground C', 3], ['Ground B', 3], ['Ground A', 4]]),
  A(7), A(13),
  typical(19, [['A1 MIRROR', 4], ['B MIRROR', 3], ['B', 3], ['B MIRROR', 3], ['B1', 3], ['A1', 4]]),
  typical(25, [['C MIRROR', 4], ['D MIRROR', 4], ['F', 4], ['E', 3], ['D', 4], ['C', 4]]),
  C1(31), C1(37),
  typical(43, [['H', 4], ['L', 4], ['H2', 4]]),
 ]),
 ...floorsOf(3, [
  typical(1, [['Ground D', 4], ['Ground B MIRROR', 3], ['Ground B', 3], ['Ground C', 3], ['Ground B', 3], ['Ground A', 4]]),
  A(7), A(13),
  typical(19, [['A1 MIRROR', 4], ['B1 MIRROR', 3], ['B', 3], ['B MIRROR', 3], ['B1', 3], ['A1', 4]]),
  typical(25, [['C MIRROR', 4], ['D MIRROR', 4], ['F', 4], ['E', 3], ['B1', 3], ['A', 4]]),
  C1(31), C1(37),
  typical(43, [['H', 4], ['L', 4], ['H2', 4]]),
 ]),
 ...floorsOf(5, [
  typical(1, [['Ground F', 2], ['Ground E', 3], ['Ground C', 3], ['Ground B', 3], ['Ground G', 4]]),
  A(6), A(12),
  typical(18, [['A1 MIRROR', 4], ['B1 MIRROR', 3], ['B', 3], ['B MIRROR', 3], ['B1', 3], ['A1', 4]]),
  typical(24, [['A MIRROR', 4], ['B MIRROR', 3], ['F', 4], ['E', 3], ['D', 4], ['C', 4]]),
  C1(30), C1(36),
  typical(42, [['H', 4], ['L', 4], ['H2', 4]]),
 ]),
];
export const unitsOf = (b: BuildingNo) => UNITS.filter(u => u.building === b);
export const unitAt = (b: BuildingNo, slot: string) => UNITS.find(u => u.building === b && u.slot === slot);
export const unitById = (id: string | null | undefined) => (id ? UNITS.find(u => u.id === id) : undefined);

// The plan family of a type: "C1 MIRROR" is the C1 plan flipped, "Ground B" the ground-floor B.
export const family = (type: string) => type.replace(/^Ground\s+/, '').replace(/\s+MIRROR$/, '');
export const isMirror = (type: string) => /MIRROR$/.test(type);
export const isPenthouse = (u: Unit) => u.floor === 7;

// ---- media per plan family (real only where an apartment was produced)
export type Still = { src: string; label: L };
const still = (dir: string, name: string, en: string, he: string): Still => ({ src: `${dir}/${name}.webp`, label: { en, he } });
// The client set of interior views (review page "Interior views", 2026-11-30): view-01… in walkthrough order, arrival first.
const views = (dir: string, labels: [string, string][]): Still[] => labels.map(([en, he], i) => still(dir, `view-${String(i + 1).padStart(2, '0')}`, en, he));
const C1_DIR = `${BASE}/media/c1`, B1_DIR = `${BASE}/media/b1`, F_DIR = `${BASE}/media/f`, H_DIR = `${BASE}/media/h`, E_DIR = '/projects/habaron-hirsh-1/r2/media/28', E2_DIR = `${BASE}/media/e`;
// What each plan family has so far. Stills are real where an apartment was produced (C1, B1, F, H, E; 33+34 per unit);
// plans are the developer's sales plans (source/apartments); areas are our traces of those plans (≈).
export type HomeMedia = {
 stills: Still[]; source?: L; plan?: string; rooms?: number; area?: number; outdoorArea?: number; outdoor?: L;
 film?: { src: string; poster: string }; model?: string; modelPoster?: string;
};
const PLANS = `${BASE}/media/plans`;
const balcony: L = { en: 'Balcony', he: 'מרפסת' };
export const MEDIA: Record<string, HomeMedia> = {
 C1: { area: 87, outdoorArea: 10, outdoor: balcony, plan: `${PLANS}/C1.webp`,
  film: { src: `${C1_DIR}/film-480p.mp4`, poster: `${C1_DIR}/film-poster.webp` }, model: `${BASE}/media/models/c1.glb`, modelPoster: `${BASE}/media/models/c1-poster.webp`,
  source: { en: 'Shown: apartment 36, building 1', he: 'מוצגת: דירה 36, בניין 1' }, stills: [
  still(C1_DIR, 'view-01', 'Living and dining', 'סלון ופינת אוכל'), still(C1_DIR, 'view-02', 'Dining area by the corner windows', 'פינת האוכל ליד חלונות הפינה'),
  still(C1_DIR, 'balcony-r2', 'Balcony', 'המרפסת'), still(C1_DIR, 'view-03', 'Living room, the TV wall and the hallway', 'הסלון, קיר הטלוויזיה והמסדרון'),
  still(C1_DIR, 'view-04', 'Kitchen', 'המטבח'), still(C1_DIR, 'view-05', 'Living room', 'הסלון'),
  still(C1_DIR, 'view-06', 'Bedroom', 'חדר שינה'), still(C1_DIR, 'view-10', 'Safe room as a bedroom', 'ממ״ד כחדר שינה'),
  still(C1_DIR, 'view-11', 'Parents’ suite', 'סוויטת הורים')] },
 B1: { area: 62, outdoorArea: 10.9, outdoor: balcony, plan: `${PLANS}/B1.webp`,
  film: { src: `${B1_DIR}/film-480p.mp4`, poster: `${B1_DIR}/film-poster.webp` },
  source: { en: 'Shown: apartment 20, building 3', he: 'מוצגת: דירה 20, בניין 3' }, stills: [
  still(B1_DIR, 'living-r2', 'Living and dining', 'סלון ופינת אוכל'), still(B1_DIR, 'dining-r2', 'Dining by the balcony', 'פינת האוכל מול המרפסת'),
  still(B1_DIR, 'kitchen-r2', 'Kitchen', 'המטבח'), still(B1_DIR, 'balcony-r2', 'Balcony', 'המרפסת'),
  still(B1_DIR, 'view-05', 'Dining and living, toward the TV wall', 'פינת האוכל והסלון, לכיוון קיר הטלוויזיה'),
  still(B1_DIR, 'living-sofa-r2', 'Living room facing the balcony', 'הסלון מול המרפסת'),
  still(B1_DIR, 'view-08', 'Safe room as a children’s room', 'ממ״ד כחדר ילדים'), still(B1_DIR, 'view-09', 'Safe room, the bed', 'הממ״ד, המיטה'),
  still(B1_DIR, 'view-11', 'Parents’ suite', 'סוויטת הורים')] },
 E: { area: 64, outdoorArea: 9.7, outdoor: balcony, plan: '/projects/habaron-hirsh-1/r2/plans/28.webp',
  film: { src: 'https://storage.googleapis.com/knbl-sma/apt3d/site/projects/habaron-hirsh-1/r2/media/28/film-480p.mp4', poster: `${E_DIR}/film-480p-poster.webp` },
  model: '/projects/habaron-hirsh-1/r2/models/28.glb', modelPoster: '/projects/habaron-hirsh-1/r2/models/28-poster.webp',
  source: { en: 'Shown: apartment 28, building 1', he: 'מוצגת: דירה 28, בניין 1' }, stills: [
  // BARON's own copies of apartment 28's views: light-wood kitchen and the metal-bar balcony rail (Hadar, 2026-12-01).
  still(E2_DIR, 'living-r2', 'Dining and living', 'פינת אוכל וסלון'), still(E2_DIR, 'kitchen-r2', 'Kitchen', 'המטבח'),
  still(E2_DIR, 'balcony-r2', 'Balcony', 'המרפסת'), still(E_DIR, 'v-master', 'Main bedroom', 'חדר השינה הראשי'),
  still(E_DIR, 'v-safe', 'Safe room as a study', 'ממ״ד כחדר עבודה'), still(E_DIR, 'v-bath', 'Bathroom', 'חדר רחצה')] },
 F: { area: 77.5, outdoorArea: 9.8, outdoor: balcony, plan: `${PLANS}/F.webp`,
  source: { en: 'Shown: apartment 27, building 1', he: 'מוצגת: דירה 27, בניין 1' }, stills: views(F_DIR, [
   ['Living and dining', 'סלון ופינת אוכל'], ['Dining table for six', 'שולחן אוכל לשישה'], ['Living room', 'הסלון'],
   ['Living room toward the kitchen', 'הסלון לכיוון המטבח'], ['Balcony', 'המרפסת'], ['From the kitchen to the living room', 'מהמטבח אל הסלון'],
   ['Kitchen', 'המטבח'], ['Guest room (safe room)', 'חדר אורחים (ממ״ד)'], ['Family bathroom', 'חדר הרחצה המשפחתי'],
   ['Bedroom', 'חדר שינה'], ['Main bedroom', 'חדר השינה הראשי'], ['Main bedroom’s bathroom', 'חדר הרחצה של חדר השינה הראשי']]) },
 H: { area: 96, outdoorArea: 69, outdoor: { en: 'Two roof terraces', he: 'שתי מרפסות גג' }, plan: `${PLANS}/H.webp`,
  source: { en: 'Shown: penthouse 43, building 1', he: 'מוצג: פנטהאוז 43, בניין 1' }, stills: views(H_DIR, [
   ['Living room', 'הסלון'], ['Living room by the glass wall', 'הסלון מול קיר הזכוכית'], ['Dining table for eight', 'שולחן אוכל לשמונה'],
   ['The big roof terrace', 'מרפסת הגג הגדולה'], ['Outdoor kitchen under the pergola', 'המטבח החיצוני מתחת לפרגולה'],
   ['Main bedroom', 'חדר השינה הראשי'], ['Main bedroom, the bed wall', 'חדר השינה הראשי, קיר המיטה'], ['Reading room', 'חדר הקריאה'],
   ['Reading room, the desk', 'חדר הקריאה, פינת העבודה'], ['Guest bedroom', 'חדר האורחים'], ['Guest bedroom, the mural wall', 'חדר האורחים, קיר הציור'],
   ['The second roof terrace', 'מרפסת הגג השנייה'], ['Bathroom', 'חדר הרחצה'], ['Kitchen', 'המטבח']]) },
};
// Homes shown with their own images instead of their type's: the architect's proposed merge of apartments 33 + 34 in
// building 3, floor 5 (sheet 'מצב מוצע לאיחוד דירות'; box apt33-34). Not a standard type, so it is named as the merge.
const MERGE_33_34: HomeMedia = { rooms: 7, area: 145, outdoorArea: 25.4, outdoor: { en: 'Two balconies', he: 'שתי מרפסות' }, plan: `${PLANS}/M33-34.webp`,
 source: { en: 'Shown: the architect’s proposed merge of apartments 33 + 34 into one 7-room home', he: 'מוצגת: הצעת האדריכל לאיחוד דירות 33 ו־34 לדירת 7 חדרים' },
 stills: views(`${BASE}/media/m33-34`, [
  ['Entrance and kitchen', 'הכניסה והמטבח'], ['Kitchen with the island', 'המטבח עם האי'], ['Living room', 'הסלון'], ['Balcony', 'המרפסת'],
  ['Main bedroom', 'חדר השינה הראשי'], ['Third bedroom', 'חדר שינה שלישי'], ['Children’s room', 'חדר ילדים'], ['Second children’s room (safe room)', 'חדר ילדים שני (ממ״ד)']]) };
export const UNIT_MEDIA: Record<string, HomeMedia> = { '3-33': MERGE_33_34, '3-34': MERGE_33_34 };
// "About the home" (the apartment page's story on scroll): only for the types that were produced, from their plans and
// images; E is apartment 28's published text (content/projects/habaron-hirsh-1.ts).
export const ABOUT: Record<string, { en: string[]; he: string[] }> = {
 C1: { en: [
  'The entrance opens onto one long, bright living space: the dining table by the tall glass, the living room along a travertine wall, and the kitchen beside them. A wide slider leads out to the balcony over the garden.',
  'A corridor leads to the private rooms: the main bedroom with its own bathroom, a second bedroom, the safe room furnished as a third bedroom, and a family bathroom.',
  'Areas follow our tracing of the developer’s sales plan, about 87 m² inside and 10 m² of balcony. The furniture and finishes shown are one way to live in the home.'],
  he: [
  'הכניסה נפתחת לחלל מגורים אחד ארוך ומואר: שולחן האוכל ליד הזיגוג הגבוה, הסלון לאורך קיר טרוורטין והמטבח לצידם. דלת הזזה רחבה מובילה למרפסת מעל הגינה.',
  'מסדרון מוביל לחדרים הפרטיים: חדר השינה הראשי עם חדר רחצה צמוד, חדר שינה שני, הממ״ד המרוהט כחדר שינה שלישי וחדר רחצה משפחתי.',
  'השטחים לפי השרטוט שלנו של תוכנית המכר של היזם, כ־87 מ״ר פנים ו־10 מ״ר מרפסת. הריהוט והגמרים המוצגים הם אפשרות אחת לחיות בבית.'] },
 B1: { en: [
  'The entrance leads straight into the living room and the dining table, with the kitchen in its own corner and the balcony along the whole front.',
  'Off the hall are the main bedroom with its own bathroom, the safe room furnished as a children’s room, and a family bathroom.',
  'Areas follow our tracing of the developer’s sales plan, about 62 m² inside and 11 m² of balcony. The furniture and finishes shown are one way to live in the home.'],
  he: [
  'הכניסה מובילה ישר לסלון ולפינת האוכל, המטבח בפינה משלו והמרפסת לאורך כל החזית.',
  'מהמבואה נכנסים לחדר השינה הראשי עם חדר רחצה צמוד, לממ״ד המרוהט כחדר ילדים ולחדר רחצה משפחתי.',
  'השטחים לפי השרטוט שלנו של תוכנית המכר של היזם, כ־62 מ״ר פנים ו־11 מ״ר מרפסת. הריהוט והגמרים המוצגים הם אפשרות אחת לחיות בבית.'] },
 E: { en: [
  'The entrance opens straight into one long, bright space: the dining table under a paper pendant, the living room by the wide glass, and the kitchen along the side wall. A wide slider leads out to the balcony, about 1.25 m deep, facing the garden trees of Ramat Aviv.',
  'A corridor leads to the family bathroom, the safe room furnished as a study, and the main bedroom with its own bathroom. Areas follow the developer’s sales plan, about 64 m² inside and 9.7 m² of balcony. The furniture and finishes shown are one way to live in the home.'],
  he: [
  'הכניסה נפתחת ישר לחלל אחד ארוך ומואר: שולחן האוכל מתחת לפנס נייר, הסלון ליד הזיגוג הרחב והמטבח לאורך הקיר הצדדי. דלת הזזה רחבה מובילה למרפסת בעומק של כ־1.25 מ׳ מול עצי הגינה של רמת אביב.',
  'מסדרון מוביל לחדר הרחצה המשפחתי, לממ״ד המרוהט כחדר עבודה ולחדר השינה הראשי עם חדר רחצה צמוד. השטחים לפי תוכנית המכר של היזם, כ־64 מ״ר פנים ו־9.7 מ״ר מרפסת. הריהוט והגמרים המוצגים הם אפשרות אחת לחיות בבית.'] },
};
const ABOUT_33_34 = { en: [
  'The architect’s proposal joins apartments 33 and 34 into one seven-room home. An open living room, dining and kitchen about 15 m long runs along two balconies.',
  'One wing holds the main suite with a walk-in wardrobe and its own bathroom, a laundry and a safe room as a dressing and work room. The other wing holds a children’s room, a third bedroom with its own shower room, a family bathroom and a second safe room as a children’s bedroom. A guest WC is by the entrance.',
  'This is an option shown on the architect’s sheet, not a standard type. Areas follow our tracing of that sheet, about 145 m² inside and two balconies of about 12.7 m² each. The furniture and finishes shown are one way to live in the home.'],
 he: [
  'הצעת האדריכל מאחדת את דירות 33 ו־34 לבית אחד בן שבעה חדרים. סלון, פינת אוכל ומטבח פתוחים באורך של כ־15 מ׳ לאורך שתי מרפסות.',
  'באגף אחד יחידת ההורים עם חדר ארונות וחדר רחצה צמוד, חדר כביסה וממ״ד כחדר ארונות ועבודה. באגף השני חדר ילדים, חדר שינה שלישי עם חדר מקלחת צמוד, חדר רחצה משפחתי וממ״ד שני כחדר ילדים. שירותי אורחים ליד הכניסה.',
  'זוהי אפשרות המוצגת בגיליון האדריכל, לא טיפוס רגיל. השטחים לפי השרטוט שלנו של הגיליון, כ־145 מ״ר פנים ושתי מרפסות של כ־12.7 מ״ר כל אחת. הריהוט והגמרים המוצגים הם אפשרות אחת לחיות בבית.'] };
export const aboutOf = (u: Unit) => (UNIT_MEDIA[u.id] ? ABOUT_33_34 : ABOUT[family(u.type)]);
// The films are not ready for the client yet: every home shows "coming soon" on its Film tab and opens on Images.
export const FILMS_READY = false;
export const mediaOf = (u: Unit): HomeMedia => { const m = UNIT_MEDIA[u.id] ?? MEDIA[family(u.type)] ?? { stills: [] }; return FILMS_READY ? m : { ...m, film: undefined }; };
export const hasVisuals = (u: Unit) => { const m = mediaOf(u); return m.stills.length > 0 || !!m.film; };

// The buildings in photographs: AI stills made on our 3D model of the architects' drawings (GPT Image from clay guides,
// building/stills on the box), the first one wide.
export const STILLS: Still[] = [
 { src: `${BASE}/stills/aerial.webp`, label: { en: 'The three buildings and their garden courts', he: 'שלושת הבניינים וחצרות הגינה' } },
 { src: `${BASE}/stills/reading_corner.webp`, label: { en: 'The corner of Reading Street', he: 'הפינה עם רחוב רדינג' } },
 { src: `${BASE}/stills/court.webp`, label: { en: 'The garden court between the buildings', he: 'חצר הגינה בין הבניינים' } },
 { src: `${BASE}/stills/street_ends.webp`, label: { en: 'Along HaBaron Hirsh Street', he: 'לאורך רחוב הברון הירש' } },
 { src: `${BASE}/stills/balconies.webp`, label: { en: 'Sun balconies, fins and wood panels', he: 'מרפסות שמש, רפפות ופנלי עץ' } },
];

// "The buildings": an article, as on the Rua da Lapa page. Figures, the wide aerial, then one block per still.
export const ARTICLE = {
 kicker: { en: 'The buildings', he: 'הבניינים' },
 title: { en: 'Three white buildings among the gardens of Ramat Aviv', he: 'שלושה בניינים לבנים בין הגינות של רמת אביב' },
 lead: { en: 'Built in place of the old blocks on HaBaron Hirsh Street, three identical buildings stand in a row, each with a garden court beside it. White plaster, deep balconies, shading fins and warm wood.', he: 'במקום הבלוקים הישנים ברחוב הברון הירש עומדים שלושה בניינים זהים בשורה, ולצד כל אחד חצר גינה. טיח לבן, מרפסות עמוקות, רפפות הצללה ועץ חם.' },
 figures: [
  { v: '3', k: { en: 'buildings', he: 'בניינים' } }, { v: '134', k: { en: 'homes', he: 'דירות' } },
  { v: '8', k: { en: 'floors, ground + 7', he: 'קומות, קרקע + 7' } }, { v: '2–4', k: { en: 'rooms', he: 'חדרים' } },
 ],
 blocks: [
  { img: 1, title: { en: 'On the corner of Reading Street', he: 'בפינת רחוב רדינג' },
   body: { en: 'Building 1 opens the row at the corner of Reading Street. Its long garden façade carries the sun balconies, screened by grey aluminium fins and warmed by wood panels beside the windows.', he: 'בניין 1 פותח את השורה בפינת רחוב רדינג. בחזית הגינה הארוכה שלו מרפסות השמש, מוצלות ברפפות אלומיניום אפורות ומחוממות בפנלי עץ לצד החלונות.' } },
  { img: 2, title: { en: 'Two garden courts', he: 'שתי חצרות גינה' },
   body: { en: 'Between the buildings lie two green courts, about 18 to 20 metres wide, with paths, lawns and young trees. Every home runs through its building, from a garden on one side to the street trees on the other.', he: 'בין הבניינים שתי חצרות ירוקות ברוחב של כ־18 עד 20 מטר, עם שבילים, מדשאות ועצים צעירים. כל דירה חוצה את הבניין, מגינה בצד אחד אל עצי הרחוב בצד השני.' } },
  { img: 4, title: { en: 'Sun balconies', he: 'מרפסות שמש' },
   body: { en: 'Each home has a deep balcony with a frameless glass railing. The fins give shade and privacy without closing the view, and the top floor keeps three penthouses with roof terraces and pergolas.', he: 'לכל דירה מרפסת עמוקה עם מעקה זכוכית ללא מסגרת. הרפפות נותנות צל ופרטיות בלי לסגור את הנוף, ובקומה העליונה שלושה פנטהאוזים עם מרפסות גג ופרגולות.' } },
  { img: 3, title: { en: 'On HaBaron Hirsh Street', he: 'ברחוב הברון הירש' },
   body: { en: 'The white street ends of the three buildings face HaBaron Hirsh, a quiet residential street of Ramat Aviv Alef, a short walk from Tel Aviv University and the Ramat Aviv Mall.', he: 'החזיתות הלבנות של שלושת הבניינים פונות לרחוב הברון הירש, רחוב מגורים שקט ברמת אביב א׳, במרחק הליכה קצר מאוניברסיטת תל אביב ומקניון רמת אביב.' } },
 ],
};

export const PROJECT = {
 brand: 'BARON', city: { en: 'Tel Aviv', he: 'תל אביב' },
 title: { en: 'Three buildings in Ramat Aviv Alef', he: 'שלושה בניינים ברמת אביב א׳' },
 lead: { en: 'Three identical white buildings stand side by side on HaBaron Hirsh Street, with a garden court between each pair. Every home runs through the building, from the garden on one side to the street trees on the other.', he: 'שלושה בניינים לבנים זהים עומדים זה לצד זה ברחוב הברון הירש, ובין כל שניים חצר גינה. כל דירה חוצה את הבניין, מהגינה בצד אחד אל עצי הרחוב בצד השני.' },
 facts: [
  { k: { en: 'Buildings', he: 'בניינים' }, v: { en: '3, identical', he: '3, זהים' } },
  { k: { en: 'Homes', he: 'דירות' }, v: { en: '134', he: '134' } },
  { k: { en: 'Floors', he: 'קומות' }, v: { en: 'Ground + 7', he: 'קרקע + 7' } },
  { k: { en: 'Homes per floor', he: 'דירות בקומה' }, v: { en: '6, and 3 penthouses on top', he: '6, ו־3 פנטהאוזים בקומה העליונה' } },
  { k: { en: 'Rooms', he: 'חדרים' }, v: { en: '2 to 4', he: '2 עד 4' } },
  { k: { en: 'Parking', he: 'חניה' }, v: { en: 'Two basement levels', he: 'שני מפלסי מרתף' } },
 ],
 people: [
  { k: { en: 'Developer', he: 'יזם' }, v: { en: 'Villar Ramat Aviv · Nachman Group', he: 'וילאר רמת אביב · קבוצת נחמן' } },
  { k: { en: 'Architects', he: 'אדריכלים' }, v: { en: 'Maoz Price Architects', he: 'מעוז פרייס אדריכלים' } },
 ],
 logos: [
  { src: `${BASE}/brand/villar.png`, alt: 'Villar', w: 112, h: 52 },
  { src: `${BASE}/brand/nachman.png`, alt: 'Nachman Group', w: 112, h: 36 },
 ],
 place: { en: 'HaBaron Hirsh St, corner of Reading St, Ramat Aviv Alef, Tel Aviv', he: 'רחוב הברון הירש פינת רדינג, רמת אביב א׳, תל אביב' },
 mapQuery: 'HaBaron Hirsh 3, Tel Aviv',
 // straight-line distances from the site, measured on OpenStreetMap (place/map.json), rounded
 near: [
  { en: 'Ramat Aviv Mall', he: 'קניון רמת אביב', d: '200', u: 'm', at: [780, 200] },
  { en: 'Tel Aviv University', he: 'אוניברסיטת תל אביב', d: '450', u: 'm', at: [1297, 436] },
  { en: 'Eretz Israel Museum', he: 'מוזיאון ארץ ישראל', d: '700', u: 'm', at: [939, 1064] },
  { en: 'Yarkon Park', he: 'פארק הירקון', d: '1.1', u: 'km', at: null },
 ] as { en: string; he: string; d: string; u: 'm' | 'km'; at: [number, number] | null }[],
 map: `${BASE}/place/map.json`,
 streets: [
  { en: 'Reading', he: 'רדינג', at: [560, 770], r: -11 }, { en: 'Brodetsky', he: 'ברודצקי', at: [1012, 285], r: 78 },
  { en: 'Einstein', he: 'איינשטיין', at: [1091, 40], r: -8 }, { en: 'Haim Levanon', he: 'חיים לבנון', at: [1000, 1010], r: 60 },
  { en: 'Namir Rd', he: 'דרך נמיר', at: [350, 494], r: 80 },
 ] as { en: string; he: string; at: [number, number]; r: number }[],
 disclaimer: { en: 'A preview, not an offer to sell. The buildings are shown as a simplified model; interiors are AI-assisted illustrations of a possible design. Numbers and types follow the developer’s sales charts, which are not final and are subject to the building permit. Confirm every detail with the developer.', he: 'תצוגה מקדימה ולא הצעה למכירה. הבניינים מוצגים כמודל פשוט; הפנים הם המחשות של עיצוב אפשרי בסיוע בינה מלאכותית. המספרים והטיפוסים לפי טבלאות המכר של היזם, שאינן סופיות וכפופות להיתר הבנייה. יש לאמת כל פרט מול היזם.' },
};
