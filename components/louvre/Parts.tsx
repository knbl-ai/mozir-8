'use client';
// Small shared parts of the Louvre Residences page (from Solaire's): the curved band edge with its brass line, the designed empty media slot, the
// one-stroke icons (48 grid, drawn by stroke-dashoffset) and the TODO mark for open questions.
import { useEffect, useState } from 'react';
import s from './louvre.module.css';

// 12-14: phones held upright get the 9:16 takes of the three scroll widgets (intro, dive, build: <widget>/manifest.m916.json and
// <widget>/m916/v1/{hd,md}/) at the page's phone breakpoint; desktop, tablets and phones on their side keep the 16:9 takes (as the
// Banana Island Villa page, 12-07). undefined until mounted, so a widget asks for one manifest only.
export const PORTRAIT_Q = '(max-width: 760px) and (orientation: portrait)';
export function usePortrait() {
 const [p, setP] = useState<boolean | undefined>(undefined);
 useEffect(() => { const m = matchMedia(PORTRAIT_Q), f = () => setP(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
 return p;
}
// the 9:16 frame size: hd (1080 × 1920) for big phones (≥ 428 css px wide, Plus / Pro Max), md (720 × 1280) for the rest
export const m916Hd = () => innerWidth >= 428;

// Stacked curved bands (as Oystra's edges), the brass line on the last one. tone = the ground the bands are painted in.
const BANDS = ['M0 0H1000V150C800 214 610 96 400 142S110 236 0 176Z', 'M0 0H1000V104C810 170 600 58 400 100S120 190 0 128Z', 'M0 0H1000V58C820 126 590 18 400 58S130 144 0 80Z'];
const LINE = 'M1000 58C820 126 590 18 400 58S130 144 0 80';
// 12-08 admin ("remove this overflow", "fix this gap, but don't create overflow"): the two translucent bands washed over the
// pictures (the jump's last screen and its caption, the furnishing film's sky, the footer's join). Every join is now the
// one opaque band with its brass line, in a box only as tall as that band (viewBox cut to 150), so nothing half-clear
// ever lies over a picture or a caption.
export function Edge({ side, tone, lift }: { side: 'top' | 'bottom'; tone: 'ivory' | 'sand' | 'deep' | 'sea'; lift?: boolean }) {
 return <svg className={s.edge} data-side={side} data-tone={tone} data-lift={lift || undefined} viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true">
  <path d={BANDS[2]} />
  <path className={s.edgeLine} d={LINE} />
 </svg>;
}

// What stands in a media slot until its files arrive: warm morning light, a horizon in brass that draws itself, the name
// of the picture to come and the file it will be read from (public/projects/louvre/README.md).
export function Slot({ name, file, eyebrow = 'Media coming', className, style, quiet }: { name: string; file?: string; eyebrow?: string; className?: string; style?: React.CSSProperties; quiet?: boolean }) {
 return <div className={`${s.slot} ${className ?? ''}`} style={style} data-quiet={quiet || undefined} role="img" aria-label={`${name} (coming)`}>
  <svg viewBox="0 0 1000 100" preserveAspectRatio="none" data-reveal="line" aria-hidden="true"><path d="M0 62C160 40 300 74 470 56S800 30 1000 50" pathLength={1} /></svg>
  <div className={s.slotIn}>
   <p className={s.eyebrow}>{eyebrow}</p>
   <p className={s.slotName}>{name}</p>
   {file && <p className={s.slotFile}>{file}</p>}
  </div>
 </div>;
}

export const Todo = ({ children }: { children: React.ReactNode }) => <span className={s.todo}>{children}</span>;

// icons on a 48 grid, one stroke each
export const I = {
 pool: 'M6 36c4-4 8-4 12 0s8 4 12 0 8-4 12 0M16 30V11a4 4 0 0 1 8 0M30 30V11a4 4 0 0 1 8 0M16 21h14',
 cabana: 'M24 8v34M6 22a18 18 0 0 1 36 0zM24 8c-6 4-8 9-8 14M24 8c6 4 8 9 8 14M16 42h16',
 pergola: 'M6 14h36M6 20h36M11 14v28M37 14v28M17 14v6M24 14v6M31 14v6M8 42h32',
 palm: 'M24 42c0-10 1-18 4-24M28 18c-4-6-12-7-18-3M28 18c2-7 9-10 15-7M28 18c5-4 12-2 14 4M28 18c-6-2-12 1-15 7',
 lounge: 'M8 30v-8a4 4 0 0 1 8 0v4h16v-4a4 4 0 0 1 8 0v8zM8 30v6h32v-6M12 36v4M36 36v4',
 bell: 'M8 36h32M12 36a12 12 0 0 1 24 0M24 24v-4M20 20h8M6 42h36',
 bed: 'M6 36V14M6 28h36v8M42 28v-6a5 5 0 0 0-5-5H22v11M10 22a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
 studio: 'M8 42V12l16-6 16 6v30zM18 42V30h12v12M16 18h4M28 18h4',
 crown: 'M8 34l-2-20 10 8 8-12 8 12 10-8-2 20zM8 40h32',
 terrace: 'M6 40h36M10 40V24h28v16M6 24h36M14 18c2-6 6-8 10-8s8 2 10 8',
 walk: 'M26 8a3 3 0 1 0 0 6 3 3 0 1 0 0-6zM22 42l4-12 5 5v7M26 30l-2-10 8 6 6-2M24 20l-6 4-2 6',
 shell: 'M24 40C12 40 6 30 6 22c0-8 8-14 18-14s18 6 18 14c0 8-6 18-18 18zM24 40V10M24 40L12 14M24 40l12-26M24 40L7 24M24 40l17-16',
 // Louvre: the dome over the water, light through it
 dome: 'M4 34h40M8 34Q24 10 40 34M14 34Q24 20 34 34M24 22v7M19 24l-1.5 5M29 24l1.5 5M10 40h28',
 lift: 'M14 6h20v36H14zM14 14h20M24 6v8M20 24l4-4 4 4M20 32l4 4 4-4',
 frame: 'M8 8h32v32H8zM13 13h22v22H13zM13 31l7-8 5 5 4-4 6 7',
 film: 'M6 12h36v24H6zM6 18h36M6 30h36M12 12v6M18 12v6M30 30v6M36 30v6M21 21l7 3-7 3z',
 star: 'M24 4l5 11 11 1-8 8 3 12-11-6-11 6 3-12-8-8 11-1z',
 key: 'M30 18a8 8 0 1 0 0 .1M24 22L8 38M12 34l4 4M16 30l4 4',
 leaf: 'M10 38C10 20 22 10 40 8c-2 18-12 30-30 30zM10 38l16-16',
 concierge: 'M8 34h32M12 34a12 12 0 0 1 24 0M24 22v-4M21 18h6M6 40h36',
};
export function Icon({ d, className }: { d: string; className?: string }) {
 return <svg viewBox="0 0 48 48" className={className} aria-hidden="true"><path d={d} pathLength={1} /></svg>;
}
