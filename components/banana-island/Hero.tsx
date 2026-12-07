'use client';
// 1 · Hero = Scrolling-1 (admin 12-03: "lets add this video to this section as scrolling widget"). A pinned scroll stage:
// at the top, frame 1 of the flight (low over the lagoon toward the villa) with the film's title card and the three actions
// over it, exactly as the still hero was; scrolling fades the title and actions out by ~9 % and scrubs the 9 s flight
// (over the lagoon, through the open living room, up the south façade, turning, landing on the raised entrance view back
// to the lagoon at sunset); the last frame holds, then the stage unpins into the film over the curved edge. Video only.
// Engine as Scrolling-2/3 (SuiteScroll / PoolScroll): WebP frames on a canvas, eased following, neighbour-frame blend,
// progressive loading (frame 1 first, then the last, then every 8th, 4th, 2nd, the rest).
// Media: public/projects/banana-island-villa/intro/manifest.json { frames, dir } + intro/<dir>/0001…NNNN.webp —
//   now dir "v2/hd" (+ "md": "v2/md" at 1280) = x910/video/1080p/Scrolling-1.facade.v2.take1.1080p (the new facade, admin 12-06;
//   1920 × 1080, 24 fps, 217 frames, no end snap). A new take gets a new folder (v3/…), never the old names: the frames are
//   cached a day. The old-facade take stays in intro/hd + intro/md.
// Phones upright (12-07, Parts.tsx usePortrait): intro/manifest.m916.json → intro/m916/v1/{hd,md} = x910/video/1080p/
//   Scrolling-1.m916.v3.take1.1080p (the same flight framed 9:16: 1080 × 1920 / 720 × 1280, 24 fps, 217 frames, no end snap), so the
//   portrait screen is filled without cropping a 16:9 frame; its end lines are hero-end-lines.m916.svg (1080 × 1920, detected on its
//   frame 0217) and its captions sit at the top, in the sky / ceiling / lagoon of the portrait frames.
// Round 3 (admin 12-03, after Solaire's Opening): the title card sits in the sky of frame 1, above the villa's roofline
// (~34 % of the height); a centred row of four line icons with short facts draws itself in on load (the actions moved to
// the end); four captions pop up during the flight, each on its own stretch of scroll, in the frames' calm areas; the
// held last frame (the raised entrance view) carries the end set: the Davinci credit, the name, a line and the actions.
// Facts: A101 / A102 sheet titles (620 + 480 m², never a 1,100 total: admin), A101 540 m² outdoor + pool 16 × 5 m,
// plan.json bedrooms (5: guest + two masters + bedrooms 1, 2), apartment.yaml (the plot's east end on the Lagos Lagoon).
// Logo: pipeline/signature/film/nigeria/assets/brand/davinci-color-on-dark.png (the film's end card; recoloured there
// from source/villa/davinci-logo.jpg), turned into one bone tone → public/projects/banana-island-villa/brand/davinci-bone.png.
import { useEffect, useRef, useState } from 'react';
import { MEDIA, PROJECT } from './content';
import { Edge, m916Hd, usePortrait } from './Parts';
import { Icon, Motif, Stitch, Wordmark } from './Brand';
import HeroLines from './HeroLines';
import v from './villa.module.css';

const DIR = `${MEDIA}/intro`;
// admin 12-03 "make it slower": the stage is ~900vh (phones ~700vh); the flight maps linearly onto 2–96 % of it, then holds.
// The title + actions leave over the first 30vh of scroll (a fixed distance, not a share of the stage).
const B = { uiVh: .3, take0: .02, take1: .96, end: .93 };
// the opening's four facts (as the film list under the film)
const POINTS: [string, string, string][] = [['lagoon', 'On the lagoon', 'Banana Island, Lagos'], ['pool', 'Pool terrace', '540 m² outdoor'],
 ['floors', 'Two floors', '620 + 480 m²'], ['bed', 'Five bedrooms', 'Two master suites']];
// captions during the flight: [id, from, to (share of the stage), eyebrow, title, where]
const CAPS: [string, number, number, string, string, 'bl' | 'tl'][] = [
 ['lagoon', .1, .25, 'On the Lagos Lagoon', 'Banana Island, Ikoyi', 'bl'],
 ['living', .3, .41, 'Indoor · outdoor living', 'Glass walls open to the pool', 'tl'],
 ['floors', .46, .6, 'Two floors · 620 + 480 m²', 'Up the south façade', 'tl'],
 ['beds', .65, .8, 'Five bedrooms', 'Two master suites with private terraces', 'tl'],
];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// admin 12-03 "make hero shot hold 1 more scroll": after the scrub, ~110vh (phones ~90vh) of pinned scroll on the end frame
export const holdPx = () => innerHeight * (innerWidth <= 760 ? .9 : 1.1);
const H16: [number, number] = [1920, 1080], M916: [number, number] = [1080, 1920];
type Manifest = { frames: number; dir?: string; md?: string; m916?: boolean };

export default function Hero({ onGo }: { onGo: (id: 'film' | 'floors' | 'enquire') => void }) {
 const root = useRef<HTMLElement>(null);
 const canvas = useRef<HTMLCanvasElement>(null);
 const ui = useRef<HTMLDivElement>(null);
 const [man, setMan] = useState<Manifest | null>(null);
 const portrait = usePortrait();
 // the end layout: (1) centred, symmetrical (admin 12-03; the ?heroend=2|3 trials removed)
 const endv = '1';
 // the opening's line drawing (sun, rules, icons) plays once, after the fonts are in and two frames have painted, so a
 // fresh load or a hard refresh always shows it (the page's reveal observer could mark it done before the first paint)
 useEffect(() => {
  let gone = false; const go = () => requestAnimationFrame(() => requestAnimationFrame(() => { if (!gone) root.current?.setAttribute('data-play', ''); }));
  (document.fonts?.ready ?? Promise.resolve()).then(go, go);
  return () => { gone = true; };
 }, []);
 useEffect(() => {
  if (portrait === undefined) return;
  let gone = false;
  fetch(`${DIR}/${portrait ? 'manifest.m916.json' : 'manifest.json'}`).then(r => r.ok ? r.json() : null)
   .then(m => { if (!gone && m?.frames > 0) setMan({ ...m, m916: portrait }); }).catch(() => {});
  return () => { gone = true; };
 }, [portrait]);

 useEffect(() => {
  const el = root.current, cv = canvas.current, ctx = cv?.getContext('2d');
  if (!el || !cv || !ctx || !man) return;
  const F = man.frames, SET = `${DIR}/${(man.m916 ? m916Hd() : innerWidth > 900) || !man.md ? man.dir ?? 'fr' : man.md}`;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const imgs: HTMLImageElement[] = Array.from({ length: F }, () => new Image());
  let cur = 0, target = 0, raf = 0, live = true, shown = -1;
  const ok = (i?: HTMLImageElement) => !!i && i.complete && i.naturalWidth > 0;
  const near = (k: number) => { for (let d = 0; d < F; d++) { if (ok(imgs[k - d])) return imgs[k - d]; if (ok(imgs[k + d])) return imgs[k + d]; } return null; };
  const draw = (f: number) => {
   const a = Math.floor(f), b = Math.min(F - 1, a + 1), u = f - a, im = near(a);
   if (!im) return;
   const key = a + Math.round(u * 20) / 100; if (key === shown) return; shown = key;
   if (cv.width !== im.naturalWidth) { cv.width = im.naturalWidth; cv.height = im.naturalHeight; }
   ctx.globalAlpha = 1; ctx.drawImage(im, 0, 0, cv.width, cv.height);
   if (u > .01 && ok(imgs[b])) { ctx.globalAlpha = u; ctx.drawImage(imgs[b], 0, 0, cv.width, cv.height); ctx.globalAlpha = 1; }
  };
  const read = () => {
   const r = el.getBoundingClientRect(), eh = el.querySelector<SVGElement>(':scope > svg[data-side="bottom"]')?.getBoundingClientRect().height ?? 0;
   // the scrub's share of scroll; the last HOLD px of the stage keep the end frame, titles, actions and lines (admin 12-03)
   const p = clamp(-r.top / Math.max(1, r.height - innerHeight - eh - holdPx()));
   target = clamp((p - B.take0) / (B.take1 - B.take0)) * (F - 1);
   // the title card and the actions leave quickly; they stop catching clicks once mostly gone
   const o = 1 - clamp(-r.top / (innerHeight * B.uiVh));
   if (ui.current) { ui.current.style.opacity = o.toFixed(3); ui.current.style.transform = `translateY(${(-24 * (1 - o)).toFixed(1)}px)`; ui.current.style.pointerEvents = o > .4 ? '' : 'none'; ui.current.style.visibility = o > .01 ? '' : 'hidden'; }
   el.toggleAttribute('data-moving', p > .005);
   const c = CAPS.find(([, a, b]) => p >= a && p < b); el.setAttribute('data-cap', c ? c[0] : '');
   el.toggleAttribute('data-end', p >= B.end);
  };
  const tick = () => { if (!live) return; cur = still ? target : cur + (target - cur) * .14; /* a light lerp on the frame index: flicks glide, never jump */ if (Math.abs(target - cur) < .01) cur = target; draw(cur); raf = requestAnimationFrame(tick); };
  // frame 1 first (the hero appears at once), then the last, then progressively finer
  const order: number[] = [0, F - 1], seen = new Set(order);
  for (const step of [8, 4, 2, 1]) for (let i = 0; i < F; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
  let next = 0;
  const load = () => { if (!live || next >= order.length) return; const i = order[next++], im = imgs[i]; im.decoding = 'async';
   im.onload = im.onerror = () => { shown = -1; load(); }; im.src = `${SET}/${String(i + 1).padStart(4, '0')}.webp`; };
  load(); setTimeout(() => { for (let k = 0; k < 5; k++) load(); }, 60);
  read(); addEventListener('scroll', read, { passive: true }); addEventListener('resize', read);
  raf = requestAnimationFrame(tick);
  return () => { live = false; cancelAnimationFrame(raf); removeEventListener('scroll', read); removeEventListener('resize', read); imgs.forEach(i => { i.onload = i.onerror = null; i.src = ''; }); };
 }, [man]);

 return <header ref={root} className={v.heroStage} data-m916={man?.m916 || undefined} aria-label="Banana Island Villa: scroll to fly in from the lagoon">
  <div className={v.hero}>
   <canvas ref={canvas} className={v.heroCanvas} width={1920} height={1080} role="img" aria-label="The flight from the Lagos Lagoon to the villa, through the living room and up to the entrance" />
   {/* the end lines: highlight the building as the scrub reaches the entrance view (85 → 100 %) */}
   {man && <HeroLines stage={root} hold={holdPx} src={`${DIR}/${man.m916 ? 'hero-end-lines.m916.svg' : 'hero-end-lines.svg'}`} size={man.m916 ? M916 : H16} from={.85} to={.995} avoid={`.${v.endName}, .${v.endLine}, .${v.endActs} button, .${v.endCredit}`} />}
   <div ref={ui} className={v.heroUi}>
    {/* the film's title card (build_motion.py el_title), now in the sky above the roofline */}
    <div className={`${v.heroText} ${v.mark}`} data-reveal>
     <Motif size={42} ring="#F4EDE0" dot="#E3D3B2" />
     <div className={v.markRow}><span className={v.markSide}>LAGOS</span><Wordmark color="#F4EDE0" accent="#7FB596" label={PROJECT.name} /><span className={v.markSide}>NIGERIA</span></div>
     <h1 className={v.markVilla}>VILLA</h1>
     <Stitch width={260} color="#E3D3B2" center />
     <p className={v.markLine}>{PROJECT.place}</p>
    </div>
    {/* four facts, centred, drawing themselves in on load (Solaire's .points) */}
    <ul className={v.heroPoints} data-reveal>
     {POINTS.map(([ic, k, c], i) => <li key={k} style={{ '--j': i } as React.CSSProperties}><Icon k={ic} size={40} color="#F4EFE6" accent="#7FB596" sw={1.75} /><b>{k}</b><small>{c}</small></li>)}
    </ul>
    <p className={v.heroScroll}>Scroll ↓</p>
   </div>
   {CAPS.map(([id, , , eb, title, at]) => <div key={id} className={v.heroCap} data-id={id} data-at={at} aria-hidden="true">
    <p className={v.heroCapEb}>{eb}</p><p className={v.heroCapTitle}>{title}</p>
   </div>)}
   {/* the end set on the held entrance view (round 4, three layouts): the lock-up centred in the sky band above the roofs,
       the actions and the architects' credit at the foot; deep-green shades, bone type with a deep-green glow */}
   <div className={v.heroEnd} data-v={endv}>
    <div className={v.endBarTop} aria-hidden="true" /><div className={v.endBarBot} aria-hidden="true" />
    <div className={v.endTop}>
     <Motif size={34} ring="#F4EFE6" dot="#E3D3B2" />
     <div className={v.endName}>
      <Wordmark color="#F4EFE6" accent="#7FB596" label={PROJECT.name} className={v.endWm} />
      <span className={v.endVilla}>VILLA</span>
     </div>
     <Stitch width={220} color="#E3D3B2" center />
     <p className={v.endLine}>A home on the Lagos Lagoon</p>
    </div>
    <div className={v.endBot}>
     <p className={v.endCredit}><span>Architecture by</span><img src={`${MEDIA}/brand/davinci-bone.png`} alt="Davinci" width={931} height={254} /></p>
     <div className={v.endActs}>
      <button type="button" data-pri onClick={() => onGo('enquire')}>Enquire</button>
      <button type="button" onClick={() => onGo('film')}>Watch the film</button>
      <button type="button" onClick={() => onGo('floors')}>Explore the floors</button>
     </div>

    </div>
   </div>
  </div>
  <Edge side="bottom" tone="deep" />
 </header>;
}
