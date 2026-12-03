import type { Metadata } from 'next';
import VillaSite from '@/components/banana-island/VillaSite';
// Signature (luxury) package, RESID-51. In development: unlisted, not linked from anywhere, not indexed.
export const metadata: Metadata = {
 title: 'Banana Island Villa · Lagos',
 description: 'Banana Island Villa on the Lagos Lagoon: a two-floor private villa, room by room.',
 robots: { index: false, follow: false },
};
export default function Page() { return <VillaSite />; }
