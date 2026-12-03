'use client';
// The film's motion-graphics language on the page (admin 12-03: "use the same font and icons aesthetics as video").
// Ported from pipeline/signature/film/nigeria/build_motion.py (Direction A "Adire" + D's monoline wordmark):
//   Wordmark  monoline geometric capitals on a 100-unit cap height; crossbar-less A's, the middle A of BANANA with a diamond
//             "eye", the D crossed by a bar running out of it (after Uli / Nsibidi line signs). Details in the accent green.
//   Motif     the Olokun moon (adire eleko): three resist rings and a ring of twelve starch dots.
//   Stitch    the stitched dotted rule.
//   Icon      I2: a bare line icon, no disc or ring, with one small accent diamond at its lower right.
// Type: Montserrat in wide-tracked caps (the film's .nm / .fc / .eye / .itn / .its).
// The accent green replaces the film's indigo (#6c7fe0 / #a9b8ea): GREEN below; the film takes the same hex.
import v from './villa.module.css';

export const GREEN = '#2F6B4F';       // accent: wordmark details, icon diamonds, stitches and rules on the light page
export const GREEN_DEEP = '#13261F';  // the page's deep band (the green the admin liked); replaces the film's indigo shade #111a38 / #17234f
export const GREEN_LIFT = '#7FB596';  // the accent lifted for dark grounds and photographs (replaces the film's #6c7fe0 / #a9b8ea)

const GL: Record<string, [number, string]> = {
 A: [78, 'M0 100L39 0L78 100'], N: [66, 'M0 100V0L66 100V0'], B: [62, 'M0 50H34A21 25 0 0 0 34 0H0V100H36A24 25 0 0 0 36 50'],
 S: [62, 'M60 18C56 6 46 0 31 0C14 0 3 9 3 25C3 43 20 47 31 50C44 53 60 57 60 75C60 91 48 100 31 100C15 100 4 93 1 80'],
 I: [0, 'M0 0V100'], L: [50, 'M0 0V100H50'], D: [66, 'M0 0V100H24A42 50 0 0 0 24 0H0Z'],
 V: [78, 'M0 0L39 100L78 0'],
};
export function Wordmark({ text = 'BANANA ISLAND', color = 'currentColor', accent = GREEN, sw = 12, gap = 40, space = 74, className, label }: { text?: string; color?: string; accent?: string; sw?: number; gap?: number; space?: number; className?: string; label?: string }) {
 let x = 0, ai = 0;
 const parts: React.ReactNode[] = [];
 [...text].forEach((ch, k) => {
  if (ch === ' ') { x += space; return; }
  const [w, d] = GL[ch];
  parts.push(<g key={k} transform={`translate(${x} 0)`}><path className={v.wmG} style={{ '--i': k } as React.CSSProperties} d={d} stroke={color} strokeWidth={sw} fill="none" strokeLinejoin="miter" strokeMiterlimit={ch === 'N' ? 1 : 6} /></g>);
  if (ch === 'A' && ++ai === 2) { const cx = x + 39, cy = 66, r = 10; parts.push(<path key={`d${k}`} className={v.wmDet} d={`M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z`} fill={accent} />); }
  if (ch === 'D') parts.push(<path key={`b${k}`} className={v.wmDet} d={`M${x - 22} 50H${x + 50}`} stroke={accent} strokeWidth={sw * .85} />);
  x += w + gap;
 });
 const W = x - gap, p = sw + 30;
 return <svg className={`${v.wm} ${className ?? ''}`} viewBox={`${-p} ${-sw} ${W + 2 * p} ${100 + 2 * sw}`} role="img" aria-label={label ?? text}>{parts}</svg>;
}

export function Motif({ size = 56, ring = 'currentColor', dot, className }: { size?: number; ring?: string; dot?: string; className?: string }) {
 return <svg className={`${v.motif} ${className ?? ''}`} width={size} height={size} viewBox="0 0 56 56" aria-hidden="true" data-reveal="line">
  {[19, 12, 5].map(r => <path key={r} pathLength={1} d={`M${28 - r} 28a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`} stroke={ring} strokeWidth={1.4} fill="none" />)}
  {Array.from({ length: 12 }, (_, k) => <circle key={k} className={v.motifDot} style={{ '--i': k } as React.CSSProperties} cx={+(28 + 25 * Math.cos(k * Math.PI / 6)).toFixed(2)} cy={+(28 + 25 * Math.sin(k * Math.PI / 6)).toFixed(2)} r={1.6} fill={dot ?? GREEN} />)}
 </svg>;
}

export function Stitch({ width = 280, color = GREEN, className, center }: { width?: number | string; color?: string; className?: string; center?: boolean }) {
 return <span className={`${v.stitch} ${className ?? ''}`} data-center={center || undefined} style={{ width, '--c': color } as React.CSSProperties} aria-hidden="true" data-reveal="stitch" />;
}

// 24-unit line icons: the film's set (IC in build_motion.py) plus the page's own, drawn in the same hand
export const ICONS: Record<string, string> = {
 kitchen: 'M4 11h16M6 11v7a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-7M9.5 8c0-1.4 1-1.6 1-3M13.5 8c0-1.4 1-1.6 1-3',
 wetk: 'M4 8h10a3 3 0 0 1 3 3v1M9 8V5h5M17 15.5c-1 1.3-1.6 2.2-1.6 2.9a1.6 1.6 0 0 0 3.2 0c0-.7-.6-1.6-1.6-2.9z',
 pantry: 'M5 10h6v10H5zM6 10V8h4v2M13 13h6v7h-6zM14 13v-2h4v2',
 staff: 'M4 20V10l8-6 8 6v10zM10 20v-6h4v6',
 bed: 'M3 18V7M3 14h18M21 18v-6a2 2 0 0 0-2-2h-8v4M5.5 11h3',
 library: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14',
 hanger: 'M12 7a2 2 0 1 1 2-2M12 7v1L3 15h18l-9-7',
 leaf: 'M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7',
 door: 'M6 21V3h12v18M3 21h18M14 11.5v1.5',
 gate: 'M4 20V7M20 20V7M4 10c5-3 11-3 16 0M8 9v11M12 8.2V20M16 9v11',
 lagoon: 'M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 14c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 19c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
 desk: 'M3 10h18M5 10v10M19 10v10M14 10v4h5M8 6h5l-1 4',
 sofa: 'M5 12V9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 12h18v5H3zM5 17v2M19 17v2',
 bath: 'M3 12h18v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM5 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2',
 piano: 'M4 20V8a5 5 0 0 1 5-5h3c1.5 0 2 1.2 2 3 0 3 6 2.5 6 7v7zM4 15h16M9 15v5M14 15v5',
 dining: 'M4 10h16M6 10v9M18 10v9M8 6v4M12 6v4M16 6v4',
 screen: 'M3 5h18v11H3zM8 20h8M12 16v4',
 sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
 pool: 'M3 16c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 20c2-2 4-2 6 0s4 2 6 0 4-2 6 0M8 13V5a2 2 0 0 1 4 0M14 13V5a2 2 0 0 1 4 0M8 9h6',
 stairs: 'M3 20h5v-5h5v-5h5V5h3',
 car: 'M3 16v-4l2-5h14l2 5v4zM3 16v2h3v-2M18 16v2h3v-2M6 13h2M16 13h2',
 gym: 'M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10',
 floors: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
 floor1: 'M12 9l9 5-9 5-9-5zM12 3v3',
 floor2: 'M12 3l9 5-9 5-9-5zM3 16l9 5 9-5',
 area: 'M3 3h18v18H3zM7 17L17 7M12 7h5v5',
 film: 'M3 5h18v14H3zM10 9v6l5-3z',
 photo: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6',
 plan: 'M3 4h18v16H3zM3 11h8V4M11 15v5M15 11h6M15 11v3',
 pin: 'M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12zM12 7a2 2 0 1 0 0 4 2 2 0 1 0 0-4',
 download: 'M12 3v12M7 10l5 5 5-5M4 19h16',
};
// I2: the glyph at 2.6× in an 80 box, the diamond at (75, 68) — the film's proportions
export function Icon({ k, size = 40, color = 'currentColor', accent = GREEN, sw = 1.4, className }: { k: string; size?: number; color?: string; accent?: string; sw?: number; className?: string }) {
 const h = 9, cx = 75, cy = 68;
 return <svg className={`${v.icon} ${className ?? ''}`} width={size} height={size} viewBox="0 0 84 80" aria-hidden="true" data-reveal="line">
  <g transform="translate(8.8 8.8) scale(2.6)"><path pathLength={1} d={ICONS[k] ?? ICONS.door} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>
  <path className={v.dia} d={`M${cx} ${cy - h}L${cx + h} ${cy}L${cx} ${cy + h}L${cx - h} ${cy}Z`} fill={accent} />
 </svg>;
}
