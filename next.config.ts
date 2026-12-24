import type { NextConfig } from 'next';

// Binary media lives in GCS (gs://knbl-sma/apt3d/site/...), not in git. Vercel serves it through the rewrite in
// vercel.json; `next dev` gets the same rewrite here so a checkout without public/ media still works locally.
// Pages still pre-render at build time; the server output exists only for the landing form's API routes.
const MEDIA_ORIGIN = 'https://storage.googleapis.com/knbl-sma/apt3d/site';
const MEDIA = { source: '/:dir(projects|media|models|downloads|landing)/:file(.*\\.(?:webp|mp4|glb|exr|jpg|jpeg|png|zip|pdf|txt))', destination: `${MEDIA_ORIGIN}/:dir/:file` };
// prime.residence.tech opens the luxury page (/landmark) at its root; every other path is the same as on www.
const PRIME = { source: '/', has: [{ type: 'host' as const, value: 'prime.residence.tech' }], destination: '/landmark' };

// it lives on that address only: /landmark on the site's own domains leads there (previews and localhost still open it)
const LANDMARK = { source: '/landmark', has: [{ type: 'host' as const, value: '(?:www\\.|prime\\.)?residence\\.tech' }], destination: 'https://prime.residence.tech/', permanent: false };

const dev = process.env.NODE_ENV === 'development';
const config: NextConfig = {
  images: { unoptimized: true },
  // the office box's own names, so `next dev` there can be opened from the team's machines over Tailscale
  allowedDevOrigins: ['knbl-office', '100.126.132.9'],
  redirects: async () => [LANDMARK],
  rewrites: async () => ({ beforeFiles: [PRIME], afterFiles: [], fallback: dev ? [MEDIA] : [] }),
};
export default config;
