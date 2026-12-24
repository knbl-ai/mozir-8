'use client';
// The three pillars on the landing. The mark's three blocks stand for them everywhere: three windows in the hero, a sign beside each heading.
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'motion/react';
import { Cpu, DraftingCompass, Route } from 'lucide-react';
import { PARTS, PILLAR_ICONS, type IconName, type Part } from '@/components/brand/pillars';
import type { LandingCopy, PillarCopy } from './copy';
import s from './pillars.module.css';

/** The order they are told in, on the page and in the menu (the numbers are the mark's blocks) */
export const ORDER: Part[] = [1, 0, 2];
const SIGNS = [Route, Cpu, DraftingCompass];
export const PILLAR_IDS = ['marketing', 'technology', 'expertise'] as const;
const PICS = '/projects/signature';
const HOLD = 3600;      // how long the hero stays on one pillar

// Which pillar the hero shows: it moves on by itself until the visitor points at one; still for reduced motion.
export function usePillarTurn() {
 const [on, setOn] = useState<Part>(ORDER[0]);
 const [held, setHeld] = useState(false);
 useEffect(() => {
  if (held || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const id = setTimeout(() => setOn(n => ORDER[(ORDER.indexOf(n) + 1) % 3]), HOLD);
  return () => clearTimeout(id);
 }, [on, held]);
 return { on, pick: (i: Part) => { setOn(i); setHeld(true); }, release: () => setHeld(false) };
}
export type Turn = ReturnType<typeof usePillarTurn>;

/** The three pillars under the headline; the current one is marked, and its window in the mark is lit. */
export function HeroPillars({ pillars, turn }: { pillars: LandingCopy['pillars']; turn: Turn }) {
 return <ul className={s.trio}>{ORDER.map(i => { const p = pillars[i], Icon = SIGNS[i]; return <li key={p.name}>
  <a href={`#${PILLAR_IDS[i]}`} data-on={turn.on === i || undefined} onPointerEnter={e => e.pointerType === 'mouse' && turn.pick(i)} onPointerLeave={turn.release} onFocus={() => turn.pick(i)} onBlur={turn.release}>
   <Icon size={38} strokeWidth={1.7} aria-hidden /><span><strong>{p.name}.</strong><span>{p.short}</span></span>
  </a></li>; })}</ul>;
}

/** The mark as three windows: the project's film picture, the plan that becomes a home, the designed room. */
export function HeroMark({ turn }: { turn: Turn }) {
 const block = (i: Part, picture: React.ReactNode) => <g className={s.block} data-part={i} data-on={turn.on === i || undefined}
  onPointerEnter={e => e.pointerType === 'mouse' && turn.pick(i)} onPointerLeave={turn.release} onClick={() => document.getElementById(PILLAR_IDS[i])?.scrollIntoView({ behavior: 'smooth' })}>
  <g clipPath={`url(#pillar-${i})`}>{picture}<path d={PARTS[i]} className={s.veil} /></g>
 </g>;
 return <svg className={s.heroMark} viewBox="-6 -6 180 197" aria-hidden="true">
  <defs>{PARTS.map((d, i) => <clipPath key={d} id={`pillar-${i}`}><path d={d} /></clipPath>)}</defs>
  {block(0, <image href={`${PICS}/creative/phone.webp`} x="-10" y="18" width="88" height="156" preserveAspectRatio="xMidYMid slice" />)}
  {block(1, <>
   <rect x="55" width="113" height="67" fill="#173f32" />
   <image href={`${PICS}/home/plan.webp`} x="50" y="-14" width="122" height="104" />
   <image href={`${PICS}/home/home.webp`} x="50" y="-14" width="122" height="104" className={s.built} />
  </>)}
  {block(2, <image href={`${PICS}/creative/image.webp`} x="60" y="76" width="146" height="109" preserveAspectRatio="xMidYMid slice" />)}
 </svg>;
}

function Sign({ part }: { part: Part }) {
 const ref = useRef<SVGSVGElement>(null);
 const seen = useInView(ref, { once: true, amount: 0.8 });
 return <svg ref={ref} className={s.sign} viewBox="0 0 168 185" data-in={seen || undefined} aria-hidden="true">{PARTS.map((d, i) => <path key={d} d={d} data-part={i} data-on={i === part || undefined} />)}</svg>;
}
function PointIcon({ name }: { name: IconName }) {
 const icon = PILLAR_ICONS[name];
 return <svg className={s.icon} viewBox="0 0 24 24" aria-hidden="true">{icon.ink.map(d => <path key={d} d={d} />)}<path d={icon.accent} data-accent="" /></svg>;
}

/** A part of the page: one pillar's message, then the work that proves it. aside = a picture beside the points. */
export default function Pillar({ part, c, tone, aside, children }: { part: Part; c: PillarCopy; tone: 'paper' | 'forest' | 'sage'; aside?: React.ReactNode; children: React.ReactNode }) {
 const id = PILLAR_IDS[part];
 return <section id={id} className={s.band} data-tone={tone} aria-labelledby={`${id}-title`}>
  <header className={s.head}>
   <h2 id={`${id}-title`} className={s.heading}><span className={s.name}><Sign part={part} />{c.name}</span>{' '}<span className={s.rest}>{c.title}</span></h2>
   <div className={s.message} data-aside={aside ? '' : undefined}>
    <div className={s.words} data-plain={c.text ? undefined : ''}>
     {c.text && <p className={s.text}>{c.text}</p>}
     <ul className={s.points}>{c.points.map(([icon, title, body]) => <li key={title}><PointIcon name={icon} /><div><h3>{title}</h3><p>{body}</p></div></li>)}</ul>
    </div>
    {aside}
   </div>
  </header>
  {children}
 </section>;
}

/** One home, twice: the bare model of the plan and the finished home, with a divider to pull. It opens by itself once when it comes into view. */
export function PlanToHome({ t }: { t: LandingCopy['compare'] }) {
 const root = useRef<HTMLDivElement>(null);
 const input = useRef<HTMLInputElement>(null);
 const touched = useRef(false);
 const seen = useInView(root, { once: true, amount: 0.5 });
 const set = (v: number) => root.current?.style.setProperty('--x', `${v}%`);
 useEffect(() => {
  if (!seen) return;
  const FROM = 100, TO = 38, MS = 2200, start = performance.now();
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0;
  const step = (now: number) => {
   if (touched.current) return;
   const k = calm ? 1 : Math.min(1, (now - start) / MS), v = FROM + (TO - FROM) * (1 - Math.pow(1 - k, 3));
   set(v); if (input.current) input.current.value = String(v);
   if (k < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
 }, [seen]);
 return <div ref={root} className={s.compare} dir="ltr">
  <img src={`${PICS}/home/plan.webp`} alt="" width={1220} height={1040} loading="lazy" className={s.planPic} />
  <img src={`${PICS}/home/home.webp`} alt="" width={1220} height={1040} loading="lazy" className={s.homePic} />
  <i className={s.divider} aria-hidden><span><svg viewBox="0 0 24 24"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5" /></svg></span></i>
  <input ref={input} type="range" min={0} max={100} step={0.5} defaultValue={100} aria-label={t.label}
   onPointerDown={() => { touched.current = true; }} onKeyDown={() => { touched.current = true; }} onChange={e => set(Number(e.target.value))} />
  <span className={s.tag} data-side="plan">{t.plan}</span><span className={s.tag} data-side="home">{t.home}</span>
 </div>;
}
