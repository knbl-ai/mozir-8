// The BARON project logo (the developer's lockup: BARON with the O raised over a bar, 1/3/5 on the left, HIRSH on the
// right, TEL AVIV below), drawn as vector strokes in the text colour so it works on the dark hero and the light pages.
// The bar under the O is in the page's orange (admin 12-12).
// `word` = the BARON word alone (header, bars); `full` = the whole lockup (footer).

const W = 17; // stroke: the logo's single line weight, at a cap height of 100

function Word() {
 return <g fill="none" stroke="currentColor" strokeWidth={W} strokeLinecap="butt" strokeLinejoin="miter" strokeMiterlimit={8}>
  {/* B */}
  <path d="M8.5 0V100" />
  <path d="M0 8.5H38a20.75 20.75 0 0 1 0 41.5H0" />
  <path d="M0 50H42a20.75 20.75 0 0 1 0 41.5H0" />
  {/* A */}
  <path d="M84 100L125 9L166 100" />
  <path d="M104 70H146" />
  {/* R */}
  <path d="M186.5 0V100" />
  <path d="M178 8.5H218a21 21 0 0 1 0 42H186" />
  <path d="M212 50L246 100" />
  {/* O, raised over its bar */}
  <circle cx="290" cy="38.5" r="30" />
  <path d="M256 91.5H324" stroke="var(--orange, #E8952A)" />
  {/* N */}
  <path d="M346.5 100V7L398.5 93V0" />
 </g>;
}

export default function BaronLogo({ variant = 'word', className, title }: { variant?: 'word' | 'full'; className?: string; title?: string }) {
 const label = title ? { role: 'img' as const, 'aria-label': title } : { 'aria-hidden': true as const };
 if (variant === 'word') return <svg className={className} viewBox="-1 -2 409 104" {...label}><Word /></svg>;
 return <svg className={className} viewBox="0 -12 640 220" {...label}>
  <g transform="translate(116 0)"><Word /></g>
  <g fill="currentColor" fontFamily="var(--baron-la), sans-serif" fontWeight={500} style={{ fontStretch: '125%' }}>
   <text x="18" y="57" fontSize="17" letterSpacing="3">1/3/5</text>
   <text x="622" y="57" fontSize="17" letterSpacing="3" textAnchor="end">HIRSH</text>
   <text x="320" y="182" fontSize="27" fontWeight={700} letterSpacing="9" textAnchor="middle">TEL AVIV</text>
  </g>
 </svg>;
}
