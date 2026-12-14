'use client';
// 1 · The opening: ONE continuous drone shot drawn by scroll (admin 2026-11-29, replaces the 7-beat storyboard).
// Sunrise on the building → a swoosh through the plants into the top-floor terrace → a dive onto the Solaire wordmark in
// the pool → a turn under water → surfacing → the low hero view, held, where the hero screen (name, facts, actions) arrives.
// Media contract (public/projects/solaire/README.md): intro/manifest.json = { frames, fps, res, segments, captions? } with
// intro/<res>/0001.webp … and intro/hero.webp. Engine: the ScrollFilm pattern (canvas, eased following, neighbour-frame
// blend). Phones upright (12-14, Parts.tsx usePortrait): intro/manifest.m916.json → intro/m916/v1/{hd,md} (1080 × 1920 / 720 × 1280,
// 24 fps, 313 frames; the page reads frames 1–281 and a 2 s hold: the camera settles at ~11.5 s), its own hold still
// intro/hero.m916.webp and lines intro/lines.m916.json (1080 × 1920). Without a manifest the section shows its designed empty slot under the hero screen.
import { useEffect, useRef, useState } from 'react';
import { HOME, MEDIA, PROJECT, TODO } from './content';
import { I, Icon, Slot, Todo, m916Hd, usePortrait } from './Parts';
import s from './opening.module.css';

type Seg = { t: 'frames'; a: number; b: number; w: number; beat?: string } | { t: 'hold'; im?: string; w: number };
type Cap = { from: number; to: number; id: string };
type Manifest = { frames: number; fps?: number; res?: 'hd' | 'fr'; segments?: Seg[]; captions?: Cap[]; sharpness?: number[]; dir?: string; md?: string; lines?: string; m916?: boolean };

type Line = { id: string; set: 'open' | 'hero'; from: number; to: number; pts: Record<string, ([number, number] | null)[]> };
const REST_MS = 200, AHEAD = 6;
// the first screen's icon row (admin 11-30: "the page looks empty"): only what the drawings show
const SUN = 'M6 34h36M11 40h26M14 34a10 10 0 0 1 20 0M24 15v5M12 21l3.5 3.5M36 21l-3.5 3.5M5 28h5M38 28h5';
// the crest in place of a hotel's stars (admin 11-30): a rising sun (Solaire) with five rays, one per storey
const HORIZON = ['M60 42H6', 'M60 42H114'];   // drawn from the middle out, then the sun rises through it
const SUN_ARCS = ['M36 42a24 24 0 0 1 48 0', 'M48 42a12 12 0 0 1 24 0'];
const RAYS = ['M60 13V3', 'M76.6 18.3l5.7-8.2', 'M43.4 18.3l-5.7-8.2', 'M87.2 32.1l9.4-3.4', 'M32.8 32.1l-9.4-3.4'];   // centre first, then outwards
const POINTS: [string, string, string][] = [[SUN, 'West-facing', 'Sunset sea views'], [I.pool, 'Resort pool', 'For residents'],
 [I.palm, 'Planted terraces', 'Every level'], [I.studio, 'Boutique', 'Five storeys']];   // at rest: glide forward to the sharpest of the next AHEAD frames, landing on a whole frame

// What the captions say. Kept to what the drawings show (SHEETS 102 pool, 107 top-floor terraces).
const CAPTIONS: Record<string, { eyebrow: string; title: string }> = {
 terrace: { eyebrow: 'The top floor', title: 'Terraces under the roof, open to the sea.' },
 pool: { eyebrow: 'The garden', title: 'A pool among the palms, for the residents.' },
};

export default function Opening({ onGo }: { onGo: (id: 'enquire' | 'residence') => void }) {
 const root = useRef<HTMLElement>(null);
 const canvas = useRef<HTMLCanvasElement>(null);
 const hero = useRef<HTMLImageElement>(null);
 const bar = useRef<HTMLSpanElement>(null);
 const svg = useRef<SVGSVGElement>(null);
 const veil = useRef<HTMLDivElement>(null);
 const [man, setMan] = useState<Manifest | null | undefined>(undefined);   // undefined: asking; null: no media yet
 const [cap, setCap] = useState<string>('word');
 const [end, setEnd] = useState(false);
 const portrait = usePortrait();

 useEffect(() => {
  if (portrait === undefined) return;
  let gone = false;
  fetch(`${MEDIA}/intro/${portrait ? 'manifest.m916.json' : 'manifest.json'}`).then(r => r.ok ? r.json() : null)
   .then(m => { if (!gone) setMan(m && m.frames > 0 ? { ...m, m916: portrait } : null); }).catch(() => { if (!gone) setMan(null); });
  return () => { gone = true; };
 }, [portrait]);

 useEffect(() => {
  const el = root.current;
  if (!el || !man) return;
  const N = man.frames, res = man.m916 ? (m916Hd() ? man.dir : man.md) ?? 'm916/v1/md' : man.res ?? 'hd', fps = man.fps ?? 8;
  const segs: Seg[] = man.segments ?? [{ t: 'frames', a: 0, b: N - 1, w: N / fps }];
  const W = segs.reduce((n, g) => n + g.w, 0);
  const caps = man.captions ?? [];
  const cv = canvas.current, ctx = cv?.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const imgs: HTMLImageElement[] = [];
  let cur = 0, target = 0, hold = 0, raf = 0, live = true, shown = -1, moved = 0, snapped = true, segEnd = N - 1;
  const sharp = man.sharpness?.length === N ? man.sharpness : null;
  // lines along the building's edges (intro/lines.json: traced on the first and last frames, followed by optical flow)
  const t0 = performance.now();
  let lines: { l: Line; el: SVGPathElement; key: string }[] = [];
  const tip = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  fetch(`${MEDIA}/intro/${man.m916 ? 'lines.m916.json' : 'lines.json'}`).then(r => r.ok ? r.json() : null).then(j => {
   const g = svg.current; if (!j || !g || !live) return;
   tip.setAttribute('r', '3.2'); tip.setAttribute('class', s.tip);
   lines = (j.lines as Line[]).filter(l => l.id !== 'core' && l.set !== 'hero').map(l => {   // the core's vertical would cut through the wordmark; no lines on the hero (admin 11-29)
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('class', s.ln); el.setAttribute('pathLength', '1'); el.dataset.set = l.set; g.appendChild(el);
    return { l, el, key: '' };
   });
   g.appendChild(tip);
  }).catch(() => {});
  const ptsAt = (l: Line, f: number) => {
   const a = l.pts[String(Math.floor(f))], b = l.pts[String(Math.ceil(f))], u = f - Math.floor(f);
   if (!a) return b; if (!b || u < .01) return a;
   return a.map((p, i) => p && b[i] ? [p[0] + (b[i]![0] - p[0]) * u, p[1] + (b[i]![1] - p[1]) * u] as [number, number] : null);
  };
  const pathOf = (pts: ([number, number] | null)[]) => {
   let d = '', pen = false;
   for (const p of pts) { if (!p) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`; pen = true; }
   return d;
  };
  const ease = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const drawLines = (f: number) => {
   const load = still ? 1 : Math.min(1, (performance.now() - t0 - 250) / 1900);   // the first screen draws itself on load
   let tipAt: DOMPoint | null = null, openOn = 0;
   lines.forEach(({ l, el }, i) => {
    let prog = 0, op = 0;
    if (l.set === 'open') {
     if (f <= l.to) { prog = ease(load * 1.7 - i * .1); op = Math.min(1, (l.to - f) / 6) * (f > 0.5 ? 1 : 1); }
    } else if (f >= l.from) { prog = hold > 0 ? 1 : ease((f - l.from) / Math.max(1, N - 1 - l.from)); op = 1; }
    if (op <= 0 || prog <= 0) { el.style.opacity = '0'; return; }
    const pts = ptsAt(l, Math.min(f, l.set === 'open' ? l.to : N - 1));
    if (!pts) { el.style.opacity = '0'; return; }
    const d = pathOf(pts); if (d !== lines[i].key) { el.setAttribute('d', d); lines[i].key = d; }
    el.style.strokeDashoffset = String(1 - prog); el.style.opacity = String(op);
    if (l.set === 'open' && prog > 0 && prog < 1 && !tipAt && l.id === 'roof') { try { tipAt = el.getPointAtLength(el.getTotalLength() * prog); } catch { /* */ } }
    if (l.set === 'open') openOn = Math.max(openOn, op);
   });
   if (tipAt) { tip.setAttribute('cx', String((tipAt as DOMPoint).x)); tip.setAttribute('cy', String((tipAt as DOMPoint).y)); tip.style.opacity = '1'; } else tip.style.opacity = '0';
   if (veil.current) veil.current.style.opacity = String((1 - ease(f / 9)) * (.62 + .38 * (1 - ease(load))));   // dark at first, settles, lifts as the flight begins
   void openOn;
  };
  const ok = (i?: HTMLImageElement) => !!i && i.complete && i.naturalWidth > 0;
  const near = (k: number) => { for (let d = 0; d < 40; d++) { if (ok(imgs[k - d])) return imgs[k - d]; if (ok(imgs[k + d])) return imgs[k + d]; } return null; };
  const draw = (f: number) => {
   if (!ctx || !cv) return;
   const a = Math.floor(f), b = Math.min(N - 1, a + 1), u = f - a, im = near(a);
   if (!im) return;
   const key = a + Math.round(u * 20) / 100;
   if (key === shown) return; shown = key;
   if (cv.width !== im.naturalWidth) { cv.width = im.naturalWidth; cv.height = im.naturalHeight; }
   ctx.globalAlpha = 1; ctx.drawImage(im, 0, 0, cv.width, cv.height);
   if (u > .01 && ok(imgs[b])) { ctx.globalAlpha = u; ctx.drawImage(imgs[b], 0, 0, cv.width, cv.height); ctx.globalAlpha = 1; }
  };
  const read = () => {
   const r = el.getBoundingClientRect();
   const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
   if (bar.current) bar.current.style.transform = `scaleX(${p})`;
   // scroll → (segment, its progress) → frame index or the hold's progress; film time for the captions
   let t = p * W, film = 0; hold = 0;
   for (const g of segs) {
    if (t <= g.w || g === segs[segs.length - 1]) {
     const q = Math.min(1, Math.max(0, t / g.w));
     if (g.t === 'frames') { target = g.a + q * (g.b - g.a); film += q * g.w; segEnd = g.b; }
     else { target = N - 1; hold = q; }
     break;
    }
    t -= g.w; if (g.t === 'frames') { film += g.w; target = g.b; }
   }
   const c = caps.find(x => film >= x.from && film < x.to && hold === 0);
   setCap(c ? c.id : '');
   setEnd(hold > .25 || p >= .995);
   moved = performance.now(); snapped = false;
  };
  const tick = () => {
   if (!live) return;
   // scrolling has stopped: never rest on a blend or a motion-blurred frame; glide on to the sharpest whole frame just ahead
   if (!snapped && performance.now() - moved > REST_MS) {
    snapped = true;
    if (hold === 0) {
     const f0 = Math.ceil(target - .001), f1 = Math.min(segEnd, f0 + AHEAD);
     let best = Math.min(f0, segEnd);
     if (sharp) for (let k = f0; k <= f1; k++) if (sharp[k] > sharp[best] * 1.04) best = k;
     target = best;
    }
   }
   cur = still ? target : cur + (target - cur) * .14;
   if (snapped && Math.abs(target - cur) < .02) cur = target;
   draw(cur); drawLines(cur);
   if (hero.current) {   // the held hero: the sharp still fades in over the last frame, with a slow settle
    const e = Math.min(1, hold / .45), z = 1.05 - .05 * Math.min(1, hold);
    hero.current.style.opacity = String(e * e * (3 - 2 * e));
    hero.current.style.transform = still ? 'none' : `scale(${z})`;
   }
   raf = requestAnimationFrame(tick);
  };
  for (let i = 0; i < N; i++) {
   const im = new Image(); im.decoding = 'async';
   if (i === 0) { im.fetchPriority = 'high'; im.onload = () => { shown = -1; draw(cur); }; }
   im.src = `${MEDIA}/intro/${res}/${String(i + 1).padStart(4, '0')}.webp`; imgs.push(im);
  }
  read();
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', read);
  raf = requestAnimationFrame(tick);
  el.setAttribute('data-in', '');
  return () => { live = false; cancelAnimationFrame(raf); lines.forEach(x => x.el.remove()); tip.remove(); removeEventListener('scroll', read); removeEventListener('resize', read); imgs.forEach(i => { i.src = ''; }); };
 }, [man]);

 const heldIm = man?.segments?.find(g => g.t === 'hold') as { im?: string } | undefined;
 const total = man ? (man.segments ?? []).reduce((n, g) => n + g.w, 0) || man.frames / (man.fps ?? 8) : 0;

 return <section ref={root} className={s.opening} aria-label={PROJECT.name} data-film={man ? '' : undefined} data-m916={man?.m916 || undefined} data-end={end || man === null || undefined}
  style={man ? { '--secs': total } as React.CSSProperties : undefined}>
  <div className={s.pin}>
   {man ? <>
    <canvas ref={canvas} className={s.canvas} width={854} height={480} aria-label="A drone flight from sunrise over Solaire Residence, through the top-floor terrace and into the pool" />
    {heldIm?.im && <img ref={hero} className={s.held} src={`${MEDIA}/intro/${heldIm.im}`} alt="" aria-hidden="true" />}
    <div className={s.scrimTop} aria-hidden="true" /><div className={s.scrimBot} aria-hidden="true" />
    <div ref={veil} className={s.veil} aria-hidden="true" />
    <svg ref={svg} className={s.lines} viewBox={man.m916 ? '0 0 1080 1920' : '0 0 1280 720'} preserveAspectRatio="xMidYMid slice" aria-hidden="true" />
   </> : <Slot name="" eyebrow="" />}

   {man && <div className={s.word} data-on={cap === 'word' || undefined} aria-hidden={cap !== 'word'}>
    <div className={s.crown}>
     <svg className={s.crest} viewBox="0 0 120 46" aria-hidden="true">
      <defs><clipPath id="sol-sky"><rect x="0" y="-30" width="120" height="71.4" /></clipPath></defs>
      {HORIZON.map((d, i) => <path key={i} className={s.hz} d={d} pathLength={1} />)}
      <g clipPath="url(#sol-sky)"><g className={s.sun}>{SUN_ARCS.map((d, i) => <path key={i} className={s.arc} d={d} />)}</g></g>
      {RAYS.map((d, i) => <path key={i} className={s.ray} d={d} pathLength={1} style={{ '--k': i } as React.CSSProperties} />)}
     </svg>
     <p className={s.rank}>Private Residences</p>
    </div>
    <p className={s.wordmark} aria-label="Solaire">{'Solaire'.split('').map((c, i) => <span key={i} style={{ '--i': i } as React.CSSProperties} aria-hidden="true">{c}</span>)}</p>
    <p className={`${s.eye} ${s.coast}`}>{PROJECT.coast}</p>
    <span className={s.rule} aria-hidden="true" />
    <ul className={s.points}>{POINTS.map(([d, k, v], i) => <li key={k} style={{ '--j': i } as React.CSSProperties}><Icon d={d} className={s.pIcon} /><b>{k}</b><small>{v}</small></li>)}</ul>
    <p className={s.scroll}>Scroll <span aria-hidden="true">↓</span></p>
   </div>}
   {man && Object.entries(CAPTIONS).map(([id, c]) => <div key={id} className={s.cap} data-on={cap === id || undefined} aria-hidden={cap !== id}>
    <p className={s.eye}>{c.eyebrow}</p><h2 className={s.capTitle}>{c.title}</h2>
   </div>)}

   <div className={s.hero} aria-hidden={!(end || man === null)}>
    <div>
     <p className={s.eye}>{PROJECT.coast}</p>
     <h1 className={s.heroWord}><span className={s.heroFill}>Solaire</span><i>Residence</i></h1>
     <div className={s.heroTag}><Todo>Place line: {TODO.place}</Todo></div>
    </div>
    <div className={s.heroBot}>
     {/* facts: content.ts HOME (SHEETS 105, COPY) */}
     <dl className={s.facts}>
      <div><dd>{HOME.area}</dd><dt>{HOME.areaFt}</dt></div>
      <div><dd>{HOME.beds} bedrooms</dd><dt>Suite {HOME.id}</dt></div>
      <div><dd>Level {HOME.floor}</dd><dt>Of five</dt></div>
      <div><dd>West to the sea</dd><dt>And south</dt></div>
     </dl>
     <div className={s.cta}>
      <button type="button" className={s.pri} onClick={() => onGo('enquire')}>Enquire</button>
      <button type="button" className={s.sec} onClick={() => onGo('residence')}>Explore the residence</button>
     </div>
    </div>
   </div>

   {man && <>
    <button type="button" className={s.skip} onClick={() => { const el = root.current; if (el) scrollTo({ top: el.getBoundingClientRect().bottom + scrollY - innerHeight, behavior: 'smooth' }); }}>Skip <span aria-hidden="true">↓</span></button>
    <span className={s.bar}><span ref={bar} /></span>
   </>}
  </div>
 </section>;
}
