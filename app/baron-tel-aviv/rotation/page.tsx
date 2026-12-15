import type { Metadata } from 'next';
import RotationViewer from '@/components/baron/RotationViewer';

// Unlisted, like /baron-tel-aviv: not indexed, not linked. A full drag-to-turn of the building in the drone photos (RESID-81).
export const metadata: Metadata = {
 title: 'BARON Tel Aviv · 360° turn',
 robots: { index: false, follow: false, nocache: true },
};

export default function Page() { return <RotationViewer />; }
