import type { Metadata } from 'next';
import ScrollPreload from '@/components/films/ScrollPreload';
import SolaireSite from '@/components/solaire/SolaireSite';
// Signature (luxury) package, second project. In development: unlisted, not linked from anywhere, not indexed.
export const metadata: Metadata = {
 title: 'Solaire Residence · Barbados',
 description: 'Solaire Residence on the west coast of Barbados: a two-bedroom suite of 143.1 m² open to the sea, room by room.',
 robots: { index: false, follow: false },
};
export default function Page() {
 return <><ScrollPreload wide={['solaire-intro', '/projects/solaire/intro/hd/0001.webp', '/projects/solaire/intro/manifest.json']}
  upright={['solaire-intro-m916', '/projects/solaire/intro/m916/v1/md/0001.webp', '/projects/solaire/intro/manifest.m916.json']} /><SolaireSite /></>;
}
