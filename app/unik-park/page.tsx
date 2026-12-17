import type { Metadata } from 'next';
import localFont from 'next/font/local';
import UnikSite from '@/components/unik/UnikSite';

// Brand type, from the developer's wordmark (heavy geometric "UNIK" over a hairline "&park"): Jost carries both weights
// in one variable file; Hebrew in Heebo, light. Self-hosted (OFL, Google Fonts' woff2): next/font/google fetches at build
// time and has failed there (see app/lod-daycare/page.tsx).
const jost = localFont({ variable: '--unik-la', display: 'swap', src: [{ path: './fonts/jost-latin.woff2', weight: '100 900', style: 'normal' }] });
const heebo = localFont({ variable: '--unik-he', display: 'swap', adjustFontFallback: false, declarations: [{ prop: 'unicode-range', value: 'U+0307-0308, U+0590-05FF, U+200C-2010, U+20AA, U+25CC, U+FB1D-FB4F' }],
 src: [{ path: './fonts/heebo-hebrew.woff2', weight: '100 900', style: 'normal' }] });

// Unlisted until the developer approves it: not on / or /projects, not indexed.
export const metadata: Metadata = {
 title: 'UNIK&PARK · Yehud-Monosson',
 description: 'Two towers beside the park in the heart of Yehud: choose a tower, turn it and step into a home.',
 robots: { index: false, follow: false, nocache: true },
 openGraph: { title: 'UNIK&PARK', description: 'Family homes beside the park in the heart of Yehud, by Luzon Group.', images: ['/projects/unik-park/hero/desktop.webp'] },
};

export default function Page() {
 return <div className={`${heebo.variable} ${jost.variable}`} style={{ '--unik-font': 'var(--unik-he), var(--unik-la), system-ui, sans-serif' } as React.CSSProperties}><UnikSite /></div>;
}
