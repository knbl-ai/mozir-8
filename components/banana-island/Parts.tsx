'use client';
// Small shared parts of the villa page (after components/solaire/Parts.tsx): the curved band edge with its fine line, the
// designed empty media slot, the TODO mark for open questions and the phone-portrait switch of the three scroll widgets.
import { useEffect, useState } from 'react';
import v from './villa.module.css';

// 12-07: phones held upright get the 9:16 takes of Scrolling-1/2/3 (m916 sets) at the page's phone breakpoint; desktop, tablets
// and phones on their side keep the 16:9 takes. undefined until mounted, so a widget asks for one frame set only.
export const PORTRAIT_Q = '(max-width: 760px) and (orientation: portrait)';
export function usePortrait() {
 const [p, setP] = useState<boolean | undefined>(undefined);
 useEffect(() => { const m = matchMedia(PORTRAIT_Q), f = () => setP(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
 return p;
}
// the 9:16 frame size: hd (1080 × 1920) for big phones (≥ 428 css px wide, Plus / Pro Max), md (720 × 1280) for the rest
export const m916Hd = () => innerWidth >= 428;

const BANDS = ['M0 0H1000V150C800 214 610 96 400 142S110 236 0 176Z', 'M0 0H1000V104C810 170 600 58 400 100S120 190 0 128Z', 'M0 0H1000V58C820 126 590 18 400 58S130 144 0 80Z'];
const LINE = 'M1000 58C820 126 590 18 400 58S130 144 0 80';
export type Tone = 'ivory' | 'sand' | 'deep' | 'water';
export function Edge({ side, tone, lift }: { side: 'top' | 'bottom'; tone: Tone; lift?: boolean }) {
 return <svg className={v.edge} data-side={side} data-tone={tone} data-lift={lift || undefined} viewBox="0 0 1000 240" preserveAspectRatio="none" aria-hidden="true">
  {BANDS.map((d, i) => <path key={d} d={d} opacity={[.3, .6, 1][i]} />)}
  <path className={v.edgeLine} d={LINE} />
 </svg>;
}

export function Slot({ name, file, eyebrow = 'Media coming' }: { name: string; file?: string; eyebrow?: string }) {
 return <div className={v.slot} role="img" aria-label={`${name} (coming)`}>
  <svg viewBox="0 0 1000 100" preserveAspectRatio="none" data-reveal="line" aria-hidden="true"><path d="M0 62C160 40 300 74 470 56S800 30 1000 50" pathLength={1} /></svg>
  <div className={v.slotIn}>
   <p className={v.eyebrow}>{eyebrow}</p>
   <p className={v.slotName}>{name}</p>
   {file && <p className={v.slotFile}>{file}</p>}
  </div>
 </div>;
}

export const Todo = ({ children }: { children: React.ReactNode }) => <span className={v.todo}>{children}</span>;
