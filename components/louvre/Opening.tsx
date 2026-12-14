'use client';
// 1 · The intro: ONE continuous move drawn by scroll, "rain of light" (checkpoint 1, 2026-12-06). Sun stars falling
// through the Louvre dome's lattice → out under the rim over the still water → the turn to the terraced residences of
// Saadiyat Grove → a glide along the stepped terraces → over the sunset deck's infinity pool → the held hero view of the
// residences with the dome beyond, where the hero screen (name, facts, actions) arrives.
// Media contract (public/projects/louvre/README.md): intro/manifest.json = { frames, fps, res, segments, captions? } with
// intro/<res>/0001.webp … and intro/hero.webp; intro/lines.json for the gold lines (edge detection on the frames).
// Phones upright (≤ 760 px, Parts.tsx usePortrait, 12-14): intro/manifest.m916.json + intro/m916/v1/{hd,md}/ (1080 × 1920 / 720 × 1280, 24 fps,
// 337 frames; md under 428 css px). No lines.json for the phone take: it draws no gold lines on the footage, only the end lines
// intro/hero-end-lines.m916.svg (slab edges on its last frame), drawn as the film settles on the held frame.
// Without a manifest the section shows its designed empty slot under the hero screen.
import { useEffect, useRef, useState } from 'react';
import { BUILDING, MEDIA, PROJECT } from './content';
import { I, Icon, Slot, m916Hd, usePortrait } from './Parts';
import IntroMotion, { type MotionApi } from './IntroMotion';
import s from './opening.module.css';

type Seg = { t: 'frames'; a: number; b: number; w: number; beat?: string } | { t: 'hold'; im?: string; w: number };
type Cap = { from: number; to: number; id: string };
type Manifest = { frames: number; fps?: number; res?: 'hd' | 'fr'; segments?: Seg[]; captions?: Cap[]; sharpness?: number[]; m916?: boolean };

type Line = { id: string; set: 'open' | 'hero'; from: number; to: number; layer?: number; d?: number; pts: Record<string, ([number, number] | null)[]> };
const REST_MS = 200, AHEAD = 6, WORD_T = 0.9;
// 12-08 admin: "we scroll for too long and nothing happens, the building just changes sharpness… a transition from video
// to image in the end; we don't need it". The manifest's hold (4 s of scroll on the last frame, with intro/hero.webp fading
// in over it and settling from 105 %) is shortened, and the still is no longer drawn: the film's own last frame stays.
// Then (admin 12-08, second note: "we scroll past the hero shot with titles… titles appear first, then we scroll lower"):
// the hero titles start LEAD s of film before the last frame, so they arrive as the film settles, and the hold after it
// (HOLD s of scroll, 55svh each) covers their entrance plus about one screen of reading before the pin lets go.
const HOLD_MAX = 2.2, LEAD = .4;
// the crest (in place of a hotel's stars): the dome as one shallow arc over the water line, light falling through it
const HORIZON = ['M60 42H6', 'M60 42H114'];   // drawn from the middle out, then the dome rises through it
const SUN_ARCS = ['M24 42Q60 6 96 42', 'M36 42Q60 18 84 42'];
const RAYS = ['M60 26V38', 'M51 28l-2.5 10', 'M69 28l2.5 10', 'M43 32l-4 7', 'M77 32l4 7'];   // centre first, then outwards
// the first screen's icon row: four facts that make sense (content.ts sources)
const POINTS: [string, string, string][] = [[I.dome, 'Louvre Abu Dhabi', 'Minutes from your door'], [I.pool, 'Sunset deck', 'Infinity pool'],
 [I.lift, 'Glass lifts', 'Double-height lobby'], [I.frame, 'Cultural District', 'Saadiyat Island']];   // BROCHURE p.27, p.33, p.61

// What the captions say, in film order (BROCHURE p.33: the sunset deck and its infinity pool).
const CAPTIONS: Record<string, { eyebrow: string; title: string }> = {
 terraces: { eyebrow: 'Saadiyat Grove', title: 'Terraces that look onto a museum.' },
 deck: { eyebrow: 'The sunset deck', title: 'An infinity pool facing the Louvre.' },
};

export default function Opening({ onGo }: { onGo: (id: 'enquire' | 'residence') => void }) {
 const root = useRef<HTMLElement>(null);
 const canvas = useRef<HTMLCanvasElement>(null);
 const bar = useRef<HTMLSpanElement>(null);
 const svg = useRef<SVGSVGElement>(null);
 const veil = useRef<HTMLDivElement>(null);
 const motion = useRef<MotionApi | null>(null);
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
  const m916 = !!man.m916, N = man.frames, res = m916 ? `m916/v1/${m916Hd() ? 'hd' : 'md'}` : man.res ?? 'hd', fps = man.fps ?? 8;
  const segs: Seg[] = (man.segments ?? [{ t: 'frames', a: 0, b: N - 1, w: N / fps }]).map(g => g.t === 'hold' ? { ...g, w: Math.min(g.w, HOLD_MAX) } : g);
  const W = segs.reduce((n, g) => n + g.w, 0), FW = segs.reduce((n, g) => n + (g.t === 'frames' ? g.w : 0), 0);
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
  (m916 ? Promise.resolve(null) : fetch(`${MEDIA}/intro/lines.json`).then(r => r.ok ? r.json() : null)).then(j => {
   const g = svg.current; if (!j || !g || !live) return;
   tip.setAttribute('r', '3.2'); tip.setAttribute('class', s.tip);
   lines = (j.lines as Line[]).filter(l => l.id !== 'core' && l.set !== 'hero').map(l => {   // the core's vertical would cut through the wordmark; no lines on the hero (admin 11-29)
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('class', s.ln); el.setAttribute('pathLength', '1'); el.dataset.set = l.set; if (l.layer) el.dataset.layer = String(l.layer); g.appendChild(el);
    return { l, el, key: '' };
   });
   g.appendChild(tip);
   if (lines.some(x => x.l.layer)) el.setAttribute('data-lines', '');   // the cage's stars traced on the footage: the motion layer's flat grid steps aside
  }).catch(() => {});
  // phone end lines: the slab edges of the last frame (intro/hero-end-lines.m916.svg, 1080 × 1920), drawn in data-order as the film
  // settles on its held frame; a missing file draws nothing
  let endLn: { el: SVGPathElement; a: number[]; b: number[]; k: number }[] = [];
  if (m916) fetch(`${MEDIA}/intro/hero-end-lines.m916.svg`).then(r => r.ok ? r.text() : '').then(x => {
   const g = svg.current; if (!x || !g || !live) return;
   // the facts and buttons stand on the lower fifth of the phone screen: edges lower than 75 % of the height stay undrawn
   const ls = [...new DOMParser().parseFromString(x, 'image/svg+xml').querySelectorAll('line')].filter(l => Math.max(+l.getAttribute('y1')!, +l.getAttribute('y2')!) <= 1440);
   endLn = ls.map((l, i) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('class', s.ln); el.dataset.set = 'hero'; el.style.strokeDasharray = 'none'; g.appendChild(el);
    return { el, a: [+l.getAttribute('x1')!, +l.getAttribute('y1')!], b: [+l.getAttribute('x2')!, +l.getAttribute('y2')!], k: +(l.getAttribute('data-order') ?? i + 1) };
   });
  }).catch(() => {});
  let lnShown = -1;
  const drawEnd = (q: number) => {   // q 0…1: the end lines' share
   if (!endLn.length || q === lnShown) return; lnShown = q;
   const n = endLn.length;
   endLn.forEach(({ el, a, b, k }) => {
    const pr = ease((q * (n * .5 + .5) - (k - 1) * .5) / 1);   // each line gets one unit, the next starts half way
    if (pr <= 0) { el.style.opacity = '0'; return; }
    el.setAttribute('d', `M${a[0]} ${a[1]}L${(a[0] + (b[0] - a[0]) * pr).toFixed(1)} ${(a[1] + (b[1] - a[1]) * pr).toFixed(1)}`); el.style.opacity = '1';
   });
  };
  const ptsAt = (l: Line, f: number) => {
   const a = l.pts[String(Math.floor(f))], b = l.pts[String(Math.ceil(f))], u = f - Math.floor(f);
   if (!a) return b; if (!b || u < .01) return a;
   return a.map((p, i) => p && b[i] ? [p[0] + (b[i]![0] - p[0]) * u, p[1] + (b[i]![1] - p[1]) * u] as [number, number] : null);
  };
  // the draw-on cuts the polyline itself at `prog` of its length (a dash with pathLength under non-scaling-stroke is
  // counted in screen px in WebKit, so lines stopped ~11% short at 1440 px)
  const pathOf = (pts: ([number, number] | null)[], prog = 1) => {
   let total = 0;
   for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k]; if (a && b) total += Math.hypot(b[0] - a[0], b[1] - a[1]); }
   let left = total * Math.min(1, Math.max(0, prog)), d = '', pen = false;
   for (let k = 0; k < pts.length; k++) {
    const p = pts[k]; if (!p) { pen = false; continue; }
    if (!pen) { d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}`; pen = true; continue; }
    const a = pts[k - 1]!, L = Math.hypot(p[0] - a[0], p[1] - a[1]);
    if (L <= left) { d += `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`; left -= L; continue; }
    const u = L > 0 ? left / L : 0; d += `L${(a[0] + (p[0] - a[0]) * u).toFixed(1)} ${(a[1] + (p[1] - a[1]) * u).toFixed(1)}`; break;
   }
   return d;
  };
  const ease = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const drawLines = (f: number) => {
   const load = still ? 1 : Math.min(1, (performance.now() - t0 - 250) / 1900);   // the first screen draws itself on load
   const lload = still ? 1 : Math.min(1, (performance.now() - t0 - 250) / 2400);   // the gold lines: corners first, every line completes
   let tipAt: DOMPoint | null = null, openOn = 0;
   lines.forEach(({ l, el }, i) => {
    let prog = 0, op = 0;
    if (l.set === 'open') {
     if (f <= l.to) { prog = l.d !== undefined ? ease((lload - .06 - l.d * .5) / .4) : ease(load * 1.7 - i * .1); op = Math.min(1, (l.to - f) / Math.max(.5, Math.min(6, l.to * .5))); }   // short-lived lines fade over fewer frames, so none starts dimmed; lines over the right-edge index end at frame 1.1, before it shows (film t .05 s)
    } else if (f >= l.from) { prog = hold > 0 ? 1 : ease((f - l.from) / Math.max(1, N - 1 - l.from)); op = 1; }
    if (op <= 0 || prog <= 0) { el.style.opacity = '0'; return; }
    const pts = ptsAt(l, Math.min(f, l.set === 'open' ? l.to : N - 1));
    if (!pts) { el.style.opacity = '0'; return; }
    const d = pathOf(pts, prog); if (d !== lines[i].key) { el.setAttribute('d', d); lines[i].key = d; }
    el.style.strokeDasharray = 'none'; el.style.opacity = String(op);
    if (l.set === 'open' && prog > 0 && prog < 1 && !tipAt && l.id === 'roof') { try { tipAt = el.getPointAtLength(el.getTotalLength()); } catch { /* */ } }
    if (l.set === 'open') openOn = Math.max(openOn, op);
   });
   if (tipAt) { tip.setAttribute('cx', String((tipAt as DOMPoint).x)); tip.setAttribute('cy', String((tipAt as DOMPoint).y)); tip.style.opacity = '1'; } else tip.style.opacity = '0';
   if (veil.current) veil.current.style.opacity = String((1 - ease(f / 9)) * (.62 + .38 * (1 - ease(load))));   // dark at first, settles, lifts as the flight begins
   void openOn;
  };
  // frame index → seconds of film (the frame segments in order), for the motion layer
  const filmAt = (f: number) => { let acc = 0; for (const g of segs) { if (g.t !== 'frames') continue; if (f <= g.b) return acc + Math.min(1, Math.max(0, (f - g.a) / Math.max(1, g.b - g.a))) * g.w; acc += g.w; } return acc; };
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
   setCap(c ? c.id : film < WORD_T && hold === 0 ? 'word' : '');   // the first screen holds until the flight begins
   setEnd(hold > 0 || film >= FW - LEAD || p >= .995);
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
   if (m916) drawEnd(hold > 0 ? 1 : ease((filmAt(cur) - (FW - 1.6)) / 1.6));
   motion.current?.(filmAt(cur), hold, still ? 1 : Math.min(1, (performance.now() - t0) / 2200));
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
  return () => { live = false; cancelAnimationFrame(raf); lines.forEach(x => x.el.remove()); endLn.forEach(x => x.el.remove()); tip.remove(); removeEventListener('scroll', read); removeEventListener('resize', read); imgs.forEach(i => { i.src = ''; }); };
 }, [man]);

 const total = man ? (man.segments ?? []).reduce((n, g) => n + (g.t === 'hold' ? Math.min(g.w, HOLD_MAX) : g.w), 0) || man.frames / (man.fps ?? 8) : 0;

 return <section ref={root} className={s.opening} aria-label={PROJECT.name} data-film={man ? '' : undefined} data-end={end || man === null || undefined} data-night={man === null || undefined} data-m916={man?.m916 || undefined}
  style={man ? { '--secs': total } as React.CSSProperties : undefined}>
  <div className={s.pin}>
   {man ? <>
    <canvas ref={canvas} className={s.canvas} width={854} height={480} aria-label="Light through the Louvre dome, then a flight over the water to the terraced residences and their sunset deck" />
    <div className={s.scrimTop} aria-hidden="true" /><div className={s.scrimBot} aria-hidden="true" />
    <div ref={veil} className={s.veil} aria-hidden="true" />
    <IntroMotion api={motion} />
    <svg ref={svg} className={s.lines} viewBox={man.m916 ? '0 0 1080 1920' : '0 0 1280 720'} preserveAspectRatio="xMidYMid slice" aria-hidden="true" />
   </> : <Slot name="Rain of light" eyebrow="Scroll 1 · the intro film coming" />}

   {man && <div className={s.word} data-on={cap === 'word' || undefined} aria-hidden={cap !== 'word'}>
    <div className={s.crown}>
     <svg className={s.crest} viewBox="0 0 120 46" aria-hidden="true">
      <defs><clipPath id="lv-sky"><rect x="0" y="-30" width="120" height="71.4" /></clipPath></defs>
      {HORIZON.map((d, i) => <path key={i} className={s.hz} d={d} pathLength={1} />)}
      <g clipPath="url(#lv-sky)"><g className={s.sun}>{SUN_ARCS.map((d, i) => <path key={i} className={s.arc} d={d} />)}</g></g>
      {RAYS.map((d, i) => <path key={i} className={s.ray} d={d} pathLength={1} style={{ '--k': i } as React.CSSProperties} />)}
     </svg>
     <p className={s.rank}>Abu Dhabi · Residences</p>
    </div>
    <p className={s.wordmark} aria-label="Louvre">{'Louvre'.split('').map((c, i) => <span key={i} style={{ '--i': i } as React.CSSProperties} aria-hidden="true">{c}</span>)}</p>
    <p className={`${s.eye} ${s.coast}`}>{PROJECT.district}</p>
    <span className={s.rule} aria-hidden="true" />
    <ul className={s.points}>{POINTS.map(([d, k, v], i) => <li key={k} style={{ '--j': i } as React.CSSProperties}><Icon d={d} className={s.pIcon} /><b>{k}</b><small>{v}</small></li>)}</ul>
    <p className={s.scroll}>Scroll <span aria-hidden="true">↓</span></p>
   </div>}
   {man && Object.entries(CAPTIONS).map(([id, c]) => <div key={id} className={s.cap} data-on={cap === id || undefined} aria-hidden={cap !== id}>
    <p className={s.eye}>{c.eyebrow}</p><h2 className={s.capTitle}>{c.title}</h2>
   </div>)}

   <div className={s.hero} aria-hidden={!(end || man === null)}>
    <div>
     <p className={s.eye}>{PROJECT.district}</p>
     <h1 className={s.heroWord}><span className={s.heroFill}>Louvre Abu Dhabi</span><i>Residences</i></h1>
     <p className={s.heroTag}>By {PROJECT.developer} · {PROJECT.island}</p>
    </div>
    <div className={s.heroBot}>
     {/* facts: content.ts (AG03, BROCHURE) */}
     <dl className={s.facts}>
      <div><dd>Studios to 2 bed</dd><dt>+ maid&apos;s room</dt></div>
      <div><dd>{BUILDING.range}</dd><dt>Home sizes</dt></div>
      <div><dd>Freehold</dd><dt>Every nationality</dt></div>
      <div><dd>The Louvre</dd><dt>Minutes away</dt></div>
     </dl>
     <div className={s.cta}>
      <button type="button" className={s.pri} onClick={() => onGo('enquire')}>Enquire</button>
      <button type="button" className={s.sec} onClick={() => onGo('residence')}>Explore the homes</button>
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
