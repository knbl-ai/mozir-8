import type { LeadSource } from '@/lib/lead-sources';
// /landmark: all copy in one place.
export const MEDIA = '/projects/signature';

// Scroll 1 · The island. Times are seconds of the film (one second of scroll = one second of picture). Film v2 = one 31 s take (S1c).
export const INTRO = {
 start: { title: ['Bringing luxury', 'real estate to life'] },   // over the island on the first frame; drawn from outlines.ts, so new words need new outlines there
 gives: ['Project film', 'Walkthroughs', 'Social cuts', 'Photoreal images', 'Interactive 3D', 'Sales page'],   // under the island: what we deliver
 // from/to: seconds of the film. ink = forest letters (bright sunset sky); without it the letters are pearl
 captions: [
  { id: 'c1', from: 8, to: 10.2, title: ['In its natural environment.'], text: 'With its sea, its skyline and its light.' },      // the marina's open water
  { id: 'c2', from: 10.8, to: 13.2, title: ['Visuals that', 'stop the scroll.'], text: 'Made to be watched, shared and remembered.' },   // the water before the quay
  { id: 'c3', from: 17.7, to: 20, title: ['Any', 'complexity.'], text: 'A villa, a tower or a whole island.', ink: true },              // the bright sky right of the tower
  { id: 'c4', from: 21.7, to: 24.4, title: ['Made', 'to sell.'], text: 'For your sales and marketing teams.' },                        // the sky right of the building
 ] as { id: string; from: number; to: number; title: string[]; text: string; ink?: boolean }[],
 hero: { pillars: ['Marketing', 'Technology', 'Expertise'], secondary: 'See how we work' },
};

// One message per section, always built the same way: the pillar's name + what it does for the project, three points with icons,
// then the picture that proves it (film / blueprint scroll / furnishing scroll), then what the client gets from it.
export const CREATIVE = {
 name: 'Marketing', title: 'built around your buyer.',
 text: 'Years of experience shaping marketing strategies and customer journeys for major brands.',
 points: [['story', 'A story for every project', 'One concept leads the film, the images and the page.'], ['camera', 'Directed like cinema', 'Camera, light and pace are planned shot by shot.'], ['share', 'Made to be shared', 'Content people stop for, click and send on.']],
} as const;
export const FORMATS = {
 title: 'One idea, cut for every place it sells.',
 address: 'residence.tech/your-project', pageTitle: 'Your project',   // inside the small browser window
 items: [
  { key: 'film', name: 'Project film', use: 'Launch, website, sales office', alt: 'The tower’s façade with an open living room' },
  { key: 'phone', name: 'Vertical cut', use: 'Stories, reels, ads', alt: 'The round tower by the sea at sunset' },
  { key: 'image', name: 'Photoreal images', use: 'Brochure, press, portals', alt: 'A living room over the bay' },
  { key: 'page', name: 'Sales page', use: 'One link, on any phone', alt: 'A project’s sales page in a browser window' },
 ],
} as const;
// The campaign film. note = a line under it, normally empty.
export const FILM = {
 label: 'The campaign film', note: '',
 chapters: [{ name: 'Marketing', at: 3 }, { name: 'Technology', at: 21 }, { name: 'Expertise', at: 41.3 }],      // seconds of the film
 speech: [[0.30, 3.89], [4.30, 12.62], [13.30, 18.53], [21.80, 26.73], [28.60, 31.18], [33.80, 39.45], [42.10, 50.48], [52.60, 58.45]] as [number, number][],      // when the narrator speaks (film-v2/voice.mp4)
};
// Scroll 2's first frame (the film is not made yet)
export const PLAN = { eyebrow: 'Technology', title: 'It starts with the architect’s plan.', note: 'First frame of Scroll 2 · the camera will drop to the door, walk in towards the terrace, and the drawing becomes the home' };
// Titles over Scroll 2 (PlanPreview). from/to = seconds of its 30 s film: 0–17 the drawing, 17–30 the home; the last one stays.
export const PLAN_TITLES = [
 // one sentence, told in three steps
 // fill = the seconds in which the empty letters fill. The letters are drawn from outlines.ts, so new words need new outlines there
 { id: 'p1', from: 11.7, to: 14.3, title: ['The precision of your floor plan.'], fill: [12.1, 13.4] },    // on the floor before the doors
 { id: 'p2', from: 16.9, to: 21.6, title: ['Transformed into', 'visuals.'], fill: [17.3, 18.9], white: [18.8, 19.5] },   // orange on the drawing, white once the floor behind it is real wood
 { id: 'p3', from: 26.9, to: 99, title: ['That feel real.'], fill: [28, 29.7] },                          // in the sky over the terrace
] as { id: string; from: number; to: number; title: string[]; fill: [number, number]; white?: [number, number] }[];
export const TECHNOLOGY = {
 name: 'Technology', title: 'that turns a plan into a home.',
 text: 'We build on the architect’s files. What a buyer sees is what will be built.',
 points: [['plan', 'True to the plan', 'Walls, windows and views come from the drawings.'], ['fast', 'Fast', 'Every apartment is made quickly and precisely.'], ['real', 'Photoreal', 'It looks the way it will look in reality.']],
} as const;
export const SELECTOR = { title: 'Choose a home. Step inside.', text: 'Buyers pick an apartment on the building itself, then walk into its rooms.' };
// Scroll 3 · the room furnishes itself. Times are seconds of the film (10 s). b1 lies on the closed, glowing curtain while the
// room fills; b2 in the band of sky under the brass mobile once the curtains are open.
// Scroll 3: the campaign film's own words. Seconds are of the furnishing film (9.8 s; the held room runs on to about 12).
export const BUILD = {
 captions: [
  { id: 'b1', from: .25, to: 3.2, lines: ['Years in architecture', 'and interior design.'], text: 'Created by professionals' },
  { id: 'b2', from: 3.5, to: 6.25, lines: ['We know what works.', 'We know what sells.'], text: 'Every piece chosen with a reason' },
  { id: 'b3', from: 8.1, to: 99, lines: ['And what makes buyers say yes.'], text: '' },
 ],
 /** why a piece stands where it does; at = its place on the 1920 x 1080 picture */
 reasons: [
  { at: [470, 850], from: 3.65, text: 'Brings people together' },
  { at: [930, 868], from: 4.25, text: 'Draws the eye to the centre' },
  { at: [1500, 925], from: 5.2, text: 'Invites you to slow down' },
 ] as { at: [number, number]; from: number; text: string }[],
 buyer: [['see', 'They see it'], ['want', 'They want it'], ['yes', 'They say yes']] as ['see' | 'want' | 'yes', string][],
};
export const KNOWLEDGE = {
 name: 'Expertise', title: 'behind every image.',
 text: 'Deep architectural knowledge, from technical blueprints to the finest details.',
 points: [['architect', 'Architects and designers', 'People who design homes compose every room.'], ['plan', 'Fluent in blueprints', 'We read your technical drawings the way an architect does.'], ['interior', 'Interior excellence', 'Rooms worthy of a magazine cover, piece by piece.']],
} as const;
export const ENQUIRY = { title: 'Bring your vision to life', text: 'Leave your details. We’ll get back to you fast.' };   // reply promise as on the landing

export const LEAD_SOURCE: LeadSource = 'landmark';   // the tag of this page's leads in the sheet
