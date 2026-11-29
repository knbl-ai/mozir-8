import type { Metadata } from 'next';

// Embeds the Olin360 virtual tour. Unlisted: not on / or /projects, not indexed.
const TOUR = 'https://briga-glilyam.olin360.com/';

export const metadata: Metadata = {
 title: 'Briga · Virtual tour',
 description: 'Interactive 360° virtual tour.',
 robots: { index: false, follow: false, nocache: true },
};

export default function Page() {
 return (
  <main style={{ display: 'flex', flexDirection: 'column', height: '100dvh', background: '#0b0b0c', color: '#fff', fontFamily: 'system-ui, sans-serif' }}>
   <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', fontSize: 14 }}>
    <span style={{ fontWeight: 600 }}>Briga · Virtual tour</span>
    <a href={TOUR} target="_blank" rel="noopener noreferrer" style={{ color: '#fff', opacity: 0.8, textDecoration: 'underline' }}>Open full screen ↗</a>
   </header>
   <iframe
    src={TOUR}
    title="Briga virtual tour"
    allow="fullscreen; xr-spatial-tracking; gyroscope; accelerometer; autoplay"
    allowFullScreen
    referrerPolicy="no-referrer-when-downgrade"
    style={{ flex: 1, width: '100%', border: 0 }}
   />
  </main>
 );
}
