'use client';
// Scrolling-2 (admin naming 12-03): the drone flight from the day hero over the villa, onto the master terrace and into the
// bedroom. A pinned full-screen scrub stage like Scrolling-3 (PoolScroll.tsx): the take cut into WebP frames on a canvas,
// the caption arriving as we land in the room. Admin 12-03: "keep just video": no stills over the take (the still → take
// hand-off read as a jump cut); the canvas shows frame 1 … the last frame and nothing else.
// Media (public/projects/banana-island-villa/suite/, from data/projects/Nigeria-Lagoon-Villa), a manifest { frames, dir, md }:
//   manifest.v2.json   (12-07) → v2/hd (1920 × 1080, screens wider than 900 css px) + v2/md (1280 × 720) = x910/video/1080p/
//     Scrolling-2.v3a.magi2.take1 (MAGI-2, 25 fps, 130 frames): the drone over clean flat roofs → the bedroom seen from the terrace.
//     Cut to 120 frames: source frames 1–124 without 25/50/75/100 (MAGI-2 repeats one frame each second: a stall in a scrub);
//     125–130 are a dead hold on the bedroom. A new take gets a new folder and a new manifest name (the frames are cached a day).
//   manifest.m916.json (12-07, phones upright, Parts.tsx usePortrait) → m916/v1/hd (1080 × 1920, phones ≥ 428 css px) + m916/v1/md
//     (720 × 1280) = x910/video/1080p/Scrolling-2.m916.v3.magi2.take1 (drone → inside the master bedroom): 126 frames, source 1–128
//     without the repeats 25 and 74. Its "up" caption sits at the top (the roof slab / ceiling; the bottom is the busy terrace).
//   manifest.json + hd/ md/ = the v1 take (97 frames), kept for the cached live page; no longer read.
// Loading is progressive as Scrolling-3: frame 1, the last frame, then every 8th, 4th, 2nd, then the rest.
// Without a manifest the stage stays empty (deep green).
// Caption: master suite 42.9 m², its terrace 24.8 m² (sheet A102, content plan).
import { useEffect, useRef, useState } from 'react';
import { MEDIA } from './content';
import { Edge, m916Hd, usePortrait, type Tone } from './Parts';
import { Motif } from './Brand';
import v from './villa.module.css';

const DIR = `${MEDIA}/suite`;
// the take over 0–93 % of the scroll, then it holds on the last frame; the caption as we land in the room
const B = { take0: 0, take1: .93 };
// admin 12-03: captions across the flight, moving from the top-right corner to the bottom-left one as the camera comes in
// [id, from, to, eyebrow, title, where]; facts: apartment.yaml (walled plot, the east end on the lagoon), A101 (540 m²
// outdoor, pool 16 × 5 m), A102 (the south master suite 42.9 m², its terrace 24.8 m²)
const CAPS: [string, number, number, string, string, 'tr' | 'r' | 'l' | 'bl'][] = [
 ['lagoon', 0, .2, 'On the Lagos Lagoon', 'A walled waterfront plot', 'tr'],
 ['pool', .25, .45, 'The pool terrace', '540 m² · pool 16 × 5 m', 'r'],
 ['up', .5, .75, 'Up to the second floor', 'The master suites', 'l'],
 ['suite', .85, 1.01, 'The master suite', '42.9 m² · terrace 24.8 m²', 'bl'],
];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export default function SuiteScroll({ top, bottom }: { top: Tone; bottom: Tone }) {
 const root = useRef<HTMLElement>(null);
 const canvas = useRef<HTMLCanvasElement>(null);
 const bar = useRef<HTMLSpanElement>(null);
 const portrait = usePortrait();
 // undefined: asking; null: no take yet
 const [man, setMan] = useState<{ frames: number; dir: string; md: string; m916: boolean } | null | undefined>(undefined);
 const N = man?.frames;

 useEffect(() => {
  if (portrait === undefined) return;
  let gone = false;
  fetch(`${DIR}/${portrait ? 'manifest.m916.json' : 'manifest.v2.json'}`).then(r => r.ok ? r.json() : null)
   .then(m => { if (!gone) setMan(m?.frames > 0 ? { ...m, m916: portrait } : null); }).catch(() => { if (!gone) setMan(null); });
  return () => { gone = true; };
 }, [portrait]);

 useEffect(() => {
  const el = root.current; if (!el || man === undefined) return;
  const cv = canvas.current, ctx = cv?.getContext('2d') ?? null, F = man?.frames ?? 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const imgs: HTMLImageElement[] = [];
  let cur = 0, target = 0, raf = 0, live = true, shown = -1, p = 0;
  const ok = (i?: HTMLImageElement) => !!i && i.complete && i.naturalWidth > 0;
  const near = (k: number) => { for (let d = 0; d < F; d++) { if (ok(imgs[k - d])) return imgs[k - d]; if (ok(imgs[k + d])) return imgs[k + d]; } return null; };
  const draw = (f: number) => {
   if (!ctx || !cv || !F) return;
   const a = Math.floor(f), b = Math.min(F - 1, a + 1), u = f - a, im = near(a);
   if (!im) return;
   const key = a + Math.round(u * 20) / 100;
   if (key === shown) return; shown = key;
   if (cv.width !== im.naturalWidth) { cv.width = im.naturalWidth; cv.height = im.naturalHeight; }
   ctx.globalAlpha = 1; ctx.drawImage(im, 0, 0, cv.width, cv.height);
   if (u > .01 && ok(imgs[b])) { ctx.globalAlpha = u; ctx.drawImage(imgs[b], 0, 0, cv.width, cv.height); ctx.globalAlpha = 1; }
  };
  const read = () => {
   const r = el.getBoundingClientRect(), eh = el.querySelector<SVGElement>(':scope > svg[data-side="bottom"]')?.getBoundingClientRect().height ?? 0;
   p = clamp(-r.top / Math.max(1, r.height - innerHeight - eh));
   target = clamp((p - B.take0) / (B.take1 - B.take0)) * Math.max(0, F - 1);
   if (bar.current) bar.current.style.transform = `scaleX(${p})`;
   el.toggleAttribute('data-done', p >= .97);
   const c = CAPS.find(([, a, b]) => p >= a && p < b); el.setAttribute('data-cap', c ? c[0] : '');
  };
  const tick = () => {
   if (!live) return;
   cur = still ? target : cur + (target - cur) * .18;
   if (Math.abs(target - cur) < .01) cur = target;
   draw(cur);
   raf = requestAnimationFrame(tick);
  };
  const SET = `${DIR}/${!man ? '' : (man.m916 ? m916Hd() : innerWidth > 900) ? man.dir : man.md}`;
  const order: number[] = F ? [0, F - 1] : [], seen = new Set(order);
  for (const step of [8, 4, 2, 1]) for (let i = 0; i < F; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
  for (let i = 0; i < F; i++) imgs.push(new Image());
  let next = 0;
  const load = () => { if (!live || next >= order.length) return; const i = order[next++], im = imgs[i]; im.decoding = 'async';
   im.onload = im.onerror = () => { shown = -1; load(); }; im.src = `${SET}/${String(i + 1).padStart(4, '0')}.webp`; };
  for (let k = 0; k < 6; k++) load();
  read();
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', read);
  raf = requestAnimationFrame(tick);
  return () => { live = false; cancelAnimationFrame(raf); removeEventListener('scroll', read); removeEventListener('resize', read); imgs.forEach(i => { i.src = ''; }); };
 }, [man]);

 const skip = () => { const el = root.current; if (el) scrollTo({ top: el.getBoundingClientRect().bottom + scrollY - innerHeight, behavior: 'smooth' }); };
 return <section ref={root} id="scrolling-2" className={`${v.pool} ${v.suite}`} data-m916={man?.m916 || undefined} aria-label="Scrolling-2: the flight over the villa onto the master terrace and into the master suite">
  <Edge side="top" tone={top} />
  <div className={v.pin}>
   {N ? <canvas ref={canvas} className={v.poolMedia} width={1920} height={1080} role="img" aria-label="The flight over the villa onto the master terrace and into the bedroom" /> : null}
   {CAPS.map(([id, , , eb, title, at]) => <div key={id} className={v.s2Cap} data-id={id} data-at={at} aria-hidden="true">
    {at === 'bl' && <Motif size={36} ring="#F4EFE6" dot="#E3D3B2" />}
    <p className={v.s2Eb}>{eb}</p><p className={v.s2Title}>{title}</p>
   </div>)}
   <button type="button" className={v.skip} onClick={skip}>Skip <span aria-hidden="true">↓</span></button>
   <span className={v.bar}><span ref={bar} /></span>
  </div>
  <Edge side="bottom" tone={bottom} />
 </section>;
}
