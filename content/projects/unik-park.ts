// UNIK&PARK — Marvad HaKsamim 8A / 8B, Yehud-Monosson (Luzon Group · Knaan Shenhav Architects). RESID-52.
// An unlisted page: the cover is one picture of the two towers (each one clickable), a tower turns through 360 views with
// its homes selectable, and a home opens beside it. Every home shows its sales plan and figures; the types that were
// produced so far (A and B, tower 8A floor 7) also show their images.
// Box folder: data/projects/UNIK-PARK-Yehud (building/hero-v01, building/orbit-v08, building/selector-audit, source/).
// Local media: scripts/prepare-unik-media.py → public/projects/unik-park (git-ignored; not in the bucket yet).
//
// Brand sheet (from the client's own material: sales booklets 8A / 8B cover and title block, the developer's logo files):
// - Wordmark: "UNIK" in a heavy geometric sans whose strokes are engraved with fine vertical lines, "&park" under it in a
//   hairline geometric lowercase, the city "יהוד–מונוסון" in a hairline Hebrew. Black on the picture, nothing else.
//   → UnikLogo.tsx redraws it (Jost 800 with a line pattern, Jost 200, Heebo 200); the engraving returns as the page's
//   one graphic device: fine parallel lines for the lit tower, the chosen home, rules and empty states.
// - Colours: the booklet is black type on white paper; colour comes from the picture: white stone, warm timber cladding,
//   anthracite panels, and the park's green. Page: stone paper, near-black ink, park green as the one accent ("this one",
//   links, the chosen home), timber as a quiet second tone. Luzon's blue stays inside Luzon's own logo.
// - Voice (brief, Hadar 2026-11-25): family life beside the park — children on the lawn, parents watching from the
//   balcony; planned homes, "the Luzon Group mark of quality". Warm, plain, second person plural in Hebrew.
// No public web page of the project exists (checked 2026-12-17), so nothing here is taken from the web.
import type { FilmRes } from '@/content/apartment-page';

export type L = { en: string; he: string };
export const BASE = '/projects/unik-park';
export const EASE = [0.22, 1, 0.36, 1] as const;
// The cover: approved option A, "Morning above the park" (building/hero-v01/option-a). hero.json holds each tower's
// outline in the desktop (1664×936) and the phone (936×1664) picture.
export const HERO = { desktop: `${BASE}/hero/desktop.webp`, mobile: `${BASE}/hero/mobile.webp`, data: `${BASE}/hero/hero.json` };
// One ring per tower (orbit-v08): 360 views 1° apart, 1600×900; frames.json has each home's outline per view.
// Frame 0 looks from the south-east, as the cover does.
export const ring = (t: Tower) => ({ dir: `${BASE}/ring/${t}`, data: `${BASE}/ring/${t}/frames.json`, video: `${BASE}/ring/${t}/ring.mp4` });

export type Tower = '8A' | '8B';
export const TOWERS: Tower[] = ['8B', '8A'];   // as they stand on the cover, left to right
export const BUILDINGS: { n: Tower; name: L; address: L; note: L }[] = [
 { n: '8B', name: { en: 'Tower 8B', he: 'בניין 8ב׳' }, address: { en: 'Marvad HaKsamim 8B', he: 'מרבד הקסמים 8ב׳' }, note: { en: 'The southern tower, with two penthouses on top', he: 'הבניין הדרומי, עם שני פנטהאוזים בראשו' } },
 { n: '8A', name: { en: 'Tower 8A', he: 'בניין 8א׳' }, address: { en: 'Marvad HaKsamim 8A', he: 'מרבד הקסמים 8א׳' }, note: { en: 'The northern tower, on Marvad HaKsamim Street', he: 'הבניין הצפוני, על רחוב מרבד הקסמים' } },
];
export const FLOORS = 15;   // ground + 14
export const TOP = 14;

// A home's place: its floor and its corner of the tower (the ring's outlines use the same ids: 8A-f07-SW).
// Official apartment numbers are not confirmed by the developer, so homes are named by type and floor.
export type Pos = 'NW' | 'NE' | 'SW' | 'SE' | 'N' | 'S';
export type Unit = { id: string; building: Tower; floor: number; pos: Pos; slot: string; type: string; plan: string; rooms: number };

// type → [rooms, plan key]. Plans differ on the ground and first floors (A 00 / A 01 / B 00) and per tower (G, PH1).
const ROOMS: Record<string, number> = { F: 3, C: 4, G: 4, MP2: 4, B: 5, E: 5, A: 5, MP1: 5, D: 6, PH1: 6, PH2: 6 };
type Cell = [pos: Pos, type: string, plan?: string];
const typical: Cell[] = [['NE', 'C'], ['NW', 'B'], ['SE', 'D'], ['SW', 'A']];
const first: Cell[] = [['NE', 'C'], ['NW', 'B'], ['SE', 'E'], ['SW', 'A', 'A01']];
const rows = (b: Tower, ground: Cell[], top: Cell[]): Unit[] =>
 [ground, first, ...Array.from({ length: 12 }, () => typical), top].flatMap((row, floor) => row.map(([pos, type, plan]) => {
  const id = `${b}-f${String(floor).padStart(2, '0')}-${pos}`;
  return { id, building: b, floor, pos, slot: id, type, plan: plan ?? type, rooms: ROOMS[type] };
 }));
export const UNITS: Unit[] = [
 ...rows('8A', [['SE', 'G', 'G8A'], ['SW', 'F']], [['N', 'PH1', 'PH1-8A'], ['SE', 'MP1'], ['SW', 'MP2']]),
 ...rows('8B', [['NW', 'B', 'B00'], ['SE', 'G', 'G8B'], ['SW', 'A', 'A00']], [['N', 'PH1', 'PH1-8B'], ['S', 'PH2']]),
];
export const unitsOf = (b: Tower) => UNITS.filter(u => u.building === b);
export const unitAt = (b: Tower, slot: string) => UNITS.find(u => u.building === b && u.slot === slot);
export const unitById = (id: string | null | undefined) => (id ? UNITS.find(u => u.id === id) : undefined);
export const isPenthouse = (u: Unit) => u.floor === TOP;

// ---- media per plan
export type Still = { src: string; label: L; desc?: L };
type Cap = [title: string, titleHe: string, desc: string, descHe: string];
const still = (dir: string, name: string, [en, he, d, dh]: Cap): Still => ({ src: `${dir}/${name}.webp`, label: { en, he }, desc: { en: d, he: dh } });
export type HomeMedia = {
 stills: Still[]; source?: L; plan?: string; area?: number; outdoorArea?: number; outdoor?: L;
 film?: { src: string; poster: string; res?: FilmRes }; model?: string; modelPoster?: string; modelOrbit?: string; modelOutdoorOrbit?: string;
};
const PLANS = `${BASE}/media/plans/f1`;   // f1: the developer's sales sheets with the furniture drawn (source/Clean plans with furniture, 2026-12-20)
// h1: the same sheets of type A turned level, without the sheet frame and legend (2026-12-23)
const B_W1 = `${BASE}/media/b/w1`;   // w1 = the views on the box on 2026-12-17 (a new set gets a new folder)
const A_W2 = `${BASE}/media/a/w2`, B_W2 = `${BASE}/media/b/w2`;   // w2 = the new views of 2026-12-23
const A_W3 = `${BASE}/media/a/w3`;   // w3 = later the same day
const balcony: L = { en: 'Balcony', he: 'מרפסת שמש' };
const terrace: L = { en: 'Roof terrace', he: 'מרפסת גג' };
const D_W1 = `${BASE}/media/d/w1`, MP1_W1 = `${BASE}/media/mp1/w1`, MP2_W1 = `${BASE}/media/mp2/w1`, PH1_W1 = `${BASE}/media/ph1-8a/w1`;   // the views on the box on 2026-12-20
const shown = (type: string, floor = 7): L => ({ en: `The images show type ${type} in tower 8A, floor ${floor}`, he: `ההדמיות מציגות דירה מטיפוס ${type} בבניין 8א׳, קומה ${floor}` });
// Captions for buyers: a short title and one sentence about the room and its use, checked against each image and the
// sales plan. No production words, no invented views or specifications.
const A_STILLS: Still[] = [
 still(A_W2, '01-entry', ['Living room', 'סלון', 'One long room for the whole family: the sofa, the kitchen island and the balcony straight ahead.', 'חלל אחד ארוך לכל המשפחה: הספה, אי המטבח והמרפסת ממש מולכם.']),
 still(A_W2, '02-kitchen', ['Kitchen and dining', 'מטבח ופינת אוכל', 'A stone island with the dining table joined to it, so cooking and dinner happen together.', 'אי אבן ששולחן האוכל מחובר אליו, כך שהבישול והארוחה קורים יחד.']),
 still(A_W2, '10-balcony', ['Balcony', 'מרפסת', 'Armchairs and a round table on the balcony, with room for an olive tree.', 'כורסאות ושולחן עגול במרפסת, ומקום לעץ זית.']),
 still(A_W2, '08-entrance', ['Entrance hall', 'מבואת כניסה', 'A bench, a tall mirror and a wardrobe by the front door, open to the living room.', 'ספסל, מראה גבוהה וארון ליד דלת הכניסה, פתוחים אל הסלון.']),
 still(A_W2, '03-corridor', ['Hallway', 'מסדרון', 'A wood-panelled hallway leads to the bedrooms.', 'מסדרון בחיפוי עץ מוביל אל חדרי השינה.']),
 still(A_W2, '05-bedroom', ['Children’s room', 'חדר ילדים', 'A bright room with a bed under the window and a desk for homework.', 'חדר מואר עם מיטה מתחת לחלון ושולחן לשיעורי בית.']),
 still(A_W2, '06-bedroom-b', ['Children’s room', 'חדר ילדים', 'The same room from the desk: a floor-to-ceiling wardrobe and a tall mirror.', 'אותו חדר במבט משולחן הכתיבה: ארון עד התקרה ומראה גבוהה.']),
 still(A_W3, '14-bedroom-3', ['Second children’s room', 'חדר ילדים שני', 'A corner bed, a long desk under the window and a floor-to-ceiling wardrobe.', 'מיטה פינתית, שולחן כתיבה ארוך מתחת לחלון וארון עד התקרה.']),
 still(A_W3, '07-safe-room', ['Safe room as a bedroom', 'ממ״ד כחדר שינה', 'The safe room is a full bedroom, with a bed and a desk by the window.', 'הממ״ד הוא חדר שינה לכל דבר, עם מיטה ושולחן כתיבה ליד החלון.']),
 still(A_W2, '12-bathroom', ['Family bathroom', 'חדר רחצה משפחתי', 'A bathtub with a shower, a window and a wide stone basin.', 'אמבטיה עם מקלחת, חלון וכיור אבן רחב.']),
 still(A_W3, '13-shower-room', ['Shower room', 'חדר מקלחת', 'A wall-to-wall shower with shelves built into its side wall.', 'מקלחון מקיר לקיר עם מדפים בנישה בקיר הצד.']),
 still(A_W2, '09-main-bedroom',['Parents’ bedroom', 'חדר שינה הורים', 'A calm bedroom with a wide window, set apart from the rest of the home.', 'חדר שינה רגוע עם חלון רחב, מופרד משאר הבית.']),
 still(A_W2, '11-ensuite', ['Parents’ bathroom', 'חדר הרחצה של ההורים', 'A corner shower, a lit mirror and a towel warmer, for the parents alone.', 'מקלחון פינתי, מראה מוארת ומתקן לחימום מגבות, להורים בלבד.']),
 still(A_W3, 'top', ['The home from above', 'הדירה במבט מלמעלה', 'Five rooms and a balcony: the family space in the middle, the bedrooms around it.', 'חמישה חדרים ומרפסת: חלל המשפחה במרכז, וחדרי השינה סביבו.']),
];
const B_STILLS: Still[] = [
 still(B_W2, '01-entry', ['Kitchen and dining', 'מטבח ופינת אוכל', 'The table grows out of the kitchen island, with the balcony and the treetops behind it.', 'השולחן ממשיך את אי המטבח, והמרפסת וצמרות העצים מאחוריו.']),
 still(B_W2, '02-living', ['Living room', 'סלון', 'A wide sofa facing a wall of shelves, with the balcony doors open beside it.', 'ספה רחבה מול קיר מדפים, ולצידה דלתות המרפסת הפתוחות.']),
 still(B_W1, '05-loggia', ['Balcony', 'מרפסת', 'Coffee above the trees: a balcony with room for armchairs and a table.', 'קפה מעל העצים: מרפסת עם מקום לכורסאות ולשולחן.']),
 still(B_W2, '06-hall', ['Entrance', 'מבואת הכניסה', 'Timber panelling, warm wall lights and one large artwork to come home to.', 'חיפוי עץ, תאורת קיר חמה ויצירת אמנות אחת גדולה שמקבלת אתכם הביתה.']),
 still(B_W2, '07-bedroom', ['Children’s room', 'חדר ילדים', 'A bed and a long desk under the window, for sleep and for study.', 'מיטה ושולחן ארוך מתחת לחלון, לשינה וללימודים.']),
 still(B_W2, '09-safe-room', ['Safe room as a bedroom', 'ממ״ד כחדר שינה', 'The safe room as a child’s room, with a corner bed, a desk and a wardrobe.', 'הממ״ד כחדר ילדים, עם מיטה פינתית, שולחן כתיבה וארון.']),
 still(B_W2, '10-bathroom', ['Bathroom', 'חדר רחצה', 'A stone basin under a lit mirror, beside a glass shower in warm stone tones.', 'כיור אבן מתחת למראה מוארת, ולצידו מקלחון זכוכית בגווני אבן חמים.']),
 still(B_W2, '11-main-bedroom', ['Parents’ bedroom', 'חדר שינה הורים', 'A quiet bedroom for the parents, with wardrobes along one wall.', 'חדר שינה שקט להורים, עם ארונות לאורך קיר אחד.']),
 still(B_W2, 'top', ['The home from above', 'הדירה במבט מלמעלה', 'Five rooms and a balcony: the living space on one side, the bedrooms on the other.', 'חמישה חדרים ומרפסת: חלל המגורים בצד אחד, וחדרי השינה בצד השני.']),
];
const D_STILLS: Still[] = [
 still(D_W1, '01-living', ['Living room and kitchen', 'סלון ומטבח', 'The sofa, the stone island and a long dining table share one bright room, with the balcony behind them.', 'הספה, אי האבן ושולחן אוכל ארוך חולקים חלל מואר אחד, והמרפסת מאחוריהם.']),
 still(D_W1, '02-kitchen', ['Kitchen and dining', 'מטבח ופינת אוכל', 'A travertine island with the dining table joined to it, and tall timber cupboards beside it.', 'אי טרוורטין ששולחן האוכל מחובר אליו, ולצידו ארונות עץ גבוהים.']),
 still(D_W1, '03-lounge', ['Living room', 'סלון', 'A deep sofa facing the media wall, with the balcony doors at its side.', 'ספה עמוקה מול קיר הטלוויזיה, ודלתות המרפסת לצידה.']),
 still(D_W1, '04-balcony', ['Balcony', 'מרפסת', 'Armchairs and a round table on a balcony above the treetops.', 'כורסאות ושולחן עגול במרפסת מעל צמרות העצים.']),
 still(D_W1, '05-bedroom', ['Children’s room', 'חדר ילדים', 'An upholstered bed and a desk by the window.', 'מיטה מרופדת ושולחן כתיבה ליד החלון.']),
 still(D_W1, '06-bedroom-b', ['Children’s room', 'חדר ילדים', 'A corner bed, a desk and a pouf for reading.', 'מיטה בפינה, שולחן כתיבה ופוף לקריאה.']),
 still(D_W1, '07-safe-room', ['Safe room as a bedroom', 'ממ״ד כחדר שינה', 'The safe room furnished as a child’s bedroom, with a desk under the window.', 'הממ״ד מרוהט כחדר ילדים, עם שולחן כתיבה מתחת לחלון.']),
 still(D_W1, '08-bathroom', ['Family bathroom', 'חדר רחצה משפחתי', 'A bathtub, a stone basin and warm light in soft travertine tones.', 'אמבטיה, כיור אבן ותאורה חמה בגווני טרוורטין רכים.']),
 still(D_W1, '09-main-bedroom', ['Parents’ bedroom', 'חדר שינה הורים', 'A wide window, a dressing corner with a round mirror and a calm palette.', 'חלון רחב, פינת איפור עם מראה עגולה וגוונים רגועים.']),
 still(D_W1, '10-main-bedroom-b', ['Parents’ bedroom', 'חדר שינה הורים', 'Wardrobes along one wall and the bed beside the window.', 'ארונות לאורך קיר אחד והמיטה לצד החלון.']),
 still(D_W1, 'top', ['The home from above', 'הדירה במבט מלמעלה', 'Six rooms and a balcony: the family space in the middle, the bedrooms around it.', 'שישה חדרים ומרפסת: חלל המשפחה במרכז, וחדרי השינה סביבו.']),
];
const MP1_STILLS: Still[] = [
 still(MP1_W1, '01-living', ['Living room', 'סלון', 'A sofa and armchairs by a full-height glass wall that opens to the terrace.', 'ספה וכורסאות ליד קיר זכוכית לכל הגובה שנפתח אל המרפסת.']),
 still(MP1_W1, '02-kitchen', ['Kitchen', 'מטבח', 'A travertine island with stools, and tall walnut cupboards.', 'אי טרוורטין עם שרפרפים, וארונות אגוז גבוהים.']),
 still(MP1_W1, '03-terrace', ['Roof terrace', 'מרפסת גג', 'An outdoor kitchen and a dining table on the terrace, high above the trees.', 'מטבח חוץ ושולחן אוכל במרפסת, גבוה מעל העצים.']),
 still(MP1_W1, '04-main-bedroom', ['Parents’ bedroom', 'חדר שינה הורים', 'A double bed between two slim pendants, with a full wall of wardrobes.', 'מיטה זוגית בין שני גופי תאורה דקים, וקיר ארונות שלם.']),
 still(MP1_W1, '05-bedroom', ['Bedroom', 'חדר שינה', 'A desk under the window and a bed beside it.', 'שולחן כתיבה מתחת לחלון ומיטה לצידו.']),
 still(MP1_W1, '06-safe-room', ['Safe room as a bedroom', 'ממ״ד כחדר שינה', 'The safe room is a full bedroom, with a bed and a desk.', 'הממ״ד הוא חדר שינה לכל דבר, עם מיטה ושולחן כתיבה.']),
 still(MP1_W1, '07-bathroom', ['Bathroom', 'חדר רחצה', 'A walk-in shower and a stone basin under a lit mirror.', 'מקלחון רחב וכיור אבן מתחת למראה מוארת.']),
];
const MP2_STILLS: Still[] = [
 still(MP2_W1, '01-living', ['Living room and kitchen', 'סלון ומטבח', 'An island kitchen, a deep sofa and a fireplace, with the terrace beyond the glass.', 'מטבח עם אי, ספה עמוקה ואח, והמרפסת מעבר לזכוכית.']),
 still(MP2_W1, '02-living-b', ['Living room', 'סלון', 'A fireplace under the media wall, and the dining table by the kitchen.', 'אח מתחת לקיר הטלוויזיה, ושולחן האוכל ליד המטבח.']),
 still(MP2_W1, '03-terrace', ['Roof terrace', 'מרפסת גג', 'A long terrace with a sofa, a bistro table and an olive tree.', 'מרפסת ארוכה עם ספה, שולחן ביסטרו ועץ זית.']),
 still(MP2_W1, '04-main-bedroom', ['Parents’ bedroom', 'חדר שינה הורים', 'A double bed under the window, between two slim pendants.', 'מיטה זוגית מתחת לחלון, בין שני גופי תאורה דקים.']),
 still(MP2_W1, '05-bedroom', ['Bedroom', 'חדר שינה', 'A desk under the window with the bed alongside.', 'שולחן כתיבה מתחת לחלון והמיטה לצידו.']),
 still(MP2_W1, '06-safe-room', ['Safe room as a bedroom', 'ממ״ד כחדר שינה', 'The safe room as a bedroom, with a desk and a shelf for books.', 'הממ״ד כחדר שינה, עם שולחן כתיבה ומדף לספרים.']),
 still(MP2_W1, 'top', ['The home from above', 'הדירה במבט מלמעלה', 'Four rooms and a terrace: the living space by the terrace, the bedrooms behind it.', 'ארבעה חדרים ומרפסת: חלל המגורים ליד המרפסת, וחדרי השינה מאחוריו.']),
];
const PH1_STILLS: Still[] = [
 still(PH1_W1, '01-kitchen', ['Kitchen and dining', 'מטבח ופינת אוכל', 'An island with stools, a long dining table and a glass wall to the terrace.', 'אי עם שרפרפים, שולחן אוכל ארוך וקיר זכוכית אל המרפסת.']),
 still(PH1_W1, '02-main-bedroom', ['Parents’ bedroom', 'חדר שינה הורים', 'A slatted wall behind the bed and glass doors open to the outdoors.', 'קיר רפפות מאחורי המיטה ודלתות זכוכית הנפתחות החוצה.']),
 still(PH1_W1, '03-bedroom', ['Children’s room', 'חדר ילדים', 'Soft pinks, framed prints and a desk by the window.', 'גווני ורוד רכים, תמונות ממוסגרות ושולחן כתיבה ליד החלון.']),
 still(PH1_W1, '04-bedroom-b', ['Children’s room', 'חדר ילדים', 'A daybed and a desk in front of a wide window.', 'מיטת יום ושולחן כתיבה מול חלון רחב.']),
 still(PH1_W1, '05-safe-room', ['Safe room as a bedroom', 'ממ״ד כחדר שינה', 'The safe room furnished as a child’s bedroom.', 'הממ״ד מרוהט כחדר ילדים.']),
];
// Areas: the developer's type table (sales booklets; listed m², the balcony or terrace beside it). Where the booklet
// figure was not read for a variant (ground-floor gardens, other balconies) the figure is left out, not guessed.
const A_BASE = { area: 133.7, outdoorArea: 15.8, outdoor: balcony };
const B_BASE = { area: 124.5, outdoorArea: 15.8, outdoor: balcony };
// The film draws the typical plan, so it belongs to floors 2–13 only (floor 1 has its own plan).
const A_FILM = { src: `${BASE}/media/a/film1/type-a.mp4`, poster: `${BASE}/media/a/film1/poster.webp`, res: '1080p' as const };
export const MEDIA: Record<string, HomeMedia> = {
 A: { ...A_BASE, film: A_FILM, plan: `${BASE}/media/plans/h1/A-h.webp`, source: shown('A'), stills: A_STILLS },
 A01: { ...A_BASE, plan: `${BASE}/media/plans/h1/A01-h.webp`, source: shown('A'), stills: A_STILLS },
 A00: { area: 133.7, plan: `${PLANS}/A00.webp`, outdoor: { en: 'Private garden', he: 'גינה פרטית' }, stills: [] },
 B: { ...B_BASE, plan: `${PLANS}/B.webp`, source: shown('B'), stills: B_STILLS },
 B00: { area: 124.5, plan: `${PLANS}/B00.webp`, outdoor: { en: 'Private garden', he: 'גינה פרטית' }, stills: [] },
 C: { area: 100.6, plan: `${PLANS}/C.webp`, outdoor: balcony, stills: [] },
 D: { area: 145.4, plan: `${PLANS}/D.webp`, outdoor: balcony, source: shown('D'), stills: D_STILLS },
 E: { area: 125.7, plan: `${PLANS}/E.webp`, outdoor: balcony, stills: [] },
 F: { area: 95.2, plan: `${PLANS}/F.webp`, outdoor: { en: 'Private garden', he: 'גינה פרטית' }, stills: [] },
 G8A: { area: 120, plan: `${PLANS}/G8A.webp`, outdoor: { en: 'Private garden', he: 'גינה פרטית' }, stills: [] },
 G8B: { area: 120, plan: `${PLANS}/G8B.webp`, outdoor: { en: 'Private garden', he: 'גינה פרטית' }, stills: [] },
 MP1: { area: 131, outdoorArea: 22.8, outdoor: terrace, plan: `${PLANS}/MP1.webp`, source: shown('MP1', 14), stills: MP1_STILLS },
 MP2: { area: 121, outdoorArea: 21.8, outdoor: terrace, plan: `${PLANS}/MP2.webp`, source: shown('MP2', 14), stills: MP2_STILLS },
 'PH1-8A': { area: 200.5, outdoorArea: 89.5, outdoor: terrace, plan: `${PLANS}/PH1-8A.webp`, source: shown('PH1', 14), stills: PH1_STILLS },
 'PH1-8B': { area: 200.5, outdoorArea: 89.5, outdoor: terrace, plan: `${PLANS}/PH1-8B.webp`, stills: [] },
 PH2: { area: 203.2, outdoorArea: 92.7, outdoor: terrace, plan: `${PLANS}/PH2.webp`, stills: [] },
};
export const mediaOf = (u: Unit): HomeMedia => MEDIA[u.plan] ?? { stills: [] };
export const hasImages = (u: Unit) => { const m = mediaOf(u); return m.stills.length > 0 || !!m.film; };
// every home can be opened (plan and figures); the ones with images are marked on the tower and in the list
export const hasVisuals = (u: Unit) => hasImages(u) || !!mediaOf(u).plan;

// "About the home" (the home's full page): only for the produced types, from their plans and images.
const NOTE = { en: 'Areas follow the developer’s type table. The furniture and finishes shown are one possible design.', he: 'השטחים לפי טבלת הטיפוסים של היזם. הריהוט והגמרים המוצגים הם עיצוב אפשרי אחד.' };
export const ABOUT: Record<string, { en: string[]; he: string[] }> = {
 A: { en: [
  'The front door opens into one long family room: the kitchen with its stone island and dining table, the living room, and a wide sliding door to the balcony.',
  'The parents have their own wing behind a private passage, with a bathroom and wardrobes. Two children’s rooms and the safe room, furnished as a bedroom, sit together on the other side, next to the family bathroom.',
  NOTE.en],
  he: [
  'דלת הכניסה נפתחת לחלל משפחתי אחד ארוך: המטבח עם אי האבן ושולחן האוכל, הסלון, ודלת הזזה רחבה אל המרפסת.',
  'להורים אגף משלהם מאחורי מעבר פרטי, עם חדר רחצה וארונות. שני חדרי ילדים והממ״ד, המרוהט כחדר שינה, נמצאים יחד בצד השני, ליד חדר הרחצה המשפחתי.',
  NOTE.he] },
 B: { en: [
  'From the entrance hall the home opens to the kitchen, the dining table and the living room, all facing the balcony and the trees.',
  'The bedrooms are grouped on the quiet side: the parents’ room, two children’s rooms and the safe room, furnished as a bedroom.',
  NOTE.en],
  he: [
  'ממבואת הכניסה הדירה נפתחת אל המטבח, שולחן האוכל והסלון, כולם פונים אל המרפסת והעצים.',
  'חדרי השינה מרוכזים בצד השקט: חדר ההורים, שני חדרי ילדים והממ״ד, המרוהט כחדר שינה.',
  NOTE.he] },
 D: { en: [
  'The largest typical home: one open room for the kitchen with its island, the dining table and the living room, all opening to the balcony.',
  'The parents have their own suite with a bathroom and wardrobes. Three children’s rooms and the safe room, furnished as a bedroom, line the quiet side, next to the family bathroom with its bathtub.',
  NOTE.en],
  he: [
  'הדירה הגדולה בקומה הטיפוסית: חלל פתוח אחד למטבח עם האי, לשולחן האוכל ולסלון, כולם נפתחים אל המרפסת.',
  'להורים סוויטה משלהם עם חדר רחצה וארונות. שלושה חדרי ילדים והממ״ד, המרוהט כחדר שינה, לאורך הצד השקט, ליד חדר הרחצה המשפחתי עם האמבטיה.',
  NOTE.he] },
 MP1: { en: [
  'A mini-penthouse on the top floor: the living room, the dining area and the island kitchen open onto a terrace over the park.',
  'The parents’ suite has its own bathroom; two bedrooms and the safe room, furnished as a bedroom, sit together beside a second bathroom.',
  NOTE.en],
  he: [
  'מיני פנטהאוז בקומה העליונה: הסלון, פינת האוכל והמטבח עם האי נפתחים אל מרפסת מעל הפארק.',
  'לסוויטת ההורים חדר רחצה משלה; שני חדרי שינה והממ״ד, המרוהט כחדר שינה, נמצאים יחד ליד חדר רחצה נוסף.',
  NOTE.he] },
 MP2: { en: [
  'A mini-penthouse on the top floor: an open living room with an island kitchen and a long terrace on its side.',
  'The main bedroom has its own bathroom; a second bedroom and the safe room, furnished as a bedroom, share the other bathroom.',
  NOTE.en],
  he: [
  'מיני פנטהאוז בקומה העליונה: סלון פתוח עם מטבח ואי, ולצידו מרפסת ארוכה.',
  'לחדר השינה הראשי חדר רחצה משלו; חדר שינה נוסף והממ״ד, המרוהט כחדר שינה, חולקים את חדר הרחצה השני.',
  NOTE.he] },
 PH1: { en: [
  'The penthouse takes half of the top floor: the living room, dining table and island kitchen are wrapped by a large L-shaped terrace.',
  'The parents’ suite has a bathroom, a wardrobe passage and its own balcony. Three more bedrooms, one with its own bathroom, and the safe room, furnished as a bedroom, complete the home.',
  NOTE.en],
  he: [
  'הפנטהאוז תופס חצי מהקומה העליונה: הסלון, שולחן האוכל והמטבח עם האי מוקפים מרפסת גדולה בצורת ר׳.',
  'לסוויטת ההורים חדר רחצה, מעבר ארונות ומרפסת משלה. שלושה חדרי שינה נוספים, אחד מהם עם חדר רחצה צמוד, והממ״ד, המרוהט כחדר שינה, משלימים את הבית.',
  NOTE.he] },
};
export const aboutOf = (u: Unit) => ABOUT[u.type] && hasImages(u) ? ABOUT[u.type] : undefined;

// The buildings in pictures: the developer's renders (source/New) for the whole towers, and our daytime close-ups
// (review UNIK-day: garden, entrance, balconies, pergola; illustrative, from the client visuals and the 3D model).
// No aerial: the neighbourhood around the site in the renders is imagined, not the real one.
export const STILLS: Still[] = [
 { src: `${BASE}/stills/garden-path.webp`, label: { en: 'The garden path to the entrance', he: 'השביל בגינה אל הכניסה' } },
 { src: `${BASE}/stills/park.webp`, label: { en: 'The towers from the park', he: 'הבניינים במבט מהפארק' } },
 { src: `${BASE}/stills/balconies.webp`, label: { en: 'A balcony for every home', he: 'מרפסת לכל דירה' } },
 { src: `${BASE}/stills/entrance.webp`, label: { en: 'The double-height entrance', he: 'הכניסה בגובה כפול' } },
 { src: `${BASE}/stills/evening.webp`, label: { en: 'The towers in the evening', he: 'הבניינים בשעת ערב' } },
];

export const ARTICLE = {
 title: { en: 'Family life, with the park at the door', he: 'חיי משפחה, כשהפארק ממש בפתח' },
 lead: { en: 'UNIK&PARK is a place to live in the heart of Yehud, where nature is part of the everyday. The children run free on the lawn while you watch them from the balcony. Every home was planned around family life, with an efficient layout, up-to-date design and a quality specification, under the Luzon Group mark of quality.', he: 'UNIK&PARK הוא מרחב חיים בלב יהוד, שבו הטבע הוא חלק בלתי נפרד מהשגרה. הילדים רצים במדשאה בחופשיות ובביטחון, בזמן שאתם משקיפים עליהם בנחת מהמרפסת. כל דירה תוכננה סביב חיי המשפחה, עם תכנון יעיל, עיצוב מתקדם ומפרט איכותי, בחותם האיכות של קבוצת לוזון.' },
 figures: [
  { v: '2', k: { en: 'towers', he: 'בניינים' } }, { v: '114', k: { en: 'homes', he: 'דירות' } },
  { v: '15', k: { en: 'floors, ground + 14', he: 'קומות, קרקע + 14' } }, { v: '3–6', k: { en: 'rooms', he: 'חדרים' } },
 ],
 blocks: [
  { img: 1, title: { en: 'The park is part of home', he: 'הפארק הוא חלק מהבית' },
   body: { en: 'The towers open straight onto the park. A lawn, a playground and shaded paths begin where the lobby ends.', he: 'הבניינים נפתחים ישר אל הפארק. מדשאה, גן משחקים ושבילים מוצלים מתחילים במקום שבו הלובי נגמר.' } },
  { img: 2, title: { en: 'Four homes on a floor', he: 'ארבע דירות בקומה' },
   body: { en: 'Each typical floor holds four corner homes of 4 to 6 rooms, every one with its own balcony. Garden apartments sit on the ground floor, penthouses with roof terraces on top.', he: 'בכל קומה טיפוסית ארבע דירות פינתיות של 4 עד 6 חדרים, לכל אחת מרפסת שמש משלה. בקומת הקרקע דירות גן, ובראש הבניינים פנטהאוזים עם מרפסות גג.' } },
  { img: 3, title: { en: 'Planned around the family', he: 'תכנון שחושב על המשפחה' },
   body: { en: 'An efficient layout, up-to-date design and a quality specification in every home, for a high standard of living.', he: 'תכנון יעיל, עיצוב מתקדם ומפרט איכותי בכל דירה, לרמת חיים גבוהה.' } },
  { img: 4, title: { en: 'Close to the city, calm at home', he: 'קרוב לעיר, רגוע בבית' },
   body: { en: 'Direct access to the park, with the town’s centres of interest close by: the right balance between convenience and calm.', he: 'גישה ישירה לפארק לצד קרבה למוקדי העניין העירוניים: איזון נכון בין נוחות לשלווה.' } },
 ],
};

export const PROJECT = {
 brand: 'UNIK&PARK', city: { en: 'Yehud-Monosson', he: 'יהוד–מונוסון' },
 title: { en: 'Home, with a park at the door', he: 'בית, עם פארק בפתח' },
 lead: { en: 'Two towers beside the park in the heart of Yehud. Choose a tower, turn it and step into a home.', he: 'שני בניינים לצד הפארק בלב יהוד. בחרו בניין, סובבו אותו והיכנסו לדירה.' },
 people: [
  { k: { en: 'Developer', he: 'יזם' }, v: { en: 'Luzon Group', he: 'קבוצת לוזון' } },
  { k: { en: 'Architects', he: 'אדריכלים' }, v: { en: 'Knaan Shenhav Architects', he: 'כנען שנהב אדריכלים' } },
  { k: { en: 'Address', he: 'כתובת' }, v: { en: 'Marvad HaKsamim 8A–8B, Yehud-Monosson', he: 'מרבד הקסמים 8א׳–8ב׳, יהוד–מונוסון' } },
 ],
 logos: [{ src: `${BASE}/brand/luzon.png`, alt: 'Luzon Group', w: 247, h: 135 }],
 place: { en: 'In the heart of Yehud, beside the park', he: 'בלב יהוד, לצד הפארק' },
 placeLead: { en: 'The park begins at the foot of the towers, and the town centre is a short walk away.', he: 'הפארק מתחיל למרגלות הבניינים, ומרכז העיר במרחק הליכה קצר.' },
 mapQuery: 'מרבד הקסמים 8, יהוד-מונוסון',
 // straight-line distances from the middle of the site, measured on OpenStreetMap (place/map.json), rounded; `at` = map units (1 = 1 m)
 near: [
  { en: 'Gan HaBanim park', he: 'גן הבנים', d: '60', u: 'm', at: [499, 485] },
  { en: 'Yehud Culture Hall', he: 'היכל התרבות יהוד', d: '140', u: 'm', at: [564, 532] },
  { en: 'Town Hall', he: 'עיריית יהוד', d: '210', u: 'm', at: [661, 474] },
  { en: 'Herzl School', he: 'בית ספר הרצל', d: '430', u: 'm', at: [231, 74] },
 ] as { en: string; he: string; d: string; u: 'm' | 'km'; at: [number, number] | null }[],
 map: `${BASE}/place/map.json`,
 streets: [
  { en: 'Herzl', he: 'הרצל', at: [352, 250], r: -90 }, { en: 'Marvad HaKsamim', he: 'מרבד הקסמים', at: [590, 404], r: 3 },
  { en: 'Zvi Yishai', he: 'צבי ישי', at: [700, 300], r: 5 }, { en: 'Ze’ev Weinhaus', he: 'זאב וינהויז', at: [560, 668], r: 7 },
 ] as { en: string; he: string; at: [number, number]; r: number }[],
 disclaimer: { en: 'For illustration only, not an offer to sell. The images show one possible design; the final buildings and apartments may differ. Apartment types, plans and areas follow the developer’s sales plans, which are not final and are subject to the building permit. Please confirm every detail with the developer.', he: 'להמחשה בלבד ואינו מהווה הצעה למכירה. ההדמיות מציגות עיצוב אפשרי אחד, והבניינים והדירות בפועל עשויים להיות שונים. טיפוסי הדירות, התוכניות והשטחים לפי תוכניות המכר של היזם, שאינן סופיות וכפופות להיתר הבנייה. יש לאמת כל פרט מול היזם.' },
};
