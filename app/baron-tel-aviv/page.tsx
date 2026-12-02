import type { Metadata } from 'next';
import localFont from 'next/font/local';
import BaronSite from '@/components/baron/BaronSite';

// Brand type: the developer's BARON wordmark is a wide geometric sans, so the page sets Archivo on its expanded width
// for display and its normal width for text; Hebrew in Heebo. Self-hosted (OFL, Google Fonts' woff2): next/font/google
// fetches at build time and has failed there (see app/lod-daycare/page.tsx).
const archivo = localFont({ variable: '--baron-la', display: 'swap', src: [{ path: './fonts/archivo-latin.woff2', weight: '100 900', style: 'normal' }],
 declarations: [{ prop: 'font-stretch', value: '62% 125%' }] });
const heebo = localFont({ variable: '--baron-he', display: 'swap', adjustFontFallback: false, declarations: [{ prop: 'unicode-range', value: 'U+0307-0308, U+0590-05FF, U+200C-2010, U+20AA, U+25CC, U+FB1D-FB4F' }],
 src: [{ path: './fonts/heebo-hebrew.woff2', weight: '100 900', style: 'normal' }] });

// Unlisted until the developer approves it: not on / or /projects, not indexed.
export const metadata: Metadata = {
 title: 'BARON Tel Aviv · HaBaron Hirsh 1-3-5',
 description: 'Three buildings on HaBaron Hirsh Street, Ramat Aviv Alef, Tel Aviv: choose a building, turn it and choose a home.',
 robots: { index: false, follow: false, nocache: true },
 openGraph: { title: 'BARON Tel Aviv', description: 'A floral island in the heart of Tel Aviv: BARON, a distinctive residential complex on HaBaron Hirsh Street in Ramat Aviv.', images: ['/projects/habaron-hirsh-1-3-5/hero2/hero.webp'] },
};

export default function Page() {
 return <div className={`${heebo.variable} ${archivo.variable}`} style={{ '--baron-font': 'var(--baron-he), var(--baron-la), system-ui, sans-serif' } as React.CSSProperties}><BaronSite /></div>;
}
