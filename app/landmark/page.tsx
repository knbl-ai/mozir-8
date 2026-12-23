import type { Metadata } from 'next';
import SignatureSite from '@/components/signature/SignatureSite';
// Landmark, the luxury version of the landing (RESID-59; its code and media folders keep the working name "signature"): Signature template, three scroll films, one per pillar
// (Creative · Technology · Knowledge). Unlisted, not indexed.
export const metadata: Metadata = {
 title: 'residence.tech · Landmark',
 description: 'Films, measured visuals and sales pages for landmark residences.',
 robots: { index: false, follow: false },
};
export default function Page() { return <SignatureSite />; }
