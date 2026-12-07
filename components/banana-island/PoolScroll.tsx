'use client';
// Scrolling-3 (admin naming 12-03): "The pool terrace" (admin 12-03: "add scrolling 3 widget"). A pinned full-screen stage:
// scroll scrubs the take from the EMPTY pool terrace to the furnished one (loungers, furniture, side table, then the cocktail
// and the sunglasses pop in); scrolling back reverses it. Engine as Solaire's ScrollFilm: the take cut into WebP frames
// drawn on a canvas (smoothest and most reliable for scrubbing, desktop and touch), eased following, neighbour-frame blend.
// Video only (admin 12-03, "keep just video"): no stills over the take; the 1080p last frame is the cards' backdrop.
// Media (public/projects/banana-island-villa/pool/, from data/projects/Nigeria-Lagoon-Villa):
//   hd/0001…0097.webp  x910/video/1080p/Scrolling-3.v1.take1.1080p.webp (1920 × 1080): screens wider than 900 css px
//   md/0001…0097.webp  x910/video/1080p/Scrolling-3.v1.take1.1080p.1280.webp (1280 × 720): phones and narrow windows
//   fr/                the 480p draft frames (unused now)
//   m916/v1/hd|md/0001…0105.webp  (12-07, phones upright, Parts.tsx usePortrait) x910/video/1080p/Scrolling-3.m916.v2.magi2.take2
//     (1080 × 1920 / 720 × 1280; MAGI-2, 25 fps, locked camera): the loungers, the table, the towel, the drink and the sunglasses
//     settle in by ~3.8 s and the rest is still; no end snap (its last frames differ by < 0.3 grey levels). Frames 1–105 (4.2 s).
// Loading is progressive: frame 1 first, then every 8th, every 4th, every 2nd, then the rest, so a scrub always finds a
// near frame.
// Caption: 540 m² outdoor area and the 16 × 5 m pool, sheet A101 (content plan).
// Admin 12-03: the page's close lives on this stage. Beats (share of the pinned scroll):
//   0–.62 the take scrubs (empty → furnished); .20 the caption leaves; .27 "Take the villa with you" (downloads) arrives
//   on the RIGHT while the loungers and furniture pop in; .42 the enquiry card arrives from the LEFT, before the cocktail
//   lands (both top-aligned, so the cocktail and sunglasses at the lower left stay in view); from .62 the last frame
//   holds; both cards stay until the stage unpins. Phones (≤ 760 px): the downloads rise as a bottom sheet over the picture; the form
//   is NOT pinned (keyboard + sticky stage is unreliable), it follows the stage on the deep band.
//   Phones upright with the 9:16 take (12-07): the table, drink and sunglasses arrive at the LOWER LEFT, under where the downloads
//   sheet rises, so the sheet waits until the take has finished (.66) and the furnished terrace is seen whole first.
import { useEffect, useRef, useState } from 'react';
import { MEDIA } from './content';
import { Edge, m916Hd, usePortrait, type Tone } from './Parts';
import { Motif, Stitch } from './Brand';
import { DownloadsPanel, EnquiryCard } from './Closing';
import v from './villa.module.css';

// the take's last four frames (94–97) jump: the generator snaps onto its end image (a ~10× frame-to-frame difference,
// shifted and re-sharpened) and that read as a "switch to image" (admin 12-03). The stage uses frames 1–93 and holds 93.
const N16 = 93, N916 = 105;
const dirFor = (m916: boolean) => `${MEDIA}/pool/${m916 ? `m916/v1/${m916Hd() ? 'hd' : 'md'}` : innerWidth > 900 ? 'hd' : 'md'}`;
// frame 1, then every 8th, 4th, 2nd, then all: the order the frames are requested in
const orderFor = (N: number) => { const o: number[] = [0], seen = new Set(o); for (const step of [8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!seen.has(i)) { seen.add(i); o.push(i); } if (!seen.has(N - 1)) o.splice(1, 0, N - 1); return o; };
// admin 12-03 (2): the cards arrive DURING the pop-up phase, both at the same height (the 9:16 take: the downloads after it, above)
const B = { take0: 0, take1: .62, cap: .20, dl: .27, form: .42 }, DL916 = .66;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export default function PoolScroll({ top, bottom }: { top: Tone; bottom: Tone }) {
 const root = useRef<HTMLElement>(null);
 const canvas = useRef<HTMLCanvasElement>(null);
 const bar = useRef<HTMLSpanElement>(null);
 const [phone, setPhone] = useState(false);
 useEffect(() => { const m = matchMedia('(max-width: 760px)'), f = () => setPhone(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
 const portrait = usePortrait();

 useEffect(() => {
  const el = root.current, cv = canvas.current, ctx = cv?.getContext('2d');
  if (!el || !cv || !ctx || portrait === undefined) return;
  const m916 = portrait, N = m916 ? N916 : N16, ORDER = orderFor(N), dl = m916 ? DL916 : B.dl;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const imgs: HTMLImageElement[] = [];
  let cur = 0, target = 0, raf = 0, live = true, shown = -1, p = 0;
  const ok = (i?: HTMLImageElement) => !!i && i.complete && i.naturalWidth > 0;
  const near = (k: number) => { for (let d = 0; d < N; d++) { if (ok(imgs[k - d])) return imgs[k - d]; if (ok(imgs[k + d])) return imgs[k + d]; } return null; };
  const draw = (f: number) => {
   const a = Math.floor(f), b = Math.min(N - 1, a + 1), u = f - a, im = near(a);
   if (!im) return;
   const key = a + Math.round(u * 20) / 100;
   if (key === shown) return; shown = key;
   if (cv.width !== im.naturalWidth) { cv.width = im.naturalWidth; cv.height = im.naturalHeight; }
   ctx.globalAlpha = 1; ctx.drawImage(im, 0, 0, cv.width, cv.height);
   if (u > .01 && ok(imgs[b])) { ctx.globalAlpha = u; ctx.drawImage(imgs[b], 0, 0, cv.width, cv.height); ctx.globalAlpha = 1; }
  };
  const read = () => {
   // progress ends where the curved bottom edge reaches the screen, so the furnished view is whole at 100 %; the last stretch
   // of scroll (the edge's height) holds it while the next band's curve rises over it
   const r = el.getBoundingClientRect(), eh = el.querySelector<SVGElement>(':scope > svg[data-side="bottom"]')?.getBoundingClientRect().height ?? 0;
   p = clamp(-r.top / Math.max(1, r.height - innerHeight - eh));
   target = clamp((p - B.take0) / (B.take1 - B.take0)) * (N - 1);
   if (bar.current) bar.current.style.transform = `scaleX(${p})`;
   el.toggleAttribute('data-done', p >= .97);
   el.toggleAttribute('data-cocktail', p >= B.cap);   // the caption leaves before the cocktail and sunglasses pop in at the lower left
   el.toggleAttribute('data-dl', p >= dl);
   el.toggleAttribute('data-form', p >= B.form);
  };
  const tick = () => {
   if (!live) return;
   cur = still ? target : cur + (target - cur) * .18;
   if (Math.abs(target - cur) < .01) cur = target;
   draw(cur);
   raf = requestAnimationFrame(tick);
  };
  const DIR = dirFor(m916);
  for (let i = 0; i < N; i++) imgs.push(new Image());
  // progressive: a few requests at a time, in ORDER; every arrival redraws if it is nearer the wanted frame
  let next = 0;
  const load = () => { if (!live || next >= ORDER.length) return; const i = ORDER[next++], im = imgs[i]; im.decoding = 'async';
   im.onload = im.onerror = () => { shown = -1; load(); }; im.src = `${DIR}/${String(i + 1).padStart(4, '0')}.webp`; };
  for (let k = 0; k < 6; k++) load();
  read();
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', read);
  raf = requestAnimationFrame(tick);
  return () => { live = false; cancelAnimationFrame(raf); removeEventListener('scroll', read); removeEventListener('resize', read); imgs.forEach(i => { i.src = ''; }); };
 }, [phone, portrait]);

 const skip = () => { const el = root.current; if (el) scrollTo({ top: el.getBoundingClientRect().bottom + scrollY - innerHeight, behavior: 'smooth' }); };
 return <><section ref={root} id="pool-terrace" className={v.pool} aria-label="Scrolling-3, the pool terrace: scroll to furnish it, from the empty terrace to loungers, a side table and a cocktail by the water; then downloads and the enquiry" data-phone={phone || undefined} data-m916={portrait || undefined}>
  <Edge side="top" tone={top} />
  <div className={v.pin}>
   <canvas ref={canvas} className={v.poolMedia} width={1920} height={1080} role="img" aria-label="The pool terrace, furnishing itself as you scroll" />
   <div className={v.poolCap} data-reveal>
    <Motif size={40} ring="#F4EDE0" dot="#E3D3B2" />
    <p className={v.poolName}>The pool terrace</p>
    <Stitch width={200} color="#E3D3B2" />
    <p className={v.poolFact}>540 m² outdoor · pool 16 × 5 m</p>
   </div>
   <div className={v.overDl}><DownloadsPanel /></div>
   {!phone && <div className={v.overForm}><EnquiryCard /></div>}
   <button type="button" className={v.skip} onClick={skip}>Skip <span aria-hidden="true">↓</span></button>
   <span className={v.bar}><span ref={bar} /></span>
  </div>
  <Edge side="bottom" tone={bottom} />
 </section>{phone && <div className={v.formAfter}><EnquiryCard /></div>}</>;
}
