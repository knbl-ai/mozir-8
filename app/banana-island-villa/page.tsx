import type { Metadata } from 'next';
import ScrollPreload from '@/components/films/ScrollPreload';
import VillaSite from '@/components/banana-island/VillaSite';
// Signature (luxury) package, RESID-51. In development: unlisted, not linked from anywhere, not indexed.
export const metadata: Metadata = {
 title: 'Banana Island Villa · Lagos',
 description: 'Banana Island Villa on the Lagos Lagoon: a two-floor private villa, room by room.',
 robots: { index: false, follow: false },
};
export default function Page() {
 return <><ScrollPreload wide={['villa-intro', '/projects/banana-island-villa/intro/v2/hd/0001.webp', '/projects/banana-island-villa/intro/manifest.json']}
  upright={['villa-intro-m916', '/projects/banana-island-villa/intro/m916/v1/md/0001.webp', '/projects/banana-island-villa/intro/manifest.m916.json']} /><VillaSite /></>;
}
