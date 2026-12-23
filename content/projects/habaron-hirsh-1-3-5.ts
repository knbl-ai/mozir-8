// BARON Tel Aviv — HaBaron Hirsh 1, 3 and 5, Ramat Aviv Alef (Villar Ramat Aviv · Nachman Group · Maoz Price Architects).
// RESID-45. An unlisted page that is filled in step by step: the buildings are a white architect's-model placeholder
// rendered from the developer's Revit model (data/projects/HaBaron-Hirsh-1-3-5-Tel-Aviv/building on the box), the homes
// show real images only where an apartment has been produced (C1, B1, E) and a placeholder everywhere else.
// Unit numbers, types and room counts: the developer's floor charts (source/floor-charts/building-{1,3,5}.jpg, 2026-11-24).


import type { FilmRes } from '@/content/apartment-page';
export type L = { en: string; he: string };
export const BASE = '/projects/habaron-hirsh-1-3-5';
// The hero is the photoreal aerial (stills/aerial); each building's exact outline in it is a SAM 3 mask (fal, box-prompted,
// nearer buildings win where they overlap): m{n}.png for the highlight, ids.png (B1 red, B3 green, B5 blue, half size) for
// pointing at one.
export const HERO = { image: `${BASE}/hero5/hero.webp`, data: `${BASE}/hero5/hero.json`, mask: (n: number) => `${BASE}/hero5/m${n}.png`, ids: `${BASE}/hero5/ids.png` };
// The hero: the three buildings composited into the real drone photos of the site (Skylens, 2026-12-13), 4 views a quarter
// turn apart; hero-drone-3 (RESID-81) = the full turn, 66 frames of the new v178 model in the crane-free photos (hero.json: per view a box and a roof anchor per building, 2560×1440 space; a mask per building and an ID map).
// hero-drone-5 (RESID-81, 2026-12-17): the 66 frames re-rendered without the two trees on the garage driveway and with the east hedge/lawn pulled back from the public car park; own photos + outlines.
// hero-drone-4 (RESID-81): the same 66 photos as hero-drone-3 (kept in the bucket), with each building's exact outline per frame in hero.json
// (ID render of the 3D model). The outlines draw the highlight and are the hit areas: no mask or ID pictures.
// start: the frame the hero opens on (62 = drone photo 0418: building 1 in front, the row running back to 5; admin's pick 12-16)
export const HERO_TURN = { start: 62, data: `${BASE}/hero-drone-5/hero.json`, image: (d: string) => `${BASE}/hero-drone-5/${d}/hero.webp` };
// Ring v126c (RESID-45, 2026-12-12): Sandra's v120 model cut to one building on its own grey plot (cloud render, CAM_orbit_360).
// v127 (12-12): day only, sharper — lens zoom 33.6 mm rendered 2400×1350 → 1600×900, same framing as ring-v126c-z12 so the outlines carry over (-47,0 / -16.3,0); ring-v126c-z12, ring-v126c and ring-hq stay in the bucket.
export const RING = { data: `${BASE}/ring-v127/frames.json`, video: `${BASE}/ring-v127/ring.mp4`, dir: `${BASE}/ring-v127` };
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
// Living/dining images of apartment 28 (type E) with lighter, slimmer furniture (Hadar, 2026-12-01): '-r4' files.
const SLIM_R4: Record<string, string> = { 'e/balcony-r2': 'balcony-r4', 'e/living-r2': 'living-r4' };
const r3 = (dir: string, name: string) => SLIM_R4[`${dir.split('/media/')[1]}/${name}`] ?? name;
const still = (dir: string, name: string, [en, he, d, dh]: Cap): Still => ({ src: `${dir}/${r3(dir, name)}.webp`, label: { en, he }, desc: { en: d, he: dh } });
// Sandra's client sets of interior views (RESID-45, 2026-12-06; the photographer's shot map, metal-bar balcony rails):
// view-01… in walkthrough order, each type in its own 's6' folder so the 1-day cache never serves an older image.
const views = (dir: string, caps: Cap[]): Still[] => caps.map((c, i) => still(dir, `view-${String(i + 1).padStart(2, '0')}`, c));
const E_DOLLHOUSE = `${BASE}/media/e/dollhouse-85886756`;
const C1_DIR = `${BASE}/media/c1/s6`, B1_DIR = `${BASE}/media/b1/s6`, H_DIR = `${BASE}/media/h/s6`, E_W2 = `${BASE}/media/e/w2`, E_W3 = `${BASE}/media/e/w3`, E_W4 = `${BASE}/media/e/w4`, E_W5 = `${BASE}/media/e/w5`, E_W6 = `${BASE}/media/e/w6`, E_W7 = `${BASE}/media/e/w7`, E_W8 = `${BASE}/media/e/w8`, F_W1 = `${BASE}/media/f/w1`, F_W2 = `${BASE}/media/f/w3`, A_W3 = `${BASE}/media/a/w3`;  // w3 = RESID-78 corrected stills, w4 = RESID-93 (website versions: 03-living without the slider bar), w5 = RESID-93 r3 (kitchen, even-wall hallway, film 2026-12-16), w6 = the same film with the corner map, w7 = RESID-98 (thin balcony cladding; the bedroom stays on w2, the original window), w8 = RESID-98 film (new balcony, en-suite seen from the bedroom, corner map); F: f/w3 = RESID-95 new design 2026-12-22 (f/w2 = the earlier design)
// What each plan family has so far. Stills are real where an apartment was produced (C1, B1, F, H, E; 33+34 per unit);
// plans are the developer's sales plans (source/apartments); areas are measured on those plans (≈; Hadar: "go according
// to the plan, always").
export type HomeMedia = {
 stills: Still[]; source?: L; plan?: string; rooms?: number; area?: number; outdoorArea?: number; outdoor?: L;
 film?: { src: string; poster: string; res?: FilmRes }; model?: string; modelPoster?: string; modelOrbit?: string; modelOutdoorOrbit?: string;   // res set = a finished film (no WIP note)
};
const PLANS = `${BASE}/media/plans`;
const balcony: L = { en: 'Balcony', he: 'מרפסת' };
const shown = (apt: string, b: number, he = 'דירה'): L => ({ en: `The images show ${apt}, building ${b}`, he: `ההדמיות מציגות את ${he} ${apt.replace(/\D+/g, '')}, בניין ${b}` });
// Type A stills (box apt11): file name + caption, the same for the mirrored home (images flipped, folder a-mirror/w3). w3 = the tall windows divided by a transom, as in the aluminium drawings (2026-12-23).
const A_CAPS: [string, Cap][] = [
  ['01-living', ['Living and dining', 'סלון ופינת אוכל', 'The living room opens to the balcony through wide sliding doors, with the dining table beside it.', 'הסלון נפתח אל המרפסת דרך דלתות הזזה רחבות, ושולחן האוכל לצידו.']],
  ['02-living-back', ['Living room', 'סלון', 'A low sofa facing the TV, with the dining area and the kitchen just behind.', 'ספה נמוכה מול הטלוויזיה, ופינת האוכל והמטבח ממש מאחור.']],
  ['03-balcony', ['Balcony', 'מרפסת', 'A balcony among the treetops, with two woven armchairs for morning coffee.', 'מרפסת בין צמרות העצים, עם שתי כורסאות קלועות לקפה של בוקר.']],
  ['04-main-bedroom', ['Main bedroom', 'חדר השינה הראשי', 'A calm bedroom with a tall wardrobe and its own bathroom.', 'חדר שינה רגוע עם ארון גבוה וחדר רחצה צמוד.']],
  ['05-dining', ['Dining area', 'פינת אוכל', 'A dining table by the tall window, between the living room and the kitchen.', 'שולחן אוכל ליד החלון הגבוה, בין הסלון למטבח.']],
  ['06-kitchen', ['Kitchen', 'מטבח', 'A light corner kitchen with a built-in oven and a stainless-steel fridge.', 'מטבח פינתי בהיר עם תנור בילט-אין ומקרר נירוסטה.']],
  ['07-bedroom', ['Bedroom', 'חדר שינה', 'A bright bedroom with a desk along the window.', 'חדר שינה מואר עם שולחן כתיבה לאורך החלון.']],
  ['08-safe-room', ['Safe room as a bedroom', 'ממ״ד כחדר שינה', 'The safe room makes a quiet guest room or study.', 'הממ״ד משמש כחדר אורחים שקט או כחדר עבודה.']],
  ['09-hallway', ['Hallway', 'מסדרון', 'A quiet hallway with a large painting leads to the private rooms.', 'מסדרון שקט עם ציור גדול מוביל אל החדרים הפרטיים.']],
  ['10-bathroom', ['Family bathroom', 'חדר רחצה משפחתי', 'A family bathroom with a bath behind a glass screen.', 'חדר רחצה משפחתי עם אמבטיה ומחיצת זכוכית.']],
  ['11-main-bathroom', ['Main bathroom', 'חדר הרחצה של ההורים', 'The parents’ own bathroom with a glass shower.', 'חדר הרחצה של ההורים עם מקלחון זכוכית.']]];
export const MEDIA: Record<string, HomeMedia> = {
 C1: { area: 87, outdoorArea: 10, outdoor: balcony, plan: `${PLANS}/C1.webp`,
  film: { src: `${BASE}/media/c1/film-480p.mp4`, poster: `${BASE}/media/c1/film-poster.webp` }, model: `${BASE}/media/models/c1-r5.glb`, modelPoster: `${BASE}/media/models/c1-r5-poster.webp`,
  source: shown('apartment 36', 1), stills: views(C1_DIR, [
   ['Dining area', 'פינת אוכל', 'A long table by the tall windows, with the balcony just outside.', 'שולחן ארוך ליד החלונות הגבוהים, והמרפסת ממש בחוץ.'],
   ['Living room and hallway', 'הסלון והמסדרון', 'A calm living room, with the bedrooms set apart down the hallway.', 'סלון רגוע, וחדרי השינה מופרדים בהמשך המסדרון.'],
   ['Kitchen', 'מטבח', 'A light kitchen open to the living area, so whoever cooks stays part of the conversation.', 'מטבח בהיר הפתוח לאזור המגורים, כך שמי שמבשל נשאר חלק מהשיחה.'],
   ['Bedroom', 'חדר שינה', 'A bright bedroom with room to sleep, study or work from home.', 'חדר שינה מואר עם מקום לשינה, ללימודים או לעבודה מהבית.'],
   ['Family bathroom', 'חדר רחצה משפחתי', 'A family bathroom with a bath under the window.', 'חדר רחצה משפחתי עם אמבטיה מתחת לחלון.'],
   ['Safe room as a bedroom', 'ממ״ד כחדר שינה', 'The safe room doubles as a quiet third bedroom.', 'הממ״ד משמש גם כחדר שינה שלישי ושקט.'],
   ['Safe room as a bedroom', 'ממ״ד כחדר שינה', 'Room for a bed and a desk by the window, for a child or for guests.', 'מקום למיטה ולשולחן כתיבה ליד החלון, לילד או לאורחים.'],
   ['Parents’ suite', 'סוויטת הורים', 'A private retreat for the parents, with its own bathroom.', 'פינה פרטית להורים, עם חדר רחצה משלה.']]) },
 B1: { area: 62, outdoorArea: 9.7, outdoor: balcony, plan: `${PLANS}/B1.webp`,
  film: { src: `${BASE}/media/b1/film-480p.mp4`, poster: `${BASE}/media/b1/film-poster.webp` }, model: `${BASE}/media/models/b1-r1.glb`, modelPoster: `${BASE}/media/models/b1-r1-poster.webp`,
  source: shown('apartment 20', 3), stills: views(B1_DIR, [
   ['Living and dining', 'סלון ופינת אוכל', 'An open living and dining space that flows straight out to the balcony.', 'חלל מגורים ואוכל פתוח שממשיך ישר אל המרפסת.'],
   ['Dining by the balcony', 'פינת אוכל ליד המרפסת', 'Meals by the open slider, one step from the balcony.', 'ארוחות ליד דלת ההזזה הפתוחה, צעד אחד מהמרפסת.'],
   ['Kitchen', 'מטבח', 'A bright kitchen with its own door to the balcony, so breakfast can move outside.', 'מטבח מואר עם יציאה משלו למרפסת, כך שארוחת הבוקר יכולה לעבור החוצה.'],
   ['Balcony', 'מרפסת', 'A long balcony across the whole home, with room for armchairs and evenings outdoors.', 'מרפסת ארוכה לכל אורך הדירה, עם מקום לכורסאות ולערבים בחוץ.'],
   ['Dining and living', 'פינת אוכל וסלון', 'Dinner and the sofa in one shared space, so the family stays together.', 'ארוחת הערב והספה בחלל משותף אחד, כך שהמשפחה נשארת יחד.'],
   ['Safe room as a children’s room', 'ממ״ד כחדר ילדים', 'A children’s room with a desk for homework by the window.', 'חדר ילדים עם שולחן לשיעורי בית ליד החלון.'],
   ['Children’s room', 'חדר הילדים', 'Storage along one wall leaves the floor free for play.', 'אחסון לאורך קיר אחד משאיר את הרצפה פנויה למשחק.'],
   ['Family bathroom', 'חדר רחצה משפחתי', 'A family bathroom with a bath, easy for children’s bath time.', 'חדר רחצה משפחתי עם אמבטיה, נוח לשעת הרחצה של הילדים.'],
   ['Parents’ suite', 'סוויטת הורים', 'The parents’ own corner, with a private bathroom and plenty of light.', 'הפינה של ההורים, עם חדר רחצה פרטי והרבה אור.']]) },
 // Type E = apartment 28 (produced as building 3's; shown as building 1's since 3-28 is not E, RESID-45 12-20) (box e/, RESID-70 design rounds 2026-12-13): the dressed 3D model with design furniture,
 // the client style "Oak & Travertine Calm" (oak doors, travertine TV wall, steel safe-room door, blinds in the glazing),
 // GPT Image 2.6 stills + Nano Banana 3 edits, and the Happy Wan 1080p film (RIFE 48 fps per clip), in walkthrough order.
 // Folder w2 so the cache never serves the w1 walk-test set.
 // Areas and plan per the developer (RESID-70: 79.5 m² + 10.4 m² balcony); plan = the architect's furnished E-3 sheet, cropped, shown in its own (landscape) proportions.
 E: { area: 79.5, outdoorArea: 10.4, outdoor: balcony, plan: `${E_W2}/plan-e3-h.webp`,
  film: { src: `${E_W8}/film-1080p.mp4`, poster: `${E_W8}/film-poster.webp`, res: '1080p' },
  // RESID-93 (2026-12-17): the baked dollhouse after the client's notes (bathrooms cut, wooden balcony wall and slats, real sofas);
  // the earlier one stays in ${E_DOLLHOUSE}/28.glb
  model: `${BASE}/media/models/e-r93.glb`, modelPoster: `${BASE}/media/models/e-r93-poster.webp`,
  modelOrbit: '122deg 52deg 100%', modelOutdoorOrbit: '97deg 58deg 72%',
  source: shown('apartment 28', 1), stills: [   // building 1, same plan: 3-28 is not type E (client, RESID-45 2026-12-20)
  still(E_W4, '01-entry', ['Living and dining', 'סלון ופינת אוכל', 'Step in and the whole home opens up: the table, the sofa and the light from the balcony.', 'נכנסים והבית כולו נפתח: השולחן, הספה והאור מהמרפסת.']),
  still(E_W7, '02-balcony', ['Balcony', 'מרפסת', 'A covered balcony along the whole front, for morning coffee in the shade.', 'מרפסת מקורה לאורך כל החזית, לקפה של בוקר בצל.']),
  still(E_W5, '03-living', ['Living room', 'סלון', 'Back from the balcony, the living room waits with a low sofa and soft light.', 'חוזרים מהמרפסת, והסלון מחכה עם ספה נמוכה ואור רך.']),
  still(E_W5, '03b-kitchen', ['Kitchen', 'מטבח', 'A calm L-shaped kitchen in warm taupe, with a built-in oven and a stainless-steel fridge.', 'מטבח פינתי רגוע בגוון טאופ חם, עם תנור בילט-אין ומקרר נירוסטה.']),
  still(E_W5, '04-hallway', ['Hallway', 'מסדרון', 'A quiet hallway with a large painting leads to the private rooms.', 'מסדרון שקט עם ציור גדול על הקיר מוביל אל החדרים הפרטיים.']),
  still(E_W3, '05-safe-room', ['Safe room as a study', 'ממ״ד כחדר עבודה', 'A cheerful study by the window that also hosts overnight guests.', 'חדר עבודה שמח ליד החלון, שמארח גם אורחים ללילה.']),
  still(E_W4, '06-bathroom', ['Family bathroom', 'חדר רחצה משפחתי', 'A warm stone bathroom with a bath for slow evenings.', 'חדר רחצה חמים באבן, עם אמבטיה לערבים רגועים.']),
  still(E_W2, '07-bedroom', ['Main bedroom', 'חדר השינה הראשי', 'A calm bedroom with its own bathroom, at the quiet end of the home.', 'חדר שינה שקט עם חדר רחצה צמוד, בקצה השקט של הבית.'])] },
 // Type F = building 3, apartment 33 (box apt33, Sandra + admin rounds 2026-12-14..16): the dressed 3D model with design
 // furniture, GPT Image 2.6 stills + Nano Banana 3 edits (street view from the front building, continuous balcony slats),
 // and the Happy Wan 1080p film (RIFE 48 fps per clip, corner map), in walkthrough order. Folder w1 = this production.
 F: { area: 77.5, outdoorArea: 9.9, outdoor: balcony, plan: `${PLANS}/F.webp`,
  film: { src: `${F_W1}/film-1080p.mp4`, poster: `${F_W1}/film-poster.webp`, res: '1080p' },
  model: `${F_W1}/33-b.glb`, modelPoster: `${F_W1}/33-b-poster.webp`, modelOrbit: '128deg 52deg 100%', modelOutdoorOrbit: '103deg 58deg 72%',
  source: shown('apartment 33', 3), stills: [
  still(F_W2, '01-entry', ['Living and dining', 'סלון ופינת אוכל', 'Step in and the living room opens toward the balcony, with the dining table close by.', 'נכנסים והסלון נפתח אל המרפסת, ושולחן האוכל ממש קרוב.']),
  still(F_W2, '02-balcony', ['Balcony', 'מרפסת', 'A balcony along the whole front, for morning coffee among the treetops.', 'מרפסת לאורך כל החזית, לקפה של בוקר בין צמרות העצים.']),
  still(F_W2, '04-kitchen', ['Kitchen', 'מטבח', 'A calm cream kitchen beside the dining area, so cooking stays part of family life.', 'מטבח רגוע בגוון שמנת ליד פינת האוכל, כך שהבישול נשאר חלק מחיי המשפחה.']),
  still(F_W2, '05-living-b', ['Kitchen, dining and living', 'מטבח, פינת אוכל וסלון', 'One open space from the kitchen to the sofa and the balcony.', 'חלל פתוח אחד מהמטבח ועד הספה והמרפסת.']),
  still(F_W2, '06-corridor', ['Corridor', 'מסדרון', 'A quiet corridor with white doors leads to the bedrooms and the family bathroom.', 'מסדרון שקט עם דלתות לבנות מוביל לחדרי השינה ולחדר הרחצה המשפחתי.']),
  still(F_W2, '07-safe-room', ['Safe room as a study', 'ממ״ד כחדר עבודה', 'A study by the window that also sleeps a guest.', 'חדר עבודה ליד החלון, שמארח גם אורח ללילה.']),
  still(F_W2, '08-bathroom-b', ['Family bathroom', 'חדר רחצה משפחתי', 'A calm bathroom with a bath and soft light tiles.', 'חדר רחצה רגוע עם אמבטיה ואריחים בהירים ורכים.']),
  still(F_W2, '09-main-bedroom', ['Main bedroom', 'חדר השינה הראשי', 'A soft, quiet bedroom with its own bathroom.', 'חדר שינה רך ושקט עם חדר רחצה צמוד.']),
  still(F_W2, '10-bedroom', ['Bedroom', 'חדר שינה', 'A bright bedroom with a desk by the window.', 'חדר שינה מואר עם שולחן כתיבה ליד החלון.'])] },
 // Type A = building 3, apartment 30 (floor 4, unsold per the developer's list of 2026-12-01; Sandra 2026-12-23). The images were
 // produced on the same type A plan (box apt11, the project's one approved design): GPT Image 2.6 stills + Nano Banana 3 edits.
 // Areas: the developer's table for type A. The plan is per apartment (UNIT_MEDIA): windows differ by floor.
 A: { area: 94.8, outdoorArea: 10.4, outdoor: balcony,
  source: shown('apartment 30', 3), stills: A_CAPS.map(([n, c]) => still(A_W3, n, c)) },
 H: { area: 96, outdoorArea: 69, outdoor: { en: 'Two roof terraces', he: 'שתי מרפסות גג' }, plan: `${PLANS}/H.webp`,
  source: shown('penthouse 43', 1, 'פנטהאוז'), stills: views(H_DIR, [
   ['Kitchen', 'מטבח', 'Breakfast at the island, with the terraces on both sides.', 'ארוחת בוקר ליד האי, והמרפסות משני הצדדים.'],
   ['Living room and terrace', 'הסלון והמרפסת', 'Open the sliding doors and the living room becomes one with the roof terrace.', 'פותחים את דלתות ההזזה, והסלון ומרפסת הגג הופכים לחלל אחד.'],
   ['Living room', 'סלון', 'A light-filled living room with windows on two sides.', 'סלון מוצף אור עם חלונות בשני צדדים.'],
   ['Living room', 'סלון', 'Two sofas facing the big windows, with the roof terrace just outside.', 'שתי ספות מול החלונות הגדולים, ומרפסת הגג ממש בחוץ.'],
   ['Dining area', 'פינת אוכל', 'A long table for hosting, between the kitchen and the sofa.', 'שולחן ארוך לאירוח, בין המטבח לספה.'],
   ['The large roof terrace', 'מרפסת הגג הגדולה', 'Room for dinners outside and lazy afternoons in the seating area.', 'מקום לארוחות ערב בחוץ ולאחר צהריים רגוע בפינת הישיבה.'],
   ['Terrace under the pergola', 'המרפסת מתחת לפרגולה', 'Shaded meals under the pergola, right outside the living room.', 'ארוחות בצל הפרגולה, ממש מחוץ לסלון.'],
   ['Main bedroom', 'חדר השינה הראשי', 'Wake up and step straight out onto the terrace.', 'מתעוררים ויוצאים ישר אל המרפסת.'],
   ['Main bedroom', 'חדר השינה הראשי', 'A full wall of wardrobes keeps the bedroom calm and uncluttered.', 'קיר ארונות שלם שומר על חדר שינה רגוע ומסודר.'],
   ['Reading room', 'חדר קריאה', 'A quiet room for work or reading that welcomes guests overnight.', 'חדר שקט לעבודה או לקריאה, שמארח גם אורחים ללילה.'],
   ['Study desk', 'פינת העבודה', 'A desk by the window for focused work in daylight.', 'שולחן ליד החלון לעבודה מרוכזת באור יום.'],
   ['Guest bedroom', 'חדר אורחים', 'Guests get their own door to the terrace.', 'לאורחים דלת משלהם אל המרפסת.'],
   ['Guest bedroom', 'חדר אורחים', 'A comfortable room for guests or a grown child.', 'חדר נוח לאורחים או לילד בוגר.'],
   ['The second roof terrace', 'מרפסת הגג השנייה', 'A second, quieter terrace for coffee on the other side of the home.', 'מרפסת שנייה ושקטה יותר לקפה בצד השני של הבית.'],
   ['Bathroom', 'חדר רחצה', 'A bath to unwind at the end of the day.', 'אמבטיה להירגע בסוף היום.']]) },
};
// Homes shown with their own images instead of their type's: the architect's proposed merge of apartments 33 + 34 in
// building 3, floor 5 (sheet 'מצב מוצע לאיחוד דירות'; box apt33-34). Not a standard type, so it is named as the merge.
// Balconies ≈ 2 × 7.8 × 1.37 m (the sheet gives no balcony area).
const MERGE_33_34: HomeMedia = { rooms: 7, area: 145, outdoorArea: 21.4, outdoor: { en: 'Two balconies', he: 'שתי מרפסות' }, plan: `${PLANS}/M33-34.webp`,
 source: { en: 'The images show the architect’s proposal to join apartments 33 and 34 into one 7-room home', he: 'ההדמיות מציגות את הצעת האדריכל לאיחוד דירות 33 ו־34 לדירת 7 חדרים' },
 stills: views(`${BASE}/media/m33-34/s6`, [
  ['Kitchen', 'מטבח', 'A family kitchen with seats at the island and the balcony right outside.', 'מטבח משפחתי עם מקומות ישיבה ליד האי והמרפסת ממש בחוץ.'],
  ['Living room', 'סלון', 'A relaxed living room at the end of one long, open space.', 'סלון נינוח בקצה חלל פתוח אחד וארוך.'],
  ['Dining area', 'פינת אוכל', 'A table for eight between the two balcony doors, for big family meals.', 'שולחן לשמונה בין שתי היציאות למרפסת, לארוחות משפחתיות גדולות.'],
  ['Balcony', 'מרפסת', 'Two balconies along the whole living space, for meals and evenings outside.', 'שתי מרפסות לאורך כל חלל המגורים, לארוחות ולערבים בחוץ.'],
  ['Balcony', 'מרפסת', 'A place to step out for fresh air, a coffee or a phone call.', 'מקום לצאת לאוויר צח, לקפה או לשיחת טלפון.'],
  ['Balcony', 'מרפסת', 'Armchairs along the balcony, right outside the dining area.', 'כורסאות לאורך המרפסת, ממש מחוץ לפינת האוכל.'],
  ['Parents’ suite', 'סוויטת הורים', 'A parents’ suite with its own dressing room and bathroom, apart from the children’s wing.', 'סוויטת הורים עם חדר ארונות וחדר רחצה משלה, בנפרד מאגף הילדים.'],
  ['Safe room as a study', 'ממ״ד כחדר עבודה', 'A quiet study with plenty of storage and a desk by the window.', 'חדר עבודה שקט עם הרבה מקום אחסון ושולחן ליד החלון.'],
  ['Third bedroom', 'חדר שינה שלישי', 'A bedroom with its own shower room, good for a teenager or guests.', 'חדר שינה עם חדר מקלחת משלו, מתאים לנער או לאורחים.'],
  ['Children’s room', 'חדר ילדים', 'A bright children’s room with a desk for homework.', 'חדר ילדים מואר עם שולחן לשיעורי בית.'],
  ['Safe room as a children’s room', 'ממ״ד כחדר ילדים', 'The second safe room makes a cosy room for another child.', 'הממ״ד השני הופך לחדר נעים לילד נוסף.']]) };
// 3-33 shows its own standard type F production (admin 2026-12-16); 3-34 keeps the architect's merge proposal.
// 5-6 (building 5, floor 1, A MIRROR, unsold per the developer's list of 2026-12-01; Sandra 2026-12-23): the type A images flipped.
// Plan = the mirrored unit of the developer's floor-1 sheet with the furniture of the type A images, drawn like the type E sheet.
const A_MIRROR_5_6: HomeMedia = { area: 94.8, outdoorArea: 10.4, outdoor: balcony, plan: `${PLANS}/A-mirror.webp`,
 source: { en: 'The images show the same plan as apartment 30, building 3, mirrored', he: 'ההדמיות מציגות את אותה תוכנית כמו דירה 30, בניין 3, בתמונת מראה' },
 stills: A_CAPS.map(([n, c]) => still(`${BASE}/media/a-mirror/w3`, n, c)) };
// 3-30: type A with its own plan, drawn on the developer's floor-4 sheet (inside as floor 1, some windows moved).
// Its own living, main bedroom and bathroom images: on floor 4 some windows stand elsewhere and the tall ones are split by a transom (the shared type A images show floor 1).
// No separate dining image: its table stands by the balcony, already seen in 01-living.
const A_3_30: HomeMedia = { ...MEDIA.A!, plan: `${PLANS}/A-3-30.webp`,
 stills: A_CAPS.filter(([n]) => n !== '05-dining').map(([n, c]) => still(n === '01-living' ? `${BASE}/media/a-3-30/w2` : ['02-living-back', '04-main-bedroom', '10-bathroom', '11-main-bathroom'].includes(n) ? `${BASE}/media/a-3-30/w1` : A_W3, n, c)) };
export const UNIT_MEDIA: Record<string, HomeMedia> = { '3-34': MERGE_33_34, '5-6': A_MIRROR_5_6, '3-30': A_3_30 };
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
  'Areas follow the developer’s figures: 79.5 m² and a 10.4 m² balcony. The furniture and finishes shown are one possible design.'],
  he: [
  'הכניסה נפתחת לחלל מואר אחד: שולחן האוכל, הסלון ליד החלונות הרחבים והמטבח לאורך הקיר הצדדי. דלת הזזה רחבה מובילה אל המרפסת.',
  'מסדרון מוביל לחדר הרחצה המשפחתי, לממ״ד המרוהט כחדר עבודה ולחדר השינה הראשי עם חדר רחצה צמוד.',
  'השטחים לפי נתוני היזם: 79.5 מ״ר ומרפסת של 10.4 מ״ר. הריהוט והגמרים המוצגים הם עיצוב אפשרי אחד.'] },
};
const ABOUT_33_34 = { en: [
  'The architect proposes joining apartments 33 and 34 into one seven-room home. The living room, dining area and kitchen form one long open space along two balconies.',
  'One wing holds the parents’ suite with a dressing room and its own bathroom, a laundry room, and a safe room used as a work room. The other wing has a children’s room, a third bedroom with its own shower room, a family bathroom and a second safe room as a children’s room. A guest toilet is by the entrance.',
  'This is an option on the architect’s sheet, not a standard apartment type. Areas are approximate, measured on that sheet: about 145 m² inside and about 21 m² of balconies. The furniture and finishes shown are one possible design.'],
 he: [
  'האדריכל מציע לאחד את דירות 33 ו־34 לבית אחד בן שבעה חדרים. הסלון, פינת האוכל והמטבח יוצרים חלל פתוח אחד ארוך לאורך שתי מרפסות.',
  'באגף אחד סוויטת ההורים עם חדר ארונות וחדר רחצה צמוד, חדר כביסה וממ״ד המשמש כחדר עבודה. באגף השני חדר ילדים, חדר שינה שלישי עם חדר מקלחת צמוד, חדר רחצה משפחתי וממ״ד שני כחדר ילדים. שירותי אורחים ליד הכניסה.',
  'זוהי אפשרות המוצגת בגיליון האדריכל, לא טיפוס דירה רגיל. השטחים משוערים, לפי מדידה על הגיליון: כ־145 מ״ר פנים וכ־21 מ״ר מרפסות. הריהוט והגמרים המוצגים הם עיצוב אפשרי אחד.'] };
export const aboutOf = (u: Unit) => (u.id === '3-34' ? ABOUT_33_34 : ABOUT[family(u.type)]);
// The films are not ready for the client yet: every home shows "coming soon" on its Film tab and opens on Images,
// except the families listed in FILM_FAMILIES (admin-approved films: E, 2026-12-09; F = apt33, 2026-12-16).
export const FILMS_READY = false;
const FILM_FAMILIES = new Set(['E', 'F']);
export const mediaOf = (u: Unit): HomeMedia => {
 const m = UNIT_MEDIA[u.id] ?? MEDIA[family(u.type)] ?? { stills: [] };
 return FILMS_READY || (!UNIT_MEDIA[u.id] && FILM_FAMILIES.has(family(u.type))) ? m : { ...m, film: undefined };
};
export const hasVisuals = (u: Unit) => { const m = mediaOf(u); return m.stills.length > 0 || !!m.film; };
// What the buildings offer for now (admin 2026-12-17): only the type E homes can be picked on a building, in its floor
// list and on the key plan. Every other produced home keeps its page and opens by its direct link (?b=…&u=…&in=1).
// 3-34 is a type E on the chart but shows the merged 33+34 home, so it is not offered either.
// 3-28 is not a type E either (client, RESID-45 2026-12-20): 3-28 and 3-34 form one joined home, so it is not on the building.
export const OFFERED_FAMILIES = new Set(['E']);
// Building 5 type E (client, RESID-99 2026-12-20): only apartments 33 and 39 are offered; 2 and 27 are not.
export const NOT_OFFERED = new Set(['3-28', '5-2', '5-27']);
export const offered = (u: Unit) => hasVisuals(u) && !UNIT_MEDIA[u.id] && !NOT_OFFERED.has(u.id) && OFFERED_FAMILIES.has(family(u.type));

// The buildings in photographs: AI stills made on our 3D model of the architects' drawings (GPT Image from clay guides,
// building/stills on the box), the first one wide. The article below gives each one its title and sentence.
export const STILLS: Still[] = [
 { src: `${BASE}/stills/aerial.webp`, label: { en: 'The three buildings on HaBaron Hirsh Street', he: 'שלושת הבניינים ברחוב הברון הירש' } },
 { src: `${BASE}/stills/reading_corner-r3.webp`, label: { en: 'Building 1, on the corner of Reading Street', he: 'בניין 1, בפינת רחוב רדינג' } },
 { src: `${BASE}/stills/court.webp`, label: { en: 'Landscaped areas between the buildings', he: 'השטחים המגוננים בין הבניינים' } },
 { src: `${BASE}/stills/street_ends-r3.webp`, label: { en: 'Along HaBaron Hirsh Street', he: 'לאורך רחוב הברון הירש' } },
 { src: `${BASE}/stills/balconies-r3.webp`, label: { en: 'Balconies', he: 'מרפסות' } },
 { src: `${BASE}/stills/corner_high.webp`, label: { en: 'The corner of HaBaron Hirsh and Reading streets, from above', he: 'פינת הרחובות הברון הירש ורדינג, במבט מלמעלה' } },
 { src: `${BASE}/stills/street_b5.webp`, label: { en: 'Building 5 on HaBaron Hirsh Street', he: 'בניין 5 ברחוב הברון הירש' } },
 { src: `${BASE}/stills/entrance-r2.webp`, label: { en: 'The car-park entrance beside building 5', he: 'הכניסה לחניון ליד בניין 5' } },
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
  { img: 7, title: { en: 'Parking under the building', he: 'חניה מתחת לבניין' },
   body: { en: 'The entrance to the underground car park is beside building 5, and every apartment has its own parking.', he: 'הכניסה לחניון התת-קרקעי נמצאת ליד בניין 5, ולכל דירה מוצמדת חניה.' } },
  { img: 5, title: { en: 'A home for every stage of life', he: 'בית לכל שלב בחיים' },
   body: { en: 'From 2, 3 and 4-room apartments to spacious penthouses on the top floor.', he: 'מדירות 2, 3 ו-4 חדרים ועד דירות פנטהאוז מרווחות בקומה העליונה.' } },
  { img: 6, title: { en: 'A green street front', he: 'חזית ירוקה אל הרחוב' },
   body: { en: 'Lawn, shrubs and trees along building 5, on HaBaron Hirsh Street.', he: 'מדשאה, שיחים ועצים לאורך בניין 5, ברחוב הברון הירש.' } },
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
