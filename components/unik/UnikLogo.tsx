// The UNIK&PARK wordmark, redrawn from the developer's sales booklet: "UNIK" heavy and engraved with fine vertical
// lines, "&park" in a hairline lowercase under it, the city in a hairline Hebrew. Drawn in the text colour.
// variant 'full' = the booklet's stacked lockup; 'line' = one line for the compact bars.
import { useId } from 'react';

export default function UnikLogo({ variant = 'line', className, title = 'UNIK&PARK' }: { variant?: 'full' | 'line'; className?: string; title?: string }) {
 const id = useId().replace(/[^a-zA-Z0-9]/g, '');
 const la = 'var(--unik-la), Jost, Futura, system-ui, sans-serif', he = 'var(--unik-he), Heebo, system-ui, sans-serif';
 const engrave = <defs>
  <pattern id={`${id}p`} width="3.4" height="8" patternUnits="userSpaceOnUse"><rect width="2.5" height="8" fill="#fff" /></pattern>
  <mask id={`${id}m`}><rect x="-10" y="-10" width="700" height="260" fill={`url(#${id}p)`} /></mask>
 </defs>;
 if (variant === 'full') return <svg className={className} viewBox="0 0 250 196" role="img" aria-label={title} style={{ direction: 'ltr' }}>
  {engrave}
  <text x="0" y="86" fontFamily={la} fontWeight="800" fontSize="112" textLength="250" lengthAdjust="spacingAndGlyphs" fill="currentColor" mask={`url(#${id}m)`}>UNIK</text>
  <text x="2" y="152" fontFamily={la} fontWeight="200" fontSize="74" textLength="246" lengthAdjust="spacing" fill="currentColor">&amp;park</text>
  <text x="125" y="190" fontFamily={he} fontWeight="200" fontSize="25" textAnchor="middle" textLength="244" lengthAdjust="spacing" fill="currentColor" direction="rtl" unicodeBidi="plaintext">יהוד–מונוסון</text>
 </svg>;
 return <svg className={className} viewBox="0 0 226 44" role="img" aria-label={title} style={{ direction: 'ltr' }}>
  {engrave}
  <text x="0" y="36" fontFamily={la} fontWeight="800" fontSize="46" textLength="104" lengthAdjust="spacingAndGlyphs" fill="currentColor" mask={`url(#${id}m)`}>UNIK</text>
  <text x="112" y="36" fontFamily={la} fontWeight="200" fontSize="44" textLength="112" lengthAdjust="spacing" fill="currentColor">&amp;park</text>
 </svg>;
}
