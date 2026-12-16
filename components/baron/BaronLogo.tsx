// The BARON project logo: the developer's lockup (BARON with the O raised over a bar, 1/3/5 on the left, HIRSH on the right,
// TEL AVIV below), as vector shapes in the text colour so it works on the dark hero and the light pages.
// The letters are measured from the developer's artwork (RESID-81, 12-16; 96% pixel overlap with it): the A is a solid wedge
// with its point above the cap line, the R's leg is one diagonal from the top-left corner that cuts the stem, the N is square-cut.
// The bar under the O is in the page's orange (admin 12-12).
// `word` = the BARON word alone (compact header, bars); `full` = the whole lockup (hero header, footer).

// drawn in the artwork's own pixel grid (cap line y=76, baseline y=427), scaled so the cap height is 100
function Word() {
 return <g transform="scale(.2849) translate(-44 -76)" fill="currentColor">
  {/* B */}
  <rect x="44" y="76" width="58" height="351" />
  <g fill="none" stroke="currentColor">
   <path d="M44 106H168a73.25 73.25 0 0 1 0 146.5H44" strokeWidth={60} />
   <path d="M44 252.5H178a72.75 72.75 0 0 1 0 145.5H44" strokeWidth={58} />
  </g>
  {/* A */}
  <path fillRule="evenodd" d="M336 427L474 68L614 427H552L538 388H414L400 427ZM474 226L432 338H518Z" />
  {/* R */}
  <path fillRule="evenodd" d="M686 76H816a104 104 0 0 1 29 203.9L935 427H868L780 283H744V427H686V225H742L686 135ZM755 135L809 222.6a44 44 0 0 0 7 -87.6Z" />
  {/* O, raised over its bar */}
  <circle cx="1140" cy="201" r="101" fill="none" stroke="currentColor" strokeWidth={58} />
  <rect x="1022" y="370" width="230" height="57" fill="var(--orange, #E8952A)" />
  {/* N */}
  <path d="M1370 76H1430L1603 322V76H1661V427H1603L1430 182V427H1370Z" />
 </g>;
}

export default function BaronLogo({ variant = 'word', className, title }: { variant?: 'word' | 'full'; className?: string; title?: string }) {
 const label = title ? { role: 'img' as const, 'aria-label': title } : { 'aria-hidden': true as const };
 if (variant === 'word') return <svg className={className} viewBox="-1 -3 463 104" {...label}><Word /></svg>;
 // the lockup in the artwork's proportions; the small texts sit where the artwork has them
 return <svg className={className} viewBox="40 48 706 176" {...label}>
  <g transform="translate(161.3 56)"><Word /></g>
  <g fill="currentColor" fontFamily="var(--baron-la), sans-serif" fontWeight={500} style={{ fontStretch: '100%' }}>
   {/* a position per character: letter-spacing from the page must not reach in */}
   <text x="44.6 58.3 72 89.1 102.8" y="115.5" fontSize="17.5" style={{ letterSpacing: 0 }}>1/3/5</text>
   <text x="672.6 689.2 697.7 713.3 728.3" y="115.5" fontSize="17.5" style={{ letterSpacing: 0 }}>HIRSH</text>
   <text x="398.6" y="216.2" fontSize="27" fontWeight={700} textAnchor="middle" style={{ letterSpacing: '12.5px' }}>TEL AVIV</text>
  </g>
 </svg>;
}
