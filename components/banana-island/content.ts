// Banana Island Villa, Lagos (RESID-51, Signature). Everything the page says, with where each fact comes from.
// Sources (office box, ~/Reposatories/apt3d/data/projects/Nigeria-Lagoon-Villa):
//   SHEETS = source/villa/final-plan-A101-A103.pdf (Davinci): A101 ground 620 m², A102 first 480 m² (sheet titles), room areas
//   BIO    = villa/apartment.yaml (address, pin 6.452009, 3.460847, the lagoon on the east, 16 × 5 m pool, 540 m² outdoor)
//   PLAN   = villa/motion/r1/content-plan.md (verified areas, admin naming: entrance level = "1st floor", upper = "2nd floor")
// TODO marks an open question for the admin: never fill one in without a source.
// STRUCTURE ONLY (admin 2026-12-03): three scrolling widgets are placeholders; the film is the final cut (12-03).
export const MEDIA = '/projects/banana-island-villa';

// open questions live as TODO comments in the components (downloads, enquiry)

export const PROJECT = {
 name: 'Banana Island Villa',
 place: 'Banana Island · Lagos',
 address: 'Banana Island, Ikoyi, Lagos, Nigeria',      // BIO identity.address
 architects: 'Davinci',                                // SHEETS title blocks; credited as "Architecture by" + logo on the hero's end set (admin 12-03)
 line: 'A private villa on the Lagos Lagoon, built around a garden open to the sky.',   // BIO concept, shortened
} as const;

// The villa in figures (icon, value, label). Per floor, never a total (admin 12-03: no "1,100 m²"): SHEETS titles A101 / A102.
export const FACTS: [string, string, string][] = [['floor1', '620 m²', '1st floor'], ['floor2', '480 m²', '2nd floor'], ['sun', '540 m²', 'Outdoor area'], ['pool', '16 × 5 m', 'Pool']];
// Scroll widgets (admin naming 12-03): Scrolling-1 = the hero (Hero.tsx), Scrolling-2 = the flight into the master suite
// (SuiteScroll.tsx), Scrolling-3 = the pool terrace with the downloads and the enquiry (PoolScroll.tsx).
