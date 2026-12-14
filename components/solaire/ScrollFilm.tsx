'use client';
// A scroll-driven frame film (ported from Oystra's BuildScroll): one take, or two joined on a shared frame, cut into
// WebP frames and drawn on a canvas by scroll position, with eased following and a blend of the neighbouring frame.
// Two of them on this page: the DIVE (façade → the level-2 veranda → through the sliding glass into the living room) and
// the BUILD (the living room furnishes itself; "Why Barbados" in its sky, then the enquiry pane in the glass).
// Media contract (public/projects/solaire/README.md): <dir>/manifest.json = { frames, fps, res: "hd"|"fr", stages?: [share…] }
// and <dir>/<res>/0001.webp …. Phones upright (≤ 760 px, Parts.tsx usePortrait): <dir>/manifest.m916.json = the same plus
// dir/md → <dir>/m916/v1/hd (1080 × 1920, phones ≥ 428 css px) and <dir>/m916/v1/md (720 × 1280); the 16:9 files are untouched. Without a manifest the section shows its designed empty slot and still runs its captions.
import { useEffect, useRef, useState } from 'react';
import { MEDIA, HOME } from './content';
import { Edge, Slot, m916Hd, usePortrait } from './Parts';
import s from './solaire.module.css';

export type Stage = { from: number; eyebrow: string; title: string; text: string };
export type Film = { id: string; dir: string; label: string; stages: Stage[] };
type Manifest = { frames: number; fps?: number; res?: 'hd' | 'fr'; stages?: number[]; sharpness?: number[]; dir?: string; md?: string; m916?: boolean };
const REST_MS = 200, AHEAD = 6;   // at rest: glide forward to the sharpest of the next AHEAD frames (as the opening)

// Captions from the storyboard; the glass width is the plan's (SHEETS 105). `from` is a share of the film; a manifest's
// `stages` overrides the shares once the real take's timing is known.
export const DIVE: Film = { id: 'dive', dir: 'dive', label: 'Into the suite: from the façade onto the level-2 veranda and through the sliding glass', stages: [
 { from: 0, eyebrow: `Level ${HOME.floor} · the west front`, title: 'A veranda the full width of the home.', text: 'Keep scrolling, and come closer.' },
 { from: .55, eyebrow: `Suite ${HOME.id} · living room`, title: `${HOME.glass} of sliding glass.`, text: 'And the living room behind it, open to the sea.' },
] };
export const BUILD: Film = { id: 'build', dir: 'build', label: 'The living room furnishes itself while the camera stays still', stages: [
 { from: 0, eyebrow: 'Living and dining', title: 'An empty room, open to the sea.', text: 'Keep scrolling. The room is furnished in front of you.' },
] };

export default function ScrollFilm({ film, over, top = 'deep', bottom = 'ivory' }: { film: Film; over?: React.ReactNode; top?: 'ivory' | 'deep' | 'sand' | 'sea'; bottom?: 'ivory' | 'deep' | 'sand' }) {
 const { id, dir, stages } = film;
 const root = useRef<HTMLElement>(null);
 const canvas = useRef<HTMLCanvasElement>(null);
 const bar = useRef<HTMLSpanElement>(null);
 const [stage, setStage] = useState(0);
 const [man, setMan] = useState<Manifest | null | undefined>(undefined);   // undefined: asking; null: no media yet
 const portrait = usePortrait();

 useEffect(() => {
  if (portrait === undefined) return;
  let gone = false;
  fetch(`${MEDIA}/${dir}/${portrait ? 'manifest.m916.json' : 'manifest.json'}`).then(r => r.ok ? r.json() : null).then(m => { if (!gone) setMan(m && m.frames > 0 ? { ...m, m916: portrait } : null); }).catch(() => { if (!gone) setMan(null); });
  return () => { gone = true; };
 }, [dir, portrait]);

 useEffect(() => {
  const el = root.current;
  if (!el || man === undefined) return;
  const shares = stages.map((st, i) => man?.stages?.[i] ?? st.from);
  const cv = canvas.current, ctx = cv?.getContext('2d');
  const N = man?.frames ?? 0, res = man?.m916 ? (m916Hd() ? man.dir : man.md) ?? 'm916/v1/md' : man?.res ?? 'hd';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const imgs: HTMLImageElement[] = [];
  let cur = 0, target = 0, raf = 0, live = true, shown = -1, moved = 0, snapped = true;
  const sharp = man?.sharpness?.length === N ? man.sharpness : null;
  const ok = (i?: HTMLImageElement) => !!i && i.complete && i.naturalWidth > 0;
  const near = (k: number) => { for (let d = 0; d < 40; d++) { if (ok(imgs[k - d])) return imgs[k - d]; if (ok(imgs[k + d])) return imgs[k + d]; } return null; };
  const draw = (f: number) => {
   if (!ctx || !cv || !N) return;
   const a = Math.floor(f), b = Math.min(N - 1, a + 1), u = f - a, im = near(a);
   if (!im) return;
   const key = a + Math.round(u * 20) / 100;
   if (key === shown) return; shown = key;
   if (cv.width !== im.naturalWidth) { cv.width = im.naturalWidth; cv.height = im.naturalHeight; }
   ctx.globalAlpha = 1; ctx.drawImage(im, 0, 0, cv.width, cv.height);
   if (u > .01 && ok(imgs[b])) { ctx.globalAlpha = u; ctx.drawImage(imgs[b], 0, 0, cv.width, cv.height); ctx.globalAlpha = 1; }   // the neighbour frame, blended
  };
  const read = () => {
   const r = el.getBoundingClientRect();
   const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
   target = p * Math.max(0, N - 1);
   if (bar.current) bar.current.style.transform = `scaleX(${p})`;
   el.toggleAttribute('data-done', p >= .97);
   el.toggleAttribute('data-why', p >= .04 && p < .46);   // the first half: the overlay text in the sky
   el.toggleAttribute('data-end', p >= .5);               // from half way: the enquiry pane may arrive
   let n = 0; shares.forEach((f, i) => { if (p >= f) n = i; }); setStage(n);
   moved = performance.now(); snapped = false;
  };
  const tick = () => {
   if (!live) return;
   // scrolling has stopped: never rest on a blend or a motion-blurred frame; glide on to the sharpest whole frame just ahead
   if (!snapped && performance.now() - moved > REST_MS) {
    snapped = true;
    if (N) {
     const f0 = Math.min(N - 1, Math.ceil(target - .001)), f1 = Math.min(N - 1, f0 + AHEAD);
     let best = f0;
     if (sharp) for (let k = f0; k <= f1; k++) if (sharp[k] > sharp[best] * 1.04) best = k;
     target = best;
    }
   }
   cur = still ? target : cur + (target - cur) * .14;
   if (snapped && Math.abs(target - cur) < .02) cur = target;
   draw(cur); raf = requestAnimationFrame(tick);
  };
  for (let i = 0; i < N; i++) { const im = new Image(); im.decoding = 'async'; im.src = `${MEDIA}/${dir}/${res}/${String(i + 1).padStart(4, '0')}.webp`; if (i === 0) im.onload = () => { shown = -1; draw(0); }; imgs.push(im); }
  read();
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', read);
  raf = requestAnimationFrame(tick);
  return () => { live = false; cancelAnimationFrame(raf); removeEventListener('scroll', read); removeEventListener('resize', read); imgs.forEach(i => { i.src = ''; }); };
 }, [man, dir, stages]);

 return <section ref={root} id={id} className={s.scrollFilm} data-m916={man?.m916 || undefined} aria-label={film.label}>
  <Edge side="top" tone={top} />
  <div className={s.pin}>
   <div className={s.frame}>
    {man ? <canvas ref={canvas} width={1920} height={1080} aria-label={film.label} />
     : <Slot name={film.label} file={`${dir}/manifest.json + ${dir}/hd/0001.webp …`} eyebrow="Scroll film · frames coming" quiet />}
   </div>
   {over ?? <div className={s.captions} aria-live="polite">
    {stages.map((st, i) => <div key={st.title} className={s.stage} data-on={i === stage || undefined} aria-hidden={i !== stage}>
     <p className={s.eyebrow}>{st.eyebrow}</p>
     <h2 className={s.stageTitle}>{st.title}</h2>
     <p className={s.stageText}>{st.text}</p>
    </div>)}
   </div>}
   <button type="button" className={s.skip} onClick={() => { const el = root.current; if (el) scrollTo({ top: el.getBoundingClientRect().bottom + scrollY - innerHeight, behavior: 'smooth' }); }}>Skip <span aria-hidden="true">↓</span></button>
   <span className={s.bar}><span ref={bar} /></span>
  </div>
  <Edge side="bottom" tone={bottom} />
 </section>;
}
