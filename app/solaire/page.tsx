import type { Metadata } from 'next';
import SolaireSite from '@/components/solaire/SolaireSite';
// Signature (luxury) package, second project. In development: unlisted, not linked from anywhere, not indexed.
export const metadata: Metadata = {
 title: 'Solaire Residence · Barbados',
 description: 'Solaire Residence on the west coast of Barbados: a two-bedroom suite of 143.1 m² open to the sea, room by room.',
 robots: { index: false, follow: false },
};
export default function Page() { return <SolaireSite />; }
