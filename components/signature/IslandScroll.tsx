'use client';
// Scroll 1 · The island (Creative): one continuous move drawn by scroll. Straight down on an island shaped like our mark →
// dive into its marina → past the yachts → between the towers → one arc round the building → at rest in front of it, where
// the residence.tech mark draws itself. Titles, the route and the whole ending are drawn by scroll position too, never by a clock:
// the page lets go only after the last word is in. A route line lies on the water and the ground (intro/path.json = the take's own camera). A take cut into frames, drawn on a canvas by scroll position
// (the Signature pages' principle; this page carries its own small engine).
// Media contract (public/projects/signature/README.md): intro/manifest.json = { frames, fps, sets } + intro/<set>/0001.webp…
// Upright screens (phones) get their own 9:16 take: intro-m916/ = manifest.json, the film, its camera (path.json) and md/ pictures (every 2nd frame) for
// browsers that cannot play the film frame by frame; without that manifest they show the middle of the 16:9 take.
// Without a manifest the section shows the promise alone.
import { useEffect, useRef, useState } from 'react';
import Logo from '@/components/brand/Logo';
import { INTRO, MEDIA } from './content';
import { follow, openFilm, type ScrollFilm } from '@/components/films/scrollFilm';
import { drawRoute, type Route } from './route';
import { BRINGING, TO_LIFE } from './outlines';
import { PARTS } from '@/components/brand/pillars';
import ScrollSign from './ScrollSign';
import { useUpright } from './upright';
import s from './signature.module.css';

// The mark's three parts as they lie in the picture (film v2, take S1c): the island seen from above, and the building's front at rest.
const EDGE0 = ['M622 278H810V598H758V675H908V835H622Z', 'M840 178H1298V440H1108V358H840Z', 'M1108 478H1298V898H1008V675H1108Z'];
const EDGE1 = ['M605 212L762 200L768 560L712 562L712 648L940 652L940 822L568 822L568 654L605 650Z', 'M760 75L1260 8L1270 338L1060 354L1060 258L760 280Z', 'M1070 402L1290 392L1292 828L955 832L955 652L1072 648Z'];
type Manifest = { frames: number; fps: number; sets: Record<string, [number, number]>; every?: number; m916?: boolean };
const PER = 42;      // svh of scroll per second of film
const TAIL = 3;      // the ending goes on for this many seconds' worth of scroll after the last frame, drawn by scroll like the film
const HOLD = 60;     // svh the finished last screen stays before the pin lets go
// the building that carries the mark on the last frame (traced, 1920 × 1080), without the base it stands on: the paper light covers all the rest evenly
const HULL = 'M568 822V655H606V215L760 200V76L1260 8L1333 58V360L1350 405V826L1292 828L955 832V822Z';
const GATE = 'M854 311L1060 292V352L1104 363L1096 373L1086 385L1075 402L1070 648L956 652H942L892 650L804 640V574L854 570V310Z';
// the same in the upright take, 1080 × 1920
const UP = {
 e0: ['M201 694L393 694L393 1023L341 1023L341 1097L494 1097L494 1262L203 1262Z', 'M421 594L875 594L875 863L686 863L686 780L421 780Z', 'M686 897L876 897L878 1326L586 1326L586 1096L686 1096Z'],
 e1: ['M252 700L369 690L371 752L448 780L448 985L412 983L412 1046L522 1050L522 1184L225 1184L225 1051L252 1049Z', 'M371 588L768 535L775 809L608 812L604 733L371 755Z', 'M617 854L793 850L797 1183L535 1183L535 1050L617 1046Z'],
 hull: 'M225 1184L225 1051L252 1049L252 700L371 689L371 588L768 535L834 580L834 821L843 848L843 1181L797 1184Z',
 gate: 'M448 780L604 733L608 812L638 835L617 854L617 1046L535 1050L522 1050L412 1044L448 985Z',
};
const unit = (v: number) => Math.max(0, Math.min(1, v));
// the upright film has one frame more per second than its take (25 / 24): film frame → take frame, which is what path.json counts
const taken = (i: number) => i - Math.floor(i / 25) - (i % 25 === 24 ? .5 : 0);

const Letters = ({ o, solid }: { o: { w: number; d: string }; solid?: boolean }) => <svg viewBox={`-12 -800 ${o.w + 24} 1040`} data-solid={solid || undefined}><path d={o.d} /></svg>;

export default function IslandScroll({ onGo }: { onGo: (id: 'enquire' | 'creative') => void }) {
 const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), bar = useRef<HTMLSpanElement>(null);
 const upright = useUpright();
 const [man, setMan] = useState<Manifest | null | undefined>(undefined);   // undefined: asking; null: no media yet

 useEffect(() => {
  if (upright === undefined) return;
  let gone = false;
  const get = (dir: string) => fetch(`${MEDIA}/${dir}/manifest.json`).then(r => r.ok ? r.json() : null).then(m => m && m.frames > 0 ? m as Manifest : null).catch(() => null);
  (async () => {
   const tall = upright ? await get('intro-m916') : null;
   const m = tall ? { ...tall, m916: true } : await get('intro');
   if (!gone) setMan(m);
  })();
  return () => { gone = true; };
 }, [upright]);

 useEffect(() => {
  const el = root.current, cv = canvas.current;
  if (!el || !cv || !man) return;
  const ctx = cv.getContext('2d'); if (!ctx) return;
  const N = man.frames, fps = man.fps, dur = (N - 1) / fps;
  const base = `${MEDIA}/${man.m916 ? 'intro-m916' : 'intro'}`, every = man.every ?? 1;
  const set = !man.sets.md ? 'hd' : !man.sets.hd ? 'md'
   : Math.max(innerWidth, innerHeight * 16 / 9) * Math.min(devicePixelRatio || 1, 2) <= 1500 ? 'md' : 'hd';
  el.style.setProperty('--len', `${(dur + TAIL) * PER + HOLD + 100}svh`);
  const imgs: (HTMLImageElement | undefined)[] = new Array(N), ready = new Uint8Array(N);
  let live = true, cur = 0, target = 0, shown = -1, raf = 0, at = -1; let route: Route | null = null;
  fetch(`${base}/path.json`).then(r => r.ok ? r.json() : null).then(j => { if (live && j) { route = j; shown = -1; } }).catch(() => {});

  // progressive loading: a coarse pass over the whole film first, then finer passes; six at a time
  const order: number[] = [], seen = new Uint8Array(N);
  for (const step of [32, 16, 8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!seen[i] && i % every === 0) { seen[i] = 1; order.push(i); }
  if (!seen[N - 1] && (N - 1) % every === 0) order.splice(1, 0, N - 1);
  let next = 0;
  const pump = () => {
   if (!live || next >= order.length) return;
   const i = order[next++], im = new Image();
   im.decoding = 'async';
   im.onload = () => { ready[i] = 1; if (i === 0 || Math.abs(i - cur * fps) < 40) shown = -1; pump(); };
   im.onerror = () => pump();
   im.src = `${base}/${set}/${String(i + 1).padStart(4, '0')}.webp`; imgs[i] = im;
  };
  // the film itself where the browser can play it frame by frame; the pictures (four times the weight) where it cannot
  let film: ScrollFilm | null = null, unfollow = () => {};
  const pictures = () => { for (let k = 0; k < 6; k++) pump(); };
  openFilm(`${MEDIA}/scroll-v1/${man.m916 ? 'intro-m916' : 'intro'}`, set === 'hd').then(f => {
   if (!live) return f?.close();
   if (!f) return pictures();
   film = f; f.seek(Math.round(Math.min(N - 1, cur * fps))); unfollow = follow(f, el);
  });

  const nearest = (f: number) => { for (let d = 0; d < N; d++) { if (f - d >= 0 && ready[f - d]) return f - d; if (f + d < N && ready[f + d]) return f + d; } return -1; };
  const size = () => {
   const r = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2);
   const w = Math.round(Math.min(r.width * k, 2560)), h = Math.round(w * r.height / Math.max(1, r.width));
   if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; shown = -1; }
  };
  const draw = (f: number) => {
   film?.seek(f);
   const shot = film?.shot(f), i = shot ? shot.i : film ? -1 : nearest(f), key = shot ? i * 4 + shot.tier : i; if (i < 0 || key === shown) return;
   const im = shot ? shot.im : imgs[i]!, iw = shot ? shot.im.width : imgs[i]!.naturalWidth, ih = shot ? shot.im.height : imgs[i]!.naturalHeight;
   const k = Math.max(cv.width / iw, cv.height / ih), w = iw * k, h = ih * k;
   ctx.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h); shown = key;
   if (route) drawRoute(ctx, route, man.m916 ? taken(i) : i, w, h, (cv.width - w) / 2, (cv.height - h) / 2);
  };
  // target and cur are film seconds; past dur they run on through the ending
  const caps = INTRO.captions.map(c => ({ ...c, el: el.querySelector<HTMLElement>(`[data-cap='${c.id}']`) }));
  const read = () => {
   const r = el.getBoundingClientRect(), vh = innerHeight, y = Math.max(0, -r.top);
   target = Math.min(dur + TAIL, y / (PER * vh / 100));
   el.toggleAttribute('data-done', y >= r.height - vh - 4);
   if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, y / Math.max(1, r.height - vh))})`;
  };
  const paint = (t: number) => {
   if (t === at) return; at = t;
   el.style.setProperty('--s', unit(t / .7).toFixed(3));                                  // the first screen leaves
   el.style.setProperty('--e', unit((t - dur + .8) / (TAIL + .6)).toFixed(4));            // the ending, complete a little before the hold
   el.toggleAttribute('data-end', t > dur + TAIL * .7);
   el.toggleAttribute('data-off', t > .7);
   for (const c of caps) if (c.el) { c.el.style.setProperty('--in', unit((t - c.from) / .8).toFixed(3)); c.el.style.setProperty('--out', unit((t - c.to + .5) / .5).toFixed(3)); }
  };
  const tick = () => {
   if (!live) return;
   const d = target - cur; cur = Math.abs(d) < .001 ? target : cur + d * .22;
   draw(Math.round(Math.min(N - 1, cur * fps))); paint(cur);
   raf = requestAnimationFrame(tick);
  };
  const onScroll = () => read(), onSize = () => { size(); read(); };
  size(); read(); cur = target; tick();
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onSize);
  return () => { live = false; unfollow(); film?.close(); cancelAnimationFrame(raf); removeEventListener('scroll', onScroll); removeEventListener('resize', onSize); };
 }, [man]);

 const skip = () => { const el = root.current; if (el) scrollTo({ top: el.getBoundingClientRect().bottom + scrollY - innerHeight, behavior: 'smooth' }); };

 const box = man?.m916 ? [1080, 1920] : [1920, 1080], mark = man?.m916 ? UP : { e0: EDGE0, e1: EDGE1, hull: HULL, gate: GATE };
 if (man === null) return <section className={s.introEmpty} aria-label="The island"><Empty /></section>;
 return <section ref={root} className={s.intro} data-m916={man?.m916 || undefined} aria-label="The island">
  <div className={s.stage}>
   {/* the first frame as a picture, on the screen before any script has run; the canvas covers it */}
   <picture><source media="(max-aspect-ratio: 1/1)" srcSet={`${MEDIA}/intro-m916/md/0001.webp`} /><img className={s.canvas} src={`${MEDIA}/intro/md/0001.webp`} alt="" fetchPriority="high" style={{ objectFit: 'cover' }} /></picture>
   <canvas ref={canvas} className={s.canvas} aria-hidden="true" />
   {/* a brand line along the edges of the mark: the island on the first frame, the building on the last (traced on frames 1 and 745, 1920 × 1080) */}
   <svg className={s.edges} viewBox={`0 0 ${box[0]} ${box[1]}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
     <filter id="sigSoft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.6" /></filter>
     <filter id="sigWide" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="22" /></filter>
     <mask id="sigHull" maskUnits="userSpaceOnUse" x="0" y="0" width={box[0]} height={box[1]}><rect width={box[0]} height={box[1]} fill="#fff" /><path d={`${mark.hull}${mark.gate}`} fillRule="evenodd" fill="#000" filter="url(#sigSoft)" />
      {!man?.m916 && <g filter="url(#sigWide)"><ellipse cx="1340" cy="385" rx="26" ry="60" /></g>}</mask>
    </defs>
    <rect className={s.mist} width={box[0]} height={box[1]} mask="url(#sigHull)" />
    <g className={s.e0}>{mark.e0.map((d, i) => <g key={i} style={{ ['--i' as string]: i }}><path className={s.eFill} d={d} /><path className={s.eLine} d={d} pathLength={1} /></g>)}</g>
    <g className={s.e1}>{mark.e1.map((d, i) => <g key={i} style={{ ['--i' as string]: i }}><path className={s.eFill} d={d} /><path className={s.eLine} d={d} pathLength={1} /></g>)}</g>
   </svg>
   <div className={s.pic}>
    <h1 className={s.srOnly}>residence.tech · {INTRO.start.title.join(' ')}</h1>
    {INTRO.captions.map(c => <div key={c.id} className={s.cap} data-cap={c.id} data-ink={c.ink || undefined}>
     <p className={s.capTitle}>{c.title.map((l, i) => <span key={l} style={{ ['--i' as string]: i }}><b>{l}</b></span>)}</p>
     <i className={s.capRule} />
     <p className={s.capText}>{c.text}</p>
    </div>)}
    {/* first frame: the island is the mark, so the name stands either side of it; the promise over it, what we deliver under it */}
    <span className={`${s.word} ${s.sideL} ${s.s0}`} aria-hidden="true">residence</span>
    <span className={`${s.word} ${s.sideR} ${s.s0}`} aria-hidden="true"><i>.</i>tech</span>
    <p className={s.promise} aria-hidden="true"><Letters o={BRINGING} solid /><Letters o={TO_LIFE} /></p>
    <ul className={s.gives}>{INTRO.gives.map((name, i) => <li key={name} style={{ ['--i' as string]: i }}>{name}</li>)}</ul>
    {/* the last frame: the building is the mark; its three parts are the three pillars */}
    <div className={s.hero} role="group" aria-label="residence.tech">
     <span className={`${s.word} ${s.sideL}`}>residence</span>
     <span className={`${s.word} ${s.sideR}`}><i>.</i>tech</span>
     <p className={s.pillars}>{INTRO.hero.pillars.map((p, i) => <span key={p} style={{ ['--i' as string]: i }}>
      <svg viewBox="0 0 168 185" aria-hidden="true">{PARTS.map((d, k) => <path key={d} d={d} data-on={k === i || undefined} />)}</svg>{p}</span>)}</p>
     <div className={s.actions}>
      <button type="button" className={s.btn} onClick={() => onGo('creative')}>{INTRO.hero.secondary}</button>
     </div>
    </div>
   </div>
   <span className={s.endLogo}><Logo /></span>
   <ScrollSign />
   <button type="button" className={s.skip} onClick={skip}>Skip</button>
   <span className={s.bar}><span ref={bar} /></span>
  </div>
 </section>;
}

function Empty() {   // the film's list did not load: the promise alone
 return <section className={s.forest} style={{ minHeight: '100svh', display: 'grid', placeItems: 'center' }}><h1 className={`${s.wrap} ${s.h2}`}>{INTRO.start.title.join(' ')}</h1></section>;
}
