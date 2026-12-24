import type { Lang } from '@/lib/i18n';
import type { IconName } from '@/components/brand/pillars';

export type ProjectCopy = { kind: string; name: string; body: string; cta: string; company?: string };
export type Item = { title: string; body: string };
export type DeliverableKey = 'film' | 'model' | 'images' | 'building' | 'site' | 'languages';
// One pillar: its name + the rest of the sentence ("Marketing / built around your buyer."), what it means, three points
// short = its line under the headline; text = an extra line in its own section, where the short one is not enough
export type PillarCopy = { name: string; title: string; short: string; text?: string; points: [IconName, string, string][] };
export type LandingCopy = {
 nav: { projects: string; trial: string };
 /** Marketing, Technology, Expertise: the headline, the menu and the page's three parts all read from here */
 pillars: [PillarCopy, PillarCopy, PillarCopy];
 compare: { plan: string; home: string; label: string };
 /** title: the sentence, then its last words in orange */
 hero: { title: [string, string]; sub: string; cta: string; watch: string; play: string; filmLabel: string; chapters: string };
 process: {
  title: string; replay: string;
  step1: Item & { file: string; uploading: string; uploaded: string; planAlt: string };
  engine: { label: string; note: string };
  step2: Item & { note?: string };
  icons: Record<DeliverableKey, string>;
  details: Record<DeliverableKey, string>;
  link: string; share: string;
 };
 package: {
  title: string; lede: string; example: string;
  items: Record<DeliverableKey | 'brand', Item>;
  spinNote: string; forSale: string; sold: string;
  languages: { tag: string; text: string }[];
 };
 form: {
  title: string; lede: string; points: string[];
  name: string; email: string; phone: string; description: string; descriptionHint: string;
  jobTitle: string; company: string; more: string; role: string; roles: [string, string][]; country: string; website: string;
  plan: string; planHint: string; planChoose: string; planReplace: string; planRemove: string;
  submit: string; sending: string; uploading: string; required: string;
  done: (email: string) => string; doneTitle: string; again: string;
  errors: { email: string; type: string; size: string; rate: string; upload: string; server: string };
  privacy: string; newsletter: string;
 };
 films: { title: [string, string]; sub: string; getTitle: string; get: { name: string; spec: string; use: string; ratio: '16:9' | '9:16' }[]; whyTitle: string; why: Item[];
  share: string; copied: string; open: (name: string) => string; show: (name: string) => string; newTab: string; region: string; prev: string; next: string; all: string; note: string;
  /** the Signature card (4th, the luxury package for a whole project): its own side texts while it is in front */
  sig: { name: string; tagline: string; open: string; get: { name: string; spec: string; use: string; ratio: '16:9' | '9:16' }[]; why: Item[]; note: string; all: string } };
 styles: {
  title: string; lede: string; region: string; prev: string; next: string; goTo: (name: string) => string; chips: string; all: string; cta: string;
  pageTitle: string; pageLede: string; back: string; count: (n: number) => string; tone: string; temperature: string; any: string;
  values: Record<'light' | 'mid' | 'dark', string>; temps: Record<'warm' | 'neutral' | 'cool', string>;
  open: (name: string) => string; close: string; empty: string; palette: string;
  rooms: Record<'living' | 'kitchen' | 'master' | 'bath', string>; roomAlt: (room: string, name: string) => string; roomNav: (room: string) => string;
 };
 projects: {
  title: string; lede: string; newTab: string; more: string;
  tower: ProjectCopy; daycare: ProjectCopy; garden: ProjectCopy; salesGallery: ProjectCopy; openHouse: ProjectCopy; interior: ProjectCopy; penthouse: ProjectCopy; boutique: ProjectCopy; heritage: ProjectCopy; furniture: ProjectCopy; villa: ProjectCopy;
 };
 footer: { line: string; contact: string; whatsapp: string; whatsappText: string };
 thanks: { kicker: string; title: string; body: (email: string | null) => string; next: string; home: string; projects: string };
};

const en: LandingCopy = {
 nav: { projects: 'Projects', trial: 'Let’s talk' },
 pillars: [
  { name: 'Marketing', title: 'built around your buyer.', short: 'Years of experience shaping marketing strategies and customer journeys for major brands.',
   points: [['story', 'A story for every project', 'One concept leads the film, the images and the page.'], ['camera', 'Directed like cinema', 'Camera, light and pace are planned shot by shot.'], ['share', 'Made to be shared', 'Content people stop for, click and send on.']] },
  { name: 'Technology', title: 'that turns a plan into a home.', short: 'Cutting-edge technology. Buyer intelligence. Smart data.', text: 'We build on the architect’s files. What a buyer sees is what will be built.',
   points: [['plan', 'True to the plan', 'Walls, windows and views come from the drawings.'], ['fast', 'Fast', 'Every apartment is made quickly and precisely.'], ['real', 'Photoreal', 'It looks the way it will look in reality.']] },
  { name: 'Expertise', title: 'behind every image.', short: 'Deep architectural knowledge, from technical blueprints to the finest details.',
   points: [['architect', 'Architects and designers', 'People who design homes compose every room.'], ['plan', 'Fluent in blueprints', 'We read your technical drawings the way an architect does.'], ['interior', 'Interior excellence', 'Rooms worthy of a magazine cover, piece by piece.']] },
 ],
 compare: { plan: 'The plan', home: 'The home', label: 'Slide between the plan and the finished home' },
 hero: {
  title: ['We turn real estate projects into digital experiences', 'that sell.'],
  sub: 'Powered by three superpowers that rarely come together.',
  cta: 'Get started',
  watch: 'Watch the film',
  play: 'Play video',
  filmLabel: 'residence.tech in one minute',
  chapters: 'Go to a part of the film',
 },
 process: {
  title: 'How it works',
  replay: 'Replay',
  step1: { title: 'Tell us about your project and send plans', body: '', file: 'apartment-1-plan.pdf', uploading: 'Uploading', uploaded: 'Uploaded', planAlt: 'The architect’s floor plan of a one-bedroom apartment' },
  engine: { label: 'residence.tech', note: '≈ 1 day' },
  step2: { title: 'Get a complete sales toolkit', body: '', note: 'All assets downloadable in full resolution.' },
  icons: { film: 'Unit walkthroughs', model: '3D visuals', images: 'Social-ready assets', building: 'Building', site: 'Project brand film', languages: 'Languages' },
  details: { film: 'Every home, with sound', model: 'Interactive and photoreal', images: 'Every room, full resolution', building: 'Live availability', site: 'The mood of the whole project', languages: 'EN · עב · PT' },
  link: 'residence.tech/klee-8/apt-1', share: 'Share',
 },
 package: {
  title: 'What you get',
  lede: '',
  example: 'Shown with HaBaron Hirsh 1-3-5, Tel Aviv: apartment 28 (type E), and the three buildings in drone photos of the site.',
  items: {
   film: { title: 'Walkthrough film', body: 'A cinematic tour of the home, with natural sound.' },
   model: { title: '3D floor plan', body: 'A furnished model buyers turn and zoom.' },
   images: { title: 'Photoreal images', body: 'Every room, plus a view from above.' },
   building: { title: 'The building in 360°', body: 'Turn the whole project, placed in real drone photos of the site.' },
   site: { title: 'Sales page', body: 'Film, plan, images and 3D on one link, on any phone.' },
   languages: { title: 'Every language you sell in', body: 'English, Hebrew, Portuguese and more.' },
   brand: { title: 'Project brand film', body: 'A cinematic film of your whole project: arrival, homes, views and amenities, ready for the launch and your ads.' },
  },
  spinNote: '360°',
  forSale: 'For sale', sold: 'Sold',
  languages: [
   { tag: 'EN', text: 'Three rooms, an en-suite and a west balcony for sunsets.' },
   { tag: 'עב', text: 'שלושה חדרים, יחידת הורים ומרפסת מערבית לשקיעות.' },
   { tag: 'PT', text: 'T2 com suite e varanda a poente, para o pôr do sol.' },
  ],
 },
 form: {
  title: 'Ready to turn your floor plans into a project that sells?',
  lede: 'Leave your details.\nWe’ll get back to you fast, review your needs, and show you how we can build the right sales experience for it.',
  points: ['Fast response', 'Tailored to your project', 'Fair pricing'],
  jobTitle: 'Title', company: 'Company', more: 'More details (optional)', role: 'I am a…', country: 'Country', website: 'Website or LinkedIn',
  roles: [['developer', 'Developer'], ['agent', 'Real-estate agent'], ['architect', 'Architect / designer'], ['investor', 'Investor'], ['other', 'Other']],
  name: 'Name', email: 'Email', phone: 'Phone', description: 'About the project', descriptionHint: 'Address, number of homes, anything we should know',
  plan: 'Floor plan', planHint: 'PDF, JPG, PNG or WebP, up to 25 MB', planChoose: 'Drop the file here or choose one', planReplace: 'Replace', planRemove: 'Remove',
  submit: 'Let’s talk', sending: 'Sending…', uploading: 'Uploading the plan', required: 'required',
  doneTitle: 'Thanks, we’ve got your details',
  done: email => `We’ve sent a confirmation to ${email}. We’ll be in touch shortly.`,
  again: 'Send another request',
  errors: {
   email: 'Enter an email address, like name@company.com.',
   type: 'This file type isn’t supported. Use a PDF, JPG, PNG or WebP.',
   size: 'This file is over 25 MB. Send a smaller export of the plan.',
   rate: 'Too many requests from this connection. Try again in an hour, or write to info@residence.tech.',
   upload: 'The plan didn’t upload. Check your connection and try again.',
   server: 'Something went wrong on our side. Try again, or write to info@residence.tech.',
  },
  privacy: 'We use your details only to reply to this request.',
  newsletter: 'Keep me updated with new projects, demos, and innovations from residence.tech.',
 },
 films: {
  title: ['Apartment', 'Highlights'],
  sub: 'Everything you need to promote one home, made to convert. Choose the style that matches you.',
  getTitle: 'What you get',
  get: [
   { name: 'The film', spec: '46 s · 16:9', use: 'Listing page, YouTube, the sales-office screen', ratio: '16:9' },
   { name: 'Short cut', spec: '20 s · 16:9', use: 'Ads, property portals, WhatsApp', ratio: '16:9' },
   { name: 'Phone cut', spec: '20 s · 9:16', use: 'Reels, TikTok, Stories', ratio: '9:16' },
  ],
  whyTitle: 'Why it sells',
  why: [
   { title: 'A style for your buyer', body: 'Three directed looks — picture, type, motion and music.' },
   { title: 'True to the floor plan', body: 'Every room from the architect’s drawing; areas measured.' },
   { title: 'The plan on screen', body: 'Buyers always know which room they are in.' },
   { title: 'The real neighbourhood', body: 'Walking routes to the beach, parks and schools.' },
   { title: 'An original score', body: 'One music track, composed for the film.' },
  ],
  share: 'Copy link', copied: 'Link copied', open: name => `Open the page in ${name}`, show: name => `Show ${name}`, newTab: 'opens in a new tab',
  region: 'Film styles', prev: 'Previous style', next: 'Next style', all: 'See the full apartment page',
  note: 'Shown with Alma Bay · Residence 01.',
  sig: {
   name: 'Signature', tagline: 'A whole project, told in luxury', open: 'Open the Signature page',
   get: [
    { name: 'The project page', spec: 'Scroll opening · film · rooms', use: 'Your private project site, ready to share', ratio: '16:9' },
    { name: 'The project film', spec: '100 s · 16:9', use: 'Launch, sales office, YouTube', ratio: '16:9' },
    { name: 'The phone page', spec: 'Scroll widgets · 9:16', use: 'WhatsApp, Stories, buyers on the move', ratio: '9:16' },
   ],
   why: [
    { title: 'The building, true to the drawings', body: 'Floors, rooms and details from the architect’s layouts.' },
    { title: 'Every room in its place', body: 'The plan, level by level, with the films and stills of each space.' },
    { title: 'Scroll-driven films', body: 'The page moves through the project as the buyer scrolls.' },
    { title: 'The place on the map', body: 'Real roads to every landmark, in minutes.' },
    { title: 'Made by hand', body: 'Directed and approved step by step with you.' },
   ],
   note: 'Shown with Banana Island Villa, Lagos.', all: 'See the full project page',
  },
 },
 styles: {
  title: 'Every home in its own design style', lede: 'Each apartment gets one curated interior style; every room is a variation of it.',
  region: 'Design styles', prev: 'Previous style', next: 'Next style', goTo: name => `Show ${name}`, chips: 'Choose a style', all: 'All styles', cta: 'See the full style library',
  pageTitle: 'The style library', pageLede: 'Nineteen curated interior styles. Pick one for a project and every room, from the living room to the bath, is designed as a variation of it.',
  back: 'Back to residence.tech', count: n => `${n} styles`, tone: 'Tone', temperature: 'Temperature', any: 'All',
  values: { light: 'Light', mid: 'Mid', dark: 'Dark' }, temps: { warm: 'Warm', neutral: 'Neutral', cool: 'Cool' },
  open: name => `Open ${name}`, close: 'Close', empty: 'No style matches these filters.', palette: 'Palette',
  rooms: { living: 'Living room', kitchen: 'Kitchen', master: 'Bedroom', bath: 'Bathroom' },
  roomAlt: (room, name) => `${room} in the ${name} style`, roomNav: room => `Show the ${room.toLowerCase()}`,
 },
 projects: {
  title: 'Made with residence.tech',
  lede: 'Real projects, each made from its floor plans. Availability is sample data.',
  newTab: 'opens in a new tab',
  more: 'Show more projects',
  garden: { kind: 'Garden apartment, Tel Aviv', name: 'Tzemach Hammerman · Weizmann 97', company: 'Tzemach Hammerman, Azrieli Group', body: 'A ground-floor home with its own garden: through the living room, out onto the deck and the lawn, and into every room.', cta: 'Open Weizmann 97' },
  daycare: { kind: 'Public building · Kalkalit Lod', name: 'Rehabilitative day care · Lod', body: 'A six-class day care for children 0–3, shown to operators bidding in the tender: turn the building, open a class, watch the film.', cta: 'Open the Lod day care' },
  tower: { kind: 'Rehabilitation, Porto', name: 'Rua da Lapa', body: 'A 15-home rehabilitation to turn all the way round. Pick any home on it, and step inside.', cta: 'Open Rua da Lapa' },
  salesGallery: { kind: 'New development', name: 'Hurgin 29, Ramat Gan', body: 'Turn the building, see which homes are for sale, open any one.', cta: 'Open Hurgin 29' },
  openHouse: { kind: 'Single apartment', name: 'Mozir 8', body: 'One apartment with a website of its own: film, rooms and 3D.', cta: 'Visit Mozir 8' },
  penthouse: { kind: 'Luxury home', name: 'A.f.k Penthouse', body: 'A penthouse found on its tower, in the project’s own look.', cta: 'Open the penthouse' },
  boutique: { kind: 'Boutique building', name: 'N°8 KLEE', body: 'Three homes to step into, a garden duplex floor by floor.', cta: 'Open N°8 KLEE' },
  heritage: { kind: 'Historic building, Lisbon', name: 'Borges 15', body: 'A Lapa house rebuilt from its plans, with a duplex to walk through.', cta: 'Open Borges 15' },
  interior: { kind: 'Interior design, Tel Aviv', name: 'Hayarkon', body: 'A gallery home in teak, limestone and one blue, room by room and material by material.', cta: 'Open Hayarkon' },
  villa: { kind: 'Signature · Villa, Lagos', name: 'Banana Island Villa', body: 'A whole villa told in luxury: a scroll-driven opening, a 100 s film and every room on its plan.', cta: 'Open Banana Island Villa' },
  furniture: { kind: 'Furniture maker, Cancún', name: 'Studio ORYX', body: 'Ten hand-made pieces placed in one bedroom from its plan, with a film of the room.', cta: 'Open Studio ORYX' },
 },
 footer: { line: 'residence.tech by KNBL', contact: 'info@residence.tech', whatsapp: 'Chat on WhatsApp', whatsappText: 'Hi, I saw residence.tech and I’d like to talk about a project.' },
 thanks: {
  kicker: 'Request received',
  title: 'Thank you. We’ve got your details.',
  body: email => email ? `We’ve sent a confirmation to ${email}. Our team will review your request and be in touch within one business day.` : 'Our team will review your request and be in touch within one business day.',
  next: 'Meanwhile, see what a finished project looks like.',
  home: 'Back to residence.tech',
  projects: 'See the projects',
 },
};

const he: LandingCopy = {
 nav: { projects: 'פרויקטים', trial: 'בואו נדבר' },
 pillars: [
  { name: 'שיווק', title: 'שנבנה סביב הקונים שלכם.', short: 'שנים של ניסיון בבניית אסטרטגיות שיווק ומסעות לקוח למותגים מובילים.',
   points: [['story', 'סיפור לכל פרויקט', 'רעיון אחד מוביל את הסרט, את ההדמיות ואת האתר.'], ['camera', 'בבימוי קולנועי', 'מצלמה, אור וקצב מתוכננים שוט אחר שוט.'], ['share', 'נוצר כדי שישתפו', 'תוכן שעוצרים בשבילו, לוחצים עליו ושולחים הלאה.']] },
  { name: 'טכנולוגיה', title: 'שהופכת תוכנית לבית.', short: 'טכנולוגיה מתקדמת. הבנה של הקונים. דאטה חכם.', text: 'אנחנו עובדים ישירות מהקבצים של האדריכל. מה שהקונה רואה הוא מה שייבנה.',
   points: [['plan', 'נאמן לתוכנית', 'הקירות, החלונות והנוף מגיעים מהשרטוטים.'], ['fast', 'מהיר', 'כל דירה מוכנה מהר ובדיוק.'], ['real', 'פוטוריאליסטי', 'נראה כמו שייראה במציאות.']] },
  { name: 'מומחיות', title: 'שרואים בכל תמונה.', short: 'ידע אדריכלי עמוק, מהשרטוט הטכני ועד הפרט הקטן ביותר.',
   points: [['architect', 'אדריכלים ומעצבים', 'מי שמתכננים בתים מעצבים כל חדר.'], ['plan', 'קוראים שרטוטים', 'אנחנו קוראים את התוכניות הטכניות כמו אדריכלים.'], ['interior', 'עיצוב פנים ברמה הגבוהה ביותר', 'חדרים שראויים לשער של מגזין, פריט אחר פריט.']] },
 ],
 compare: { plan: 'התוכנית', home: 'הבית', label: 'מעבר בין התוכנית לבית המוכן' },
 hero: {
  title: ['אנחנו הופכים פרויקטי נדל״ן לחוויות דיגיטליות', 'שמוכרות.'],
  sub: 'בזכות שלושה כוחות־על שלעיתים רחוקות נפגשים.',
  cta: 'בואו נתחיל',
  watch: 'צפו בסרטון',
  play: 'צפו בסרטון',
  filmLabel: 'residence.tech בדקה אחת',
  chapters: 'מעבר לחלק בסרט',
 },
 process: {
  title: 'איך זה עובד?',
  replay: 'שוב',
  step1: { title: 'מספרים לנו על הפרויקט ושולחים תוכניות דירה', body: '', file: 'apartment-1-plan.pdf', uploading: 'מעלים', uploaded: 'הועלה', planAlt: 'תוכנית האדריכל של דירת שני חדרים' },
  engine: { label: 'residence.tech', note: '' },
  step2: { title: 'מקבלים אתר פרויקט מושלם עם כל מה שצריך כדי למכור', body: '' },
  icons: { film: 'סיור וידאו לכל דירה', model: 'הדמיות 3D מעוצבות', images: 'תוצרים להורדה לסושיאל', building: 'תצוגת בניין בתלת־\u2060מימד', site: 'סרט ממותג לכל הפרויקט', languages: 'עמודים בכל שפה' },
  details: { film: 'באיכות מטורפת ועם סאונד', model: 'אינטראקטיבית וריאליסטית', images: 'לכל חדר בנפרד ולכל הדירה', building: 'עם דירות שנמכרו וכאלה שעוד לא', site: 'להיכנס לאווירה ולדמיין את העתיד', languages: 'עבור כל קהל יעד' },
  link: 'residence.tech/klee-8/apt-1', share: 'שיתוף',
 },
 package: {
  title: 'טעימה מהתוצרים שתקבלו באתר הפרויקט',
  lede: '',
  example: 'בדוגמה: הברון הירש 1-3-5, תל אביב — דירה 28 (טיפוס E), ושלושת הבניינים בצילומי רחפן של המגרש.',
  items: {
   film: { title: 'סרטון סיור בדירה', body: 'כולל סאונד ומראה מקום של היכן נמצאים בדירה בכל רגע.' },
   model: { title: 'תוכנית בתלת־\u2060מימד', body: 'מודל 3D שהרוכש יכול לסובב ולהגדיל כדי לקבל המחשה מדוייקת של החלל' },
   images: { title: 'הדמיות פוטוריאליסטיות', body: 'כל חדר מקבל תמונה שתעזור לרוכש לדמיין את הבית הבא שלו.' },
   building: { title: 'הבניין ב־360°', body: 'מסובבים את כל הפרויקט, בתוך צילומי רחפן אמיתיים של המגרש.' },
   site: { title: 'עמוד מכירה', body: 'סרטון, תוכנית, הדמיות ותלת־\u2060מימד בקישור אחד, בכל טלפון.' },
   languages: { title: 'בכל שפה שמוכרים בה', body: 'עברית, אנגלית, פורטוגזית ועוד.' },
   brand: { title: 'סרט ממותג לכל הפרויקט', body: 'סרט קולנועי לכל הפרויקט: הגעה, דירות, נופים ושירותים, מוכן להשקה ולמודעות.' },
  },
  spinNote: '360°',
  forSale: 'למכירה', sold: 'נמכר',
  languages: [
   { tag: 'עב', text: 'שלושה חדרים, יחידת הורים ומרפסת מערבית לשקיעות.' },
   { tag: 'EN', text: 'Three rooms, an en-suite and a west balcony for sunsets.' },
   { tag: 'PT', text: 'T2 com suite e varanda a poente, para o pôr do sol.' },
  ],
 },
 form: {
  title: 'מוכנים להפוך את הפרויקט שלכם לחווייה שבאמת מוכרת?',
  lede: 'השאירו פרטים.\nנחזור אליכם במהירות, נבין את הצרכים שלכם ונבנה לפרויקט שלכם חוויית מכירה מדויקת.',
  points: ['מענה מהיר', 'מותאם לפרויקט שלכם', 'מחיר משתלם'],
  jobTitle: 'תפקיד', company: 'חברה', more: 'פרטים נוספים (לא חובה)', role: 'אני…', country: 'מדינה', website: 'אתר או לינקדאין',
  roles: [['developer', 'יזם'], ['agent', 'מתווך'], ['architect', 'אדריכל / מעצב'], ['investor', 'משקיע'], ['other', 'אחר']],
  name: 'שם', email: 'אימייל', phone: 'טלפון', description: 'על הפרויקט', descriptionHint: 'כתובת, מספר דירות, כל מה שכדאי שנדע',
  plan: 'תוכנית דירה', planHint: 'PDF‏, JPG‏, PNG או WebP, עד 25MB', planChoose: 'גררו קובץ לכאן או בחרו קובץ', planReplace: 'החלפה', planRemove: 'הסרה',
  submit: 'בואו נדבר', sending: 'שולחים…', uploading: 'מעלים את התוכנית', required: 'שדה חובה',
  doneTitle: 'תודה, הפרטים שלכם התקבלו',
  done: email => `שלחנו אישור ל־${email}. נחזור אליכם בקרוב.`,
  again: 'שליחת פנייה נוספת',
  errors: {
   email: 'הזינו כתובת אימייל, למשל name@company.com.',
   type: 'סוג הקובץ לא נתמך. השתמשו ב־PDF‏, JPG‏, PNG או WebP.',
   size: 'הקובץ גדול מ־25MB. שלחו גרסה קטנה יותר של התוכנית.',
   rate: 'יותר מדי בקשות מהחיבור הזה. נסו שוב בעוד שעה, או כתבו ל־info@residence.tech.',
   upload: 'התוכנית לא עלתה. בדקו את החיבור ונסו שוב.',
   server: 'משהו השתבש אצלנו. נסו שוב, או כתבו ל־info@residence.tech.',
  },
  privacy: 'נשתמש בפרטים רק כדי לענות לפנייה הזו.',
  newsletter: 'אשמח להתעדכן בפרויקטים חדשים, דמואים וחידושים מ־residence.tech.',
 },
 films: {
  title: ['היילייטס', 'לדירה'],
  sub: 'כל מה שצריך כדי לקדם דירה אחת, בנוי להמרה. בחרו את הסגנון שמתאים לכם.',
  getTitle: 'מה מקבלים',
  get: [
   { name: 'הסרט', spec: '46 שנ׳ · 16:9', use: 'דף הדירה, YouTube, מסך משרד המכירות', ratio: '16:9' },
   { name: 'גרסה קצרה', spec: '20 שנ׳ · 16:9', use: 'מודעות, פורטלים, WhatsApp', ratio: '16:9' },
   { name: 'גרסה לטלפון', spec: '20 שנ׳ · 9:16', use: 'Reels‏, TikTok‏, Stories', ratio: '9:16' },
  ],
  whyTitle: 'למה זה מוכר',
  why: [
   { title: 'סגנון שמתאים לקונה', body: 'שלושה סגנונות בבימוי: תמונה, טיפוגרפיה, תנועה ומוזיקה.' },
   { title: 'נאמן לתוכנית הדירה', body: 'כל חדר לפי שרטוט האדריכל, השטחים מדודים.' },
   { title: 'התוכנית על המסך', body: 'הקונים תמיד יודעים באיזה חדר הם נמצאים.' },
   { title: 'השכונה האמיתית', body: 'מסלולי הליכה לים, לפארקים ולבתי הספר.' },
   { title: 'מוזיקה מקורית', body: 'פסקול אחד, שנכתב לסרט.' },
  ],
  share: 'העתקת קישור', copied: 'הקישור הועתק', open: name => `לעמוד בסגנון ${name}`, show: name => `הצגת ${name}`, newTab: 'נפתח בכרטיסייה חדשה',
  region: 'סגנונות הסרט', prev: 'הסגנון הקודם', next: 'הסגנון הבא', all: 'לעמוד הדירה המלא',
  note: 'מוצג עם Alma Bay · דירה 01.',
  sig: {
   name: 'Signature', tagline: 'פרויקט שלם, מסופר ביוקרה', open: 'לעמוד Signature',
   get: [
    { name: 'אתר הפרויקט', spec: 'פתיחה בגלילה · סרט · חדרים', use: 'אתר פרטי לפרויקט, מוכן לשיתוף', ratio: '16:9' },
    { name: 'סרט הפרויקט', spec: '100 שנ׳ · 16:9', use: 'השקה, משרד מכירות, YouTube', ratio: '16:9' },
    { name: 'עמוד הנייד', spec: 'וידג׳טים בגלילה · 9:16', use: 'WhatsApp, סטוריז, קונים בדרכים', ratio: '9:16' },
   ],
   why: [
    { title: 'הבניין לפי השרטוטים', body: 'קומות, חדרים ופרטים מתוכניות האדריכל.' },
    { title: 'כל חדר במקומו', body: 'התוכנית קומה אחר קומה, עם הסרטים והתמונות של כל חלל.' },
    { title: 'סרטים שזזים בגלילה', body: 'העמוד עובר דרך הפרויקט בזמן שהקונה גולל.' },
    { title: 'המקום על המפה', body: 'דרכים אמיתיות לכל נקודת ציון, בדקות.' },
    { title: 'עבודת יד', body: 'בבימוי ובאישור שלכם, שלב אחר שלב.' },
   ],
   note: 'מוצג עם Banana Island Villa, לגוס.', all: 'לעמוד הפרויקט המלא',
  },
 },
 styles: {
  title: 'לכל בית סגנון עיצוב משלו', lede: 'כל דירה מקבלת סגנון פנים אחד נבחר, וכל חדר הוא וריאציה שלו.',
  region: 'סגנונות עיצוב', prev: 'הסגנון הקודם', next: 'הסגנון הבא', goTo: name => `הצגת ${name}`, chips: 'בחירת סגנון', all: 'כל הסגנונות', cta: 'לספריית הסגנונות המלאה',
  pageTitle: 'ספריית עיצוב פנים', pageLede: '19 סגנונות עיצוביים לבחירה עבור כל חלל בפרויקט',
  back: 'חזרה ל־residence.tech', count: n => `${n} סגנונות`, tone: 'גוון', temperature: 'טמפרטורה', any: 'הכול',
  values: { light: 'בהיר', mid: 'בינוני', dark: 'כהה' }, temps: { warm: 'חם', neutral: 'ניטרלי', cool: 'קר' },
  open: name => `פתיחת ${name}`, close: 'סגירה', empty: 'אין סגנון שמתאים למסננים האלה.', palette: 'פלטה',
  rooms: { living: 'סלון', kitchen: 'מטבח', master: 'חדר שינה', bath: 'חדר רחצה' },
  roomAlt: (room, name) => `${room} בסגנון ${name}`, roomNav: room => `הצגת ${room}`,
 },
 projects: {
  title: 'נוצר עם residence.tech',
  lede: 'פרויקטים אמיתיים, כל אחד נבנה מהתוכניות שלו. הזמינות היא לדוגמה.',
  newTab: 'נפתח בכרטיסייה חדשה',
  more: 'לפרויקטים נוספים',
  garden: { kind: 'דירת גן, תל אביב', name: 'צמח המרמן · ויצמן 97', company: 'צמח המרמן מקבוצת עזריאלי', body: 'דירת קרקע עם גינה משלה: דרך הסלון, החוצה אל הדק והדשא, ולכל אחד מהחדרים.', cta: 'לוויצמן 97' },
  daycare: { kind: 'מבנה ציבור · כלכלית לוד', name: 'מעון יום שיקומי · לוד', body: 'מעון יום של שש כיתות לגילאי 0–3, למפעילים במכרז: מסובבים את המבנה, פותחים כיתה וצופים בסרט.', cta: 'למעון היום בלוד' },
  tower: { kind: 'שיקום בניין, פורטו', name: 'Rua da Lapa', body: 'שיקום של 15 דירות שמסובבים סביב סביב. בוחרים כל דירה ונכנסים פנימה.', cta: 'ל־Rua da Lapa' },
  salesGallery: { kind: 'פרויקט חדש', name: 'חורגין 29, רמת גן', body: 'מסובבים את הבניין, רואים מה למכירה, פותחים כל דירה.', cta: 'לחורגין 29' },
  openHouse: { kind: 'דירה אחת', name: 'מוזיר 8', body: 'דירה אחת עם אתר משלה: סרטון, חדרים ותלת־\u2060מימד.', cta: 'למוזיר 8' },
  penthouse: { kind: 'דירת יוקרה', name: 'הפנטהאוז ב־A.f.k', body: 'פנטהאוז שמוצאים על המגדל שלו, בעיצוב הפרויקט.', cta: 'לפנטהאוז' },
  boutique: { kind: 'בניין בוטיק', name: 'N°8 KLEE', body: 'שלוש דירות להיכנס אליהן, ודופלקס גן קומה אחר קומה.', cta: 'ל־N°8 KLEE' },
  heritage: { kind: 'בניין היסטורי, ליסבון', name: 'Borges 15', body: 'בית בלאפה שנבנה מחדש מהתוכניות, עם דופלקס לסיור.', cta: 'לבורז׳ש 15' },
  interior: { kind: 'עיצוב פנים, תל אביב', name: 'הירקון', body: 'בית גלריה בטיק, אבן גיר וכחול אחד, חדר אחר חדר וחומר אחר חומר.', cta: 'להירקון' },
  villa: { kind: 'Signature · וילה, לגוס', name: 'Banana Island Villa', body: 'וילה שלמה, מסופרת ביוקרה: פתיחה בגלילה, סרט של 100 שניות וכל חדר בתוכנית שלו.', cta: 'ל־Banana Island Villa' },
  furniture: { kind: 'יצרן רהיטים, קנקון', name: 'Studio ORYX', body: 'עשרה רהיטים בעבודת יד, מוצבים בחדר שינה אחד לפי התוכנית, עם סרטון של החדר.', cta: 'ל־Studio ORYX' },
 },
 footer: { line: 'residence.tech by KNBL', contact: 'info@residence.tech', whatsapp: 'דברו איתנו בוואטסאפ', whatsappText: 'היי, ראיתי את residence.tech ואשמח לדבר על פרויקט.' },
 thanks: {
  kicker: 'הבקשה התקבלה',
  title: 'תודה! הפרטים שלכם אצלנו.',
  body: email => email ? `שלחנו אישור ל־${email}. הצוות שלנו יעבור על הפנייה ויחזור אליכם תוך יום עבודה.` : 'הצוות שלנו יעבור על הפנייה ויחזור אליכם תוך יום עבודה.',
  next: 'בינתיים, אפשר לראות איך נראה פרויקט מוכן.',
  home: 'חזרה ל־residence.tech',
  projects: 'לפרויקטים',
 },
};

export const copy: Record<Lang, LandingCopy> = { en, he, pt: en, el: en, es: en };  // the landing offers Hebrew, not Portuguese (lib/i18n LANG_PAGES)
