import type { Metadata } from 'next';
import SignatureSite from '@/components/signature/SignatureSite';
// Landmark, the luxury version of the landing (RESID-59; its code and media folders keep the working name "signature"): Signature template, three scroll films, one per pillar
// (Creative · Technology · Knowledge). Unlisted, not indexed.
export const metadata: Metadata = {
 title: 'residence.tech · Landmark',
 description: 'Films, measured visuals and sales pages for landmark residences.',
 robots: { index: false, follow: false },
 // the card shown when the link is shared; messengers keep it for long, so a new picture needs a new file name
 openGraph: {
  type: 'website', siteName: 'residence.tech', url: 'https://prime.residence.tech/',
  title: 'Bringing luxury real estate to life', description: 'Films, measured visuals and sales pages for landmark residences.',
  images: [{ url: '/projects/signature/share/landmark-2.jpg', width: 1200, height: 630, alt: 'An island city in the shape of the residence.tech mark' }],
 },
 twitter: { card: 'summary_large_image' },
};
// the opening film's lists, asked for with the page itself instead of one after the other once the scripts run
const LISTS = [['(min-aspect-ratio: 1001/1000)', 'intro'], ['(max-aspect-ratio: 1/1)', 'intro-m916']];
export default function Page() {
 return <>{LISTS.flatMap(([media, dir]) => [`${dir}/manifest.json`, `scroll-v1/${dir}/film.json`].map(f => <link key={f} rel="preload" as="fetch" crossOrigin="anonymous" media={media} href={`/projects/signature/${f}`} />))}<SignatureSite /></>;
}
