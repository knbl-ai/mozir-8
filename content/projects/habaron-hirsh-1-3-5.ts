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
export const HERO = { image: `${BASE}/hero3/hero.webp`, data: `${BASE}/hero3/hero.json`, mask: (n: number) => `${BASE}/hero3/m${n}.png`, ids: `${BASE}/hero3/ids.png` };
export const RING = { data: `${BASE}/ring-hq/frames.json`, video: `${BASE}/ring-hq/ring.mp4`, dir: `${BASE}/ring-hq` };
export const EASE = [0.22, 1, 0.36, 1] as const;

export type BuildingNo = 1 | 3 | 5;
export const BUILDINGS: { n: BuildingNo; name: L; address: L; note: L }[] = [
 { n: 1, name: { en: 'Building 1', he: 'בניין 1' }, address: { en: 'HaBaron Hirsh 1', he: 'הברון הירש 1' }, note: { en: 'On the corner of Reading Street', he: 'בפינת רחוב רדינג' } },
 { n: 3, name: { en: 'Building 3', he: 'בניין 3' }, address: { en: 'HaBaron Hirsh 3', he: 'הברון הירש 3' }, note: { en: 'In the middle of the row', he: 'באמצע השורה' } },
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
// Captions (Hadar, RESID-45, 2026-12-01): for buyers, a short title + one sentence per image about the space and its use,
// checked against the image and the sales plan; no production words, no invented views, orientation or specs.
export type Still = { src: string; label: L; desc?: L };
type Cap = [title: string, titleHe: string, desc: string, descHe: string];
// Images re-edited with the light grey metal-bar balcony rail (Hadar, 2026-12-01: C1 rail, no glass rails anywhere): '-r3' copies.
const RAIL_R3 = new Set(['c1/view-01', 'c1/view-02', 'c1/balcony-r2', 'c1/view-05', 'f/view-01', 'f/view-02', 'f/view-03', 'f/view-05', 'f/view-07', 'f/view-11',
 'h/view-01', 'h/view-02', 'h/view-04', 'h/view-05', 'h/view-06', 'h/view-12', 'h/view-14', 'm33-34/view-01', 'm33-34/view-02', 'm33-34/view-03', 'm33-34/view-04']);
// Living/dining images with lighter, slimmer furniture and the dining chairs tucked in (Hadar, 2026-12-01, all apartments): '-r4' files.
const SLIM_R4: Record<string, string> = { 'b1/dining-r2': 'dining-r4', 'b1/living-r2': 'living-r4', 'b1/living-sofa-r2': 'living-sofa-r4', 'b1/view-05': 'view-05-r4', 'c1/view-01': 'view-01-r4', 'c1/view-02': 'view-02-r4', 'c1/view-03': 'view-03-r4', 'c1/view-05': 'view-05-r4', 'e/balcony-r2': 'balcony-r4', 'e/living-r2': 'living-r4', 'f/view-01': 'view-01-r4', 'f/view-02': 'view-02-r4', 'f/view-03': 'view-03-r4', 'f/view-04': 'view-04-r4', 'f/view-05': 'view-05-r4', 'f/view-06': 'view-06-r4', 'h/view-01': 'view-01-r4', 'h/view-02': 'view-02-r4', 'h/view-03': 'view-03-r4', 'm33-34/view-03': 'view-03-r4' };
const r3 = (dir: string, name: string) => { const k = `${dir.split('/media/')[1]}/${name}`; return SLIM_R4[k] ?? (RAIL_R3.has(k) ? `${name}-r3` : name); };
const still = (dir: string, name: string, [en, he, d, dh]: Cap): Still => ({ src: `${dir}/${r3(dir, name)}.webp`, label: { en, he }, desc: { en: d, he: dh } });
// The client set of interior views (review page "Interior views", 2026-11-30): view-01… in walkthrough order, arrival first.
const views = (dir: string, caps: Cap[]): Still[] => caps.map((c, i) => still(dir, `view-${String(i + 1).padStart(2, '0')}`, c));
const C1_DIR = `${BASE}/media/c1`, B1_DIR = `${BASE}/media/b1`, F_DIR = `${BASE}/media/f`, H_DIR = `${BASE}/media/h`, E_DIR = '/projects/habaron-hirsh-1/r2/media/28', E2_DIR = `${BASE}/media/e`;
// What each plan family has so far. Stills are real where an apartment was produced (C1, B1, F, H, E; 33+34 per unit);
// plans are the developer's sales plans (source/apartments); areas are measured on those plans (≈; Hadar: "go according
// to the plan, always").
export type HomeMedia = {
 stills: Still[]; source?: L; plan?: string; rooms?: number; area?: number; outdoorArea?: number; outdoor?: L;
 film?: { src: string; poster: string }; model?: string; modelPoster?: string;
};
const PLANS = `${BASE}/media/plans`;
const balcony: L = { en: 'Balcony', he: 'מרפסת' };
const shown = (apt: string, b: number, he = 'דירה'): L => ({ en: `The images show ${apt}, building ${b}`, he: `ההדמיות מציגות את ${he} ${apt.replace(/\D+/g, '')}, בניין ${b}` });
export const MEDIA: Record<string, HomeMedia> = {
 C1: { area: 87, outdoorArea: 10, outdoor: balcony, plan: `${PLANS}/C1.webp`,
  film: { src: `${C1_DIR}/film-480p.mp4`, poster: `${C1_DIR}/film-poster.webp` }, model: `${BASE}/media/models/c1-r5.glb`, modelPoster: `${BASE}/media/models/c1-r5-poster.webp`,
  source: shown('apartment 36', 1), stills: [
  still(C1_DIR, 'view-01', ['Living and dining', 'סלון ופינת אוכל', 'One open, bright space for family dinners and evenings on the sofa.', 'חלל פתוח ומואר אחד לארוחות משפחתיות ולערבים על הספה.']),
  still(C1_DIR, 'view-02', ['Dining area', 'פינת אוכל', 'A table for eight by the corner windows, with daylight on two sides.', 'שולחן לשמונה ליד חלונות הפינה, עם אור יום משני צדדים.']),
  still(C1_DIR, 'balcony-r2', ['Balcony', 'מרפסת', 'The living room opens wide to the balcony, a place for morning coffee and evenings outside.', 'הסלון נפתח לרווחה אל המרפסת, מקום לקפה של בוקר ולערבים בחוץ.']),
  still(C1_DIR, 'view-03', ['Living room and hallway', 'הסלון והמסדרון', 'A calm living room, with the bedrooms set apart down the hallway.', 'סלון רגוע, וחדרי השינה מופרדים בהמשך המסדרון.']),
  still(C1_DIR, 'view-04', ['Kitchen', 'מטבח', 'A light kitchen open to the living area, so whoever cooks stays part of the conversation.', 'מטבח בהיר הפתוח לאזור המגורים, כך שמי שמבשל נשאר חלק מהשיחה.']),
  still(C1_DIR, 'view-05', ['Living room', 'סלון', 'A cosy corner for reading or a film, in the light from the windows.', 'פינה נעימה לקריאה או לסרט, באור שמגיע מהחלונות.']),
  still(C1_DIR, 'view-06', ['Bedroom', 'חדר שינה', 'A bright bedroom with room to sleep, study or work from home.', 'חדר שינה מואר עם מקום לשינה, ללימודים או לעבודה מהבית.']),
  still(C1_DIR, 'view-10', ['Safe room as a bedroom', 'ממ״ד כחדר שינה', 'The safe room doubles as a quiet third bedroom.', 'הממ״ד משמש גם כחדר שינה שלישי ושקט.']),
  still(C1_DIR, 'view-11', ['Parents’ suite', 'סוויטת הורים', 'A private retreat for the parents, with its own bathroom.', 'פינה פרטית להורים, עם חדר רחצה משלה.'])] },
 B1: { area: 62, outdoorArea: 9.7, outdoor: balcony, plan: `${PLANS}/B1.webp`,
  film: { src: `${B1_DIR}/film-480p.mp4`, poster: `${B1_DIR}/film-poster.webp` }, model: `${BASE}/media/models/b1-r1.glb`, modelPoster: `${BASE}/media/models/b1-r1-poster.webp`,
  source: shown('apartment 20', 3), stills: [
  still(B1_DIR, 'living-r2', ['Living and dining', 'סלון ופינת אוכל', 'An open living and dining space that flows straight out to the balcony.', 'חלל מגורים ואוכל פתוח שממשיך ישר אל המרפסת.']),
  still(B1_DIR, 'dining-r2', ['Dining by the balcony', 'פינת אוכל ליד המרפסת', 'Meals by the open slider, one step from the balcony.', 'ארוחות ליד דלת ההזזה הפתוחה, צעד אחד מהמרפסת.']),
  still(B1_DIR, 'kitchen-r2', ['Kitchen', 'מטבח', 'A bright kitchen with its own door to the balcony, so breakfast can move outside.', 'מטבח מואר עם יציאה משלו למרפסת, כך שארוחת הבוקר יכולה לעבור החוצה.']),
  still(B1_DIR, 'balcony-r2', ['Balcony', 'מרפסת', 'A long balcony across the whole home, for meals and evenings outdoors.', 'מרפסת ארוכה לכל אורך הדירה, לארוחות ולערבים בחוץ.']),
  still(B1_DIR, 'view-05', ['Dining and living', 'פינת אוכל וסלון', 'Dinner and the sofa in one shared space, so the family stays together.', 'ארוחת הערב והספה בחלל משותף אחד, כך שהמשפחה נשארת יחד.']),
  still(B1_DIR, 'living-sofa-r2', ['Living room', 'סלון', 'A relaxed living room with the balcony always in view.', 'סלון נינוח שהמרפסת תמיד נראית ממנו.']),
  still(B1_DIR, 'view-08', ['Safe room as a children’s room', 'ממ״ד כחדר ילדים', 'A children’s room with a desk for homework by the window.', 'חדר ילדים עם שולחן לשיעורי בית ליד החלון.']),
  still(B1_DIR, 'view-09', ['Children’s room', 'חדר הילדים', 'Storage along one wall leaves the floor free for play.', 'אחסון לאורך קיר אחד משאיר את הרצפה פנויה למשחק.']),
  still(B1_DIR, 'view-11', ['Parents’ suite', 'סוויטת הורים', 'The parents’ own corner, with a private bathroom and plenty of light.', 'הפינה של ההורים, עם חדר רחצה פרטי והרבה אור.'])] },
 E: { area: 64, outdoorArea: 9.7, outdoor: balcony, plan: '/projects/habaron-hirsh-1/r2/plans/28.webp',
  film: { src: 'https://storage.googleapis.com/knbl-sma/apt3d/site/projects/habaron-hirsh-1/r2/media/28/film-480p.mp4', poster: `${E_DIR}/film-480p-poster.webp` },
  model: '/projects/habaron-hirsh-1/r2/models/28.glb', modelPoster: '/projects/habaron-hirsh-1/r2/models/28-poster.webp',
  source: shown('apartment 28', 1), stills: [
  // BARON's own copies of apartment 28's views: light-wood kitchen and the metal-bar balcony rail (Hadar, 2026-12-01).
  still(E2_DIR, 'living-r2', ['Dining and living', 'פינת אוכל וסלון', 'A bright open space where meals, the sofa and the balcony come together.', 'חלל פתוח ומואר שבו האוכל, הספה והמרפסת מתחברים.']),
  still(E2_DIR, 'kitchen-r2', ['Kitchen', 'מטבח', 'A light-wood kitchen a few steps from the table, easy for everyday cooking.', 'מטבח בעץ בהיר, צעדים ספורים מהשולחן, נוח לבישול היומיומי.']),
  still(E2_DIR, 'balcony-r2', ['Balcony', 'מרפסת', 'The living room continues outside, with a place for morning coffee.', 'הסלון ממשיך החוצה, עם מקום לקפה של בוקר.']),
  still(E_DIR, 'v-master', ['Main bedroom', 'חדר השינה הראשי', 'A calm bedroom with a large window and a reading chair.', 'חדר שינה שקט עם חלון גדול וכורסת קריאה.']),
  still(E_DIR, 'v-safe', ['Safe room as a study', 'ממ״ד כחדר עבודה', 'A quiet study that also hosts overnight guests.', 'חדר עבודה שקט שמארח גם אורחים ללילה.']),
  still(E_DIR, 'v-bath', ['Bathroom', 'חדר רחצה', 'A family bathroom with a bath for slow evenings, and the laundry close at hand.', 'חדר רחצה משפחתי עם אמבטיה לערבים רגועים, והכביסה בהישג יד.'])] },
 F: { area: 77.5, outdoorArea: 9.9, outdoor: balcony, plan: `${PLANS}/F.webp`,
  source: shown('apartment 27', 1), stills: views(F_DIR, [
   ['Living and dining', 'סלון ופינת אוכל', 'A wide, light-filled space for family life, from breakfast to evening.', 'חלל רחב ומואר לחיי המשפחה, מארוחת הבוקר ועד הערב.'],
   ['Dining area', 'פינת אוכל', 'A long table by the balcony doors, made for big family meals and guests.', 'שולחן ארוך ליד דלתות המרפסת, לארוחות משפחתיות גדולות ולאורחים.'],
   ['Living room', 'סלון', 'Movie nights on the sofa while dinner is on the go in the kitchen.', 'ערב סרט על הספה בזמן שארוחת הערב מתבשלת במטבח.'],
   ['Living room and kitchen', 'הסלון והמטבח', 'From the sofa you stay connected to the kitchen and the table.', 'מהספה נשארים מחוברים למטבח ולשולחן.'],
   ['Balcony', 'מרפסת', 'A balcony along the living and dining area, easy to take meals outside.', 'מרפסת לאורך הסלון ופינת האוכל, קל להוציא את הארוחה החוצה.'],
   ['Kitchen and dining', 'מטבח ופינת אוכל', 'The kitchen sits alongside the dining area, keeping cooking and meals close together.', 'המטבח צמוד לפינת האוכל, כך שהבישול והארוחות קרובים זה לזה.'],
   ['Kitchen', 'מטבח', 'Generous worktops for cooking together, with daylight from the window.', 'משטחי עבודה נדיבים לבישול משותף, עם אור יום מהחלון.'],
   ['Safe room as a study', 'ממ״ד כחדר עבודה', 'A home office that turns into a guest room when needed.', 'משרד ביתי שהופך לחדר אורחים כשצריך.'],
   ['Family bathroom', 'חדר רחצה משפחתי', 'A family bathroom with a bath and natural light.', 'חדר רחצה משפחתי עם אמבטיה ואור טבעי.'],
   ['Bedroom', 'חדר שינה', 'A calm bedroom with plenty of storage and a tall window.', 'חדר שינה שקט עם הרבה מקום אחסון וחלון גבוה.'],
   ['Parents’ suite', 'סוויטת הורים', 'A private suite for the parents, with the bathroom right beside the bed.', 'סוויטה פרטית להורים, עם חדר הרחצה ממש ליד המיטה.'],
   ['En-suite bathroom', 'חדר רחצה צמוד', 'A walk-in shower to start the day, just off the bedroom.', 'מקלחון לפתיחת היום, צמוד לחדר השינה.']]) },
 H: { area: 96, outdoorArea: 69, outdoor: { en: 'Two roof terraces', he: 'שתי מרפסות גג' }, plan: `${PLANS}/H.webp`,
  source: shown('penthouse 43', 1, 'פנטהאוז'), stills: views(H_DIR, [
   ['Living room', 'סלון', 'A light-filled living room with windows on two sides.', 'סלון מוצף אור עם חלונות בשני צדדים.'],
   ['Living room and terrace', 'הסלון והמרפסת', 'Open the sliding doors and the living room becomes one with the roof terrace.', 'פותחים את דלתות ההזזה, והסלון ומרפסת הגג הופכים לחלל אחד.'],
   ['Dining area', 'פינת אוכל', 'A long table for hosting, between the kitchen and the sofa.', 'שולחן ארוך לאירוח, בין המטבח לספה.'],
   ['The large roof terrace', 'מרפסת הגג הגדולה', 'Room for dinners outside and lazy afternoons in the seating area.', 'מקום לארוחות ערב בחוץ ולאחר צהריים רגוע בפינת הישיבה.'],
   ['Terrace under the pergola', 'המרפסת מתחת לפרגולה', 'Shaded meals under the pergola, right outside the living room.', 'ארוחות בצל הפרגולה, ממש מחוץ לסלון.'],
   ['Main bedroom', 'חדר השינה הראשי', 'Wake up and step straight out onto the terrace.', 'מתעוררים ויוצאים ישר אל המרפסת.'],
   ['Main bedroom storage', 'אחסון בחדר השינה הראשי', 'A full wall of wardrobes keeps the bedroom calm and uncluttered.', 'קיר ארונות שלם שומר על חדר שינה רגוע ומסודר.'],
   ['Study', 'חדר עבודה', 'A quiet room for work or reading that welcomes guests overnight.', 'חדר שקט לעבודה או לקריאה, שמארח גם אורחים ללילה.'],
   ['Study desk', 'פינת העבודה', 'A desk by the window for focused work in daylight.', 'שולחן ליד החלון לעבודה מרוכזת באור יום.'],
   ['Guest bedroom', 'חדר אורחים', 'Guests get their own door to the terrace.', 'לאורחים דלת משלהם אל המרפסת.'],
   ['Guest bedroom', 'חדר אורחים', 'A comfortable room for guests or a grown child.', 'חדר נוח לאורחים או לילד בוגר.'],
   ['The second roof terrace', 'מרפסת הגג השנייה', 'A second, quieter terrace for coffee on the other side of the home.', 'מרפסת שנייה ושקטה יותר לקפה בצד השני של הבית.'],
   ['Bathroom', 'חדר רחצה', 'A bath to unwind at the end of the day.', 'אמבטיה להירגע בסוף היום.'],
   ['Kitchen', 'מטבח', 'Breakfast at the island, with the terraces on both sides.', 'ארוחת בוקר ליד האי, והמרפסות משני הצדדים.']]) },
};
// Homes shown with their own images instead of their type's: the architect's proposed merge of apartments 33 + 34 in
// building 3, floor 5 (sheet 'מצב מוצע לאיחוד דירות'; box apt33-34). Not a standard type, so it is named as the merge.
// Balconies ≈ 2 × 7.8 × 1.37 m (the sheet gives no balcony area).
const MERGE_33_34: HomeMedia = { rooms: 7, area: 145, outdoorArea: 21.4, outdoor: { en: 'Two balconies', he: 'שתי מרפסות' }, plan: `${PLANS}/M33-34.webp`,
 source: { en: 'The images show the architect’s proposal to join apartments 33 and 34 into one 7-room home', he: 'ההדמיות מציגות את הצעת האדריכל לאיחוד דירות 33 ו־34 לדירת 7 חדרים' },
 stills: views(`${BASE}/media/m33-34`, [
  ['Kitchen', 'מטבח', 'A family kitchen with seats at the island and the balcony right outside.', 'מטבח משפחתי עם מקומות ישיבה ליד האי והמרפסת ממש בחוץ.'],
  ['Kitchen and hallway', 'המטבח והמסדרון', 'The bedrooms sit in their own wing, away from the busy kitchen.', 'חדרי השינה באגף משלהם, הרחק מהמטבח הפעיל.'],
  ['Living room', 'סלון', 'A relaxed living room at the end of one long, open space.', 'סלון נינוח בקצה חלל פתוח אחד וארוך.'],
  ['Balcony', 'מרפסת', 'Two balconies along the whole living space, for meals and evenings outside.', 'שתי מרפסות לאורך כל חלל המגורים, לארוחות ולערבים בחוץ.'],
  ['Parents’ suite', 'סוויטת הורים', 'A parents’ suite with its own dressing room and bathroom, apart from the children’s wing.', 'סוויטת הורים עם חדר ארונות וחדר רחצה משלה, בנפרד מאגף הילדים.'],
  ['Third bedroom', 'חדר שינה שלישי', 'A bedroom with its own shower room, good for a teenager or guests.', 'חדר שינה עם חדר מקלחת משלו, מתאים לנער או לאורחים.'],
  ['Children’s room', 'חדר ילדים', 'A bright children’s room with a desk for homework.', 'חדר ילדים מואר עם שולחן לשיעורי בית.'],
  ['Safe room as a children’s room', 'ממ״ד כחדר ילדים', 'The second safe room makes a cosy room for another child.', 'הממ״ד השני הופך לחדר נעים לילד נוסף.']]) };
export const UNIT_MEDIA: Record<string, HomeMedia> = { '3-33': MERGE_33_34, '3-34': MERGE_33_34 };
// "About the home" (the apartment page's story on scroll): only for the types that were produced, from their plans and
// images. The last paragraph is the note on areas and the illustrative furniture.
export const ABOUT: Record<string, { en: string[]; he: string[] }> = {
 C1: { en: [
  'The entrance opens onto one long living space: the dining table by the corner windows, the living room, and the kitchen beside them. A wide sliding door leads out to the balcony.',
  'A corridor leads to the private rooms: the parents’ suite with its own bathroom, a second bedroom, the safe room furnished as a third bedroom, and a family bathroom.',
  'Areas are approximate, measured on the developer’s sales plan: about 87 m² inside and a 10 m² balcony. The furniture and finishes shown are one possible design.'],
  he: [
  'הכניסה נפתחת לחלל מגורים אחד ארוך: שולחן האוכל ליד חלונות הפינה, הסלון והמטבח לצידם. דלת הזזה רחבה מובילה אל המרפסת.',
  'מסדרון מוביל לחדרים הפרטיים: סוויטת ההורים עם חדר רחצה צמוד, חדר שינה שני, הממ״ד המרוהט כחדר שינה שלישי וחדר רחצה משפחתי.',
  'השטחים משוערים, לפי מדידה על תוכנית המכר של היזם: כ־87 מ״ר פנים ומרפסת של 10 מ״ר. הריהוט והגמרים המוצגים הם עיצוב אפשרי אחד.'] },
 B1: { en: [
  'The entrance leads straight into the living room and dining area. The kitchen sits in its own corner, and the balcony runs along the whole front of the home.',
  'Off the hall are the parents’ suite with its own bathroom, the safe room furnished as a children’s room, and a family bathroom.',
  'Areas are approximate, measured on the developer’s sales plan: about 62 m² inside and a 9.7 m² balcony. The furniture and finishes shown are one possible design.'],
  he: [
  'הכניסה מובילה ישר לסלון ולפינת האוכל. המטבח בפינה משלו, והמרפסת לאורך כל חזית הדירה.',
  'מהמבואה נכנסים לסוויטת ההורים עם חדר רחצה צמוד, לממ״ד המרוהט כחדר ילדים ולחדר רחצה משפחתי.',
  'השטחים משוערים, לפי מדידה על תוכנית המכר של היזם: כ־62 מ״ר פנים ומרפסת של 9.7 מ״ר. הריהוט והגמרים המוצגים הם עיצוב אפשרי אחד.'] },
 E: { en: [
  'The entrance opens into one bright space: the dining table, the living room by the wide windows, and the kitchen along the side wall. A wide sliding door leads out to the balcony.',
  'A corridor leads to the family bathroom, the safe room furnished as a study, and the main bedroom with its own bathroom.',
  'Areas follow the developer’s sales plan: about 64 m² inside and a 9.7 m² balcony. The furniture and finishes shown are one possible design.'],
  he: [
  'הכניסה נפתחת לחלל מואר אחד: שולחן האוכל, הסלון ליד החלונות הרחבים והמטבח לאורך הקיר הצדדי. דלת הזזה רחבה מובילה אל המרפסת.',
  'מסדרון מוביל לחדר הרחצה המשפחתי, לממ״ד המרוהט כחדר עבודה ולחדר השינה הראשי עם חדר רחצה צמוד.',
  'השטחים לפי תוכנית המכר של היזם: כ־64 מ״ר פנים ומרפסת של 9.7 מ״ר. הריהוט והגמרים המוצגים הם עיצוב אפשרי אחד.'] },
};
const ABOUT_33_34 = { en: [
  'The architect proposes joining apartments 33 and 34 into one seven-room home. The living room, dining area and kitchen form one long open space along two balconies.',
  'One wing holds the parents’ suite with a dressing room and its own bathroom, a laundry room, and a safe room used as a work room. The other wing has a children’s room, a third bedroom with its own shower room, a family bathroom and a second safe room as a children’s room. A guest toilet is by the entrance.',
  'This is an option on the architect’s sheet, not a standard apartment type. Areas are approximate, measured on that sheet: about 145 m² inside and about 21 m² of balconies. The furniture and finishes shown are one possible design.'],
 he: [
  'האדריכל מציע לאחד את דירות 33 ו־34 לבית אחד בן שבעה חדרים. הסלון, פינת האוכל והמטבח יוצרים חלל פתוח אחד ארוך לאורך שתי מרפסות.',
  'באגף אחד סוויטת ההורים עם חדר ארונות וחדר רחצה צמוד, חדר כביסה וממ״ד המשמש כחדר עבודה. באגף השני חדר ילדים, חדר שינה שלישי עם חדר מקלחת צמוד, חדר רחצה משפחתי וממ״ד שני כחדר ילדים. שירותי אורחים ליד הכניסה.',
  'זוהי אפשרות המוצגת בגיליון האדריכל, לא טיפוס דירה רגיל. השטחים משוערים, לפי מדידה על הגיליון: כ־145 מ״ר פנים וכ־21 מ״ר מרפסות. הריהוט והגמרים המוצגים הם עיצוב אפשרי אחד.'] };
export const aboutOf = (u: Unit) => (UNIT_MEDIA[u.id] ? ABOUT_33_34 : ABOUT[family(u.type)]);
// The films are not ready for the client yet: every home shows "coming soon" on its Film tab and opens on Images.
export const FILMS_READY = false;
export const mediaOf = (u: Unit): HomeMedia => { const m = UNIT_MEDIA[u.id] ?? MEDIA[family(u.type)] ?? { stills: [] }; return FILMS_READY ? m : { ...m, film: undefined }; };
export const hasVisuals = (u: Unit) => { const m = mediaOf(u); return m.stills.length > 0 || !!m.film; };

// The buildings in photographs: AI stills made on our 3D model of the architects' drawings (GPT Image from clay guides,
// building/stills on the box), the first one wide. The article below gives each one its title and sentence.
export const STILLS: Still[] = [
 { src: `${BASE}/stills/aerial.webp`, label: { en: 'The three buildings on HaBaron Hirsh Street', he: 'שלושת הבניינים ברחוב הברון הירש' } },
 { src: `${BASE}/stills/reading_corner-r3.webp`, label: { en: 'Building 1, on the corner of Reading Street', he: 'בניין 1, בפינת רחוב רדינג' } },
 { src: `${BASE}/stills/court.webp`, label: { en: 'Landscaped areas between the buildings', he: 'השטחים המגוננים בין הבניינים' } },
 { src: `${BASE}/stills/street_ends.webp`, label: { en: 'Along HaBaron Hirsh Street', he: 'לאורך רחוב הברון הירש' } },
 { src: `${BASE}/stills/balconies-r3.webp`, label: { en: 'Balconies', he: 'מרפסות' } },
];

// "The buildings": an article, as on the Rua da Lapa page. Figures, then one block per still (title + one sentence).
export const ARTICLE = {
 title: { en: 'A high-standard residential complex in Ramat Aviv', he: 'מתחם מגורים מושלם בסטנדרט גבוה ברמת אביב' },
 lead: { en: 'The project has three eight-storey buildings with careful design and a high level of finish. Homes range from 2, 3 and 4 rooms to spacious penthouses, all with a rich, comfortable specification. There are only two apartments on each floor, for maximum privacy and a sense of exclusivity. Every apartment also comes with a private storage room and underground parking.', he: 'הפרויקט כולל שלושה בניינים בני שמונה קומות, עם עיצוב מוקפד ורמת גימור גבוהה. במתחם מגוון דירות: 2, 3, ו-4 חדרים לצד דירות פנטהאוז מפוארות, כולן עם מפרט עשיר ונוח. בכל קומה נמצאות שתי דירות בלבד, מה שמבטיח פרטיות מרבית ותחושת יוקרה. בנוסף, לכל דירה מוצמדים מחסן פרטי וחניה תת-קרקעית לנוחות מקסימלית.' },
 figures: [
  { v: '3', k: { en: 'buildings', he: 'בניינים' } }, { v: '134', k: { en: 'homes', he: 'דירות' } },
  { v: '8', k: { en: 'floors, ground + 7', he: 'קומות, קרקע + 7' } }, { v: '2–4', k: { en: 'rooms', he: 'חדרים' } },
 ],
 blocks: [
  { img: 1, title: { en: 'Prime location', he: 'פריים לוקיישן' },
   body: { en: 'The complex stands on the corner of HaBaron Hirsh and Reading streets, in the beating heart of Ramat Aviv.', he: 'הקומפלקס ממוקם בפינת הרחובות הברון הירש ורדינג, בלב הפועם של רמת אביב.' } },
  { img: 2, title: { en: 'Nature in the heart of the city', he: 'טבע בלב העיר' },
   body: { en: 'The ease of the city, combined with the calm of nature.', he: 'שילוב מושלם בין הנוחות של העיר ובין הפסטורליות של הטבע.' } },
  { img: 4, title: { en: 'A rich specification and careful design', he: 'מפרט עשיר ועיצוב מוקפד' },
   body: { en: 'Only two apartments per floor, each with a private storage room and underground parking, for privacy, good looks and everyday comfort.', he: 'שתי דירות בלבד בקומה לצד מחסן פרטי וחניה תת-קרקעית, מעניקים פרטיות, אסתטיקה ונוחות מקסימלית.' } },
  { img: 3, title: { en: 'Luxury you feel in every detail', he: 'יוקרה שמרגישים בכל פרט' },
   body: { en: 'A new standard of living, with careful design, an exceptional level of finish and a rich specification made for everyday life at home.', he: 'סטנדרט חדש של איכות חיים עם עיצוב מוקפד, רמת גימור יוצאת דופן ומפרט עשיר המותאם לחוויית מגורים מושלמת.' } },
 ],
};

export const PROJECT = {
 brand: 'BARON', city: { en: 'Tel Aviv', he: 'תל אביב' },
 title: { en: 'A floral island in the heart of Tel Aviv', he: 'מושב קטן בעיר הגדולה' },
 // the hero's supporting line under the title, with the invitation to choose a building
 lead: { en: 'Welcome to BARON, a distinctive residential complex in the heart of Ramat Aviv, on HaBaron Hirsh Street. It brings a rare mix of pastoral calm and easy city living, with the feel of a village in the middle of the city.', he: 'ברוכים הבאים ל"הברון" – מתחם מגורים ייחודי בלב רמת אביב, ברחוב הברון הירש. הפרויקט מציע שילוב נדיר בין שקט פסטורלי לאורבניות נוחה, עם תחושה של מושב בלב העיר.' },
 facts: [
  { k: { en: 'Buildings', he: 'בניינים' }, v: { en: '3', he: '3' } },
  { k: { en: 'Homes', he: 'דירות' }, v: { en: '134', he: '134' } },
  { k: { en: 'Floors', he: 'קומות' }, v: { en: 'Ground + 7', he: 'קרקע + 7' } },
  { k: { en: 'Homes per floor', he: 'דירות בקומה' }, v: { en: '6, and 3 penthouses on top', he: '6, ו־3 פנטהאוזים בקומה העליונה' } },
  { k: { en: 'Rooms', he: 'חדרים' }, v: { en: '2 to 4', he: '2 עד 4' } },
 ],
 people: [
  { k: { en: 'Developer', he: 'יזם' }, v: { en: 'Villar Ramat Aviv · Nachman Group', he: 'וילאר רמת אביב · קבוצת נחמן' } },
  { k: { en: 'Architects', he: 'אדריכלים' }, v: { en: 'Maoz Price Architects', he: 'מעוז פרייס אדריכלים' } },
 ],
 logos: [
  { src: `${BASE}/brand/villar.png`, alt: 'Villar', w: 112, h: 52 },
  { src: `${BASE}/brand/nachman.png`, alt: 'Nachman Group', w: 112, h: 36 },
 ],
 place: { en: 'The quiet of a village, with the pace of Ramat Aviv', he: 'שקט כמו במושב - עם הקצב של רמת אביב' },
 placeLead: { en: 'Enjoy a green, pastoral setting without giving up anything the city has to offer.', he: 'ליהנות מאווירה ירוקה ופסטורלית מבלי לוותר על שום דבר שיש לעיר להציע.' },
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
 disclaimer: { en: 'For illustration only, not an offer to sell. The images show one possible design; the final buildings and apartments may differ. Apartment numbers, types and areas follow the developer’s sales charts and plans, which are not final and are subject to the building permit. Please confirm every detail with the developer.', he: 'להמחשה בלבד ואינו מהווה הצעה למכירה. ההדמיות מציגות עיצוב אפשרי אחד, והבניינים והדירות בפועל עשויים להיות שונים. מספרי הדירות, הטיפוסים והשטחים לפי טבלאות ותוכניות המכר של היזם, שאינן סופיות וכפופות להיתר הבנייה. יש לאמת כל פרט מול היזם.' },
};
