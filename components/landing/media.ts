// Films load straight from the bucket, not through the site's rewrite: Vercel's CDN caches a partial (Range)
// answer and then serves those bytes to every other request, which leaves a film unplayable.
const BUCKET = 'https://storage.googleapis.com/knbl-sma/apt3d/site';
export const film = (path: string) => `${BUCKET}${path}`;
// A landing film that may not be in the bucket yet: `next dev` serves the local copy in public/ (else the dev rewrite
// fetches it from the bucket); a build always uses the bucket.
export const landingFilm = (path: string) => process.env.NODE_ENV === 'development' ? path : film(path);
