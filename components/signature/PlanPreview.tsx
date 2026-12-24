'use client';
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { MEDIA, PLAN_TITLES } from './content';
import { follow, openFilm, type ScrollFilm } from '@/components/films/scrollFilm';
import { FEEL, PLAN_OF, PRECISION, THAT, TRANSFORMED, VISUALS } from './outlines';
import { useUpright } from './upright';
import s from './signature.module.css';

const unit = (v: number) => Math.max(0, Math.min(1, v));
const Letters = ({ o, solid }: { o: { w: number; d: string }; solid?: boolean }) => <svg viewBox={`-12 -800 ${o.w + 24} 1040`} data-solid={solid || undefined}><path d={o.d} /></svg>;
// each title's lines and their words; still = solid from the start, the others fill one after the other
const WORDS: Record<string, { o: { w: number; d: string }; still?: boolean }[][]> = {
 p1: [[{ o: PRECISION }, { o: PLAN_OF }]], p2: [[{ o: TRANSFORMED }], [{ o: VISUALS }]], p3: [[{ o: THAT, still: true }, { o: FEEL }]],
};

// the two clips and what they are drawn on: the drawing (17 s) and the home (13 s). Phones have the same walk in an upright frame.
const WIDE = { dir: '/plan', drawing: '/plan/forest-drawing-srgb.mp4', gallery: '/plan/forest-gallery.mp4', cover: '/plan/crescent-forest-plain.png', w: 1920, h: 1080, fps: 24, last: 311 };
const UPRIGHT = { dir: '/plan-m916', drawing: '/plan-m916/drawing/film-md-h264.mp4', gallery: '/plan-m916/gallery/film-md-h264.mp4', cover: '/plan-m916/start.webp', w: 720, h: 1280, fps: 25, last: 324 };

export default function PlanPreview({ still = false }: { still?: boolean }) {
 const root = useRef<HTMLElement>(null);
 const up = useUpright(), clip = up ? UPRIGHT : WIDE;
 const drawing = useRef<HTMLVideoElement>(null);
 const film = useRef<HTMLVideoElement>(null);
 const canvas = useRef<HTMLCanvasElement>(null);

 useEffect(() => {
  // The intro above us changes height when its frame manifest arrives.
  const section = location.hash === '#technology' ? document.getElementById('technology') : root.current;
  if (!section || !['#technology', '#plan'].includes(location.hash)) return;
  const hash = location.hash;
  const controller = new AbortController();
  const align = () => {
   if (!controller.signal.aborted && location.hash === hash) {
    section.scrollIntoView({ block: 'start', behavior: 'instant' });
   }
  };
  const layout = new ResizeObserver(align);
  const stop = () => { layout.disconnect(); controller.abort(); };
  for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange']) {
   window.addEventListener(event, stop, { passive: true, signal: controller.signal });
  }
  window.addEventListener('load', align, { signal: controller.signal });
  layout.observe(document.body);
  return stop;
 }, []);

 useEffect(() => {
  const section = root.current, plan = drawing.current, room = film.current, cv = canvas.current;
  const ctx = cv?.getContext('2d');
  if (up === undefined || !section || !plan || !room || !cv || !ctx) return;
  let seconds = 0, raf = 0;
  // Both clips as frame-by-frame films (film.ts); the two videos are used where the browser cannot do that.
  let live = true, mode: 'wait' | 'films' | 'videos' = 'wait', films: ScrollFilm[] = [], eased = NaN, loop = 0, shown = '';
  let unfollow: (() => void)[] = [];
  const clips = [plan, room];
  const titles = PLAN_TITLES.map(c => ({ ...c, el: section.querySelector<HTMLElement>(`[data-cap='${c.id}']`) }));

  // Coalesce scroll events while the decoder is busy. Keep the previous
  // picture visible across the cut until the next clip has a decoded frame.
  const sync = () => {
   const inRoom = seconds >= 17 - .5 / 30;
   const active = inRoom ? room : plan;
   const fps = inRoom ? clip.fps : 30;
   const local = inRoom ? seconds - 17 : seconds;
   const last = inRoom ? clip.last : 509;
   const target = Math.min(last, Math.round(local * fps)) / fps;
   if (active.readyState < 1 || active.seeking) return;
   const distance = Math.abs(active.currentTime - target);
   // Show a completed seek before starting another during continuous scrolling.
   if (active.readyState >= 2 && distance < .2) {
    room.style.opacity = inRoom ? '1' : '0';
   }
   if (distance > .005) active.currentTime = target + .002;
  };
  const place = () => { const rect = section.getBoundingClientRect(); return -rect.top * 30 / Math.max(1, rect.height - plan.clientHeight); };
  const drawFilms = () => {
   const inRoom = seconds >= 17 - .5 / 30, f = inRoom ? Math.min(clip.last, Math.max(0, Math.round((seconds - 17) * clip.fps))) : Math.min(509, Math.round(seconds * 30));
   films[0].seek(inRoom ? 509 : f); films[1].seek(inRoom ? f : 0);
   const shot = films[inRoom ? 1 : 0].shot(f), key = shot ? `${inRoom}${shot.i}/${shot.tier}` : '';
   if (!shot || key === shown) return;
   shown = key; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(shot.im, 0, 0, cv.width, cv.height);
  };
  // the films follow the scroll with the same soft ease as the island; the loop rests once they have caught up
  const tick = () => {
   if (!live) return;
   const to = place(), d = to - eased; eased = Number.isNaN(eased) || Math.abs(d) < .002 ? to : eased + d * .22;
   const here = to > -4 && to < 34; if (!here) eased = to;
   update(); drawFilms();
   loop = here ? requestAnimationFrame(tick) : 0;
  };
  const update = () => {
   raf = 0;
   const at = mode === 'films' ? eased : place();   // not clamped: the first title rises while the plan is still arriving
   seconds = Math.min(30, Math.max(0, at));
   // Keep the exact sRGB plan at the join, including after a reverse seek.
   section.style.setProperty('--plan-cover', String(Math.max(0, 1 - seconds / .12)));
   // Match the site grid at the top, then clear it during the descent.
   section.style.setProperty('--plan-grid', String(Math.max(0, Math.min(1, (8 - seconds) / 4))));
   for (const c of titles) if (c.el) {
    c.el.style.setProperty('--in', unit((at - c.from) / .8).toFixed(3));
    c.el.style.setProperty('--out', unit((at - c.to + .5) / .5).toFixed(3));
    if (c.white) c.el.style.setProperty('--white', unit((seconds - c.white[0]) / (c.white[1] - c.white[0])).toFixed(3));
    c.el.style.setProperty('--fill', unit((seconds - c.fill[0]) / (c.fill[1] - c.fill[0])).toFixed(3));
   }
   if (mode !== 'videos') return;
   if (seconds >= 8 && !room.hasAttribute('src')) {
    room.src = MEDIA + clip.gallery;
   }
   sync();
  };
  const schedule = () => {
   if (mode === 'films') { if (!loop) loop = requestAnimationFrame(tick); }
   else if (!raf) raf = requestAnimationFrame(update);
  };
  const nearby = new IntersectionObserver(entries => {
   if (entries.some(entry => entry.isIntersecting)) {
    nearby.disconnect();
    plan.preload = 'auto';
    schedule();
   }
  }, { rootMargin: '400% 0px' });
  const big = Math.max(innerWidth, innerHeight * 16 / 9) * Math.min(devicePixelRatio || 1, 2) > 1500;
  Promise.all([openFilm(`${MEDIA}/scroll-v1${clip.dir}-drawing`, big && !up), openFilm(`${MEDIA}/scroll-v1${clip.dir}-gallery`, big && !up)]).then(got => {
   if (!live || !got[0] || !got[1]) {
    got.forEach(f => f?.close());
    if (live) { mode = 'videos'; plan.src = MEDIA + clip.drawing; nearby.observe(section); schedule(); }
    return;
   }
   films = got as ScrollFilm[]; mode = 'films'; unfollow = films.map(f => follow(f, section)); schedule();
  });
  schedule();

  for (const clip of clips) {
   clip.addEventListener('loadedmetadata', schedule);
   clip.addEventListener('loadeddata', sync);
   clip.addEventListener('seeked', sync);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  return () => {
   live = false; unfollow.forEach(f => f()); films.forEach(f => f.close()); cancelAnimationFrame(loop);
   nearby.disconnect();
   cancelAnimationFrame(raf);
   for (const clip of clips) {
    clip.removeEventListener('loadedmetadata', schedule);
    clip.removeEventListener('loadeddata', sync);
    clip.removeEventListener('seeked', sync);
   }
   window.removeEventListener('scroll', schedule);
   window.removeEventListener('resize', schedule);
   for (const c of clips) c.removeAttribute('src');
  };
 }, [still, up, clip]);

 const skip = () => { const to = root.current?.nextElementSibling; if (to) scrollTo({ top: (to.querySelector('section') ?? to).getBoundingClientRect().top + scrollY, behavior: 'smooth' }); };   // on to the home selector

 if (still) return <section id="plan" ref={root} className={`${s.forest} ${s.planStill}`} aria-label="The Crescent floor plan">
  <Image src={MEDIA + '/plan/crescent-forest-plain.png'} width={2048} height={1152} unoptimized
   style={{ display: 'block', width: '100%', height: 'auto', background: 'var(--forest)' }}
   alt="The Crescent penthouse floor plan showing the entrance gallery, living room, terrace and infinity pool." />
 </section>;

 return <section id="plan" ref={root} className={`${s.forest} ${s.planPrev}`} data-m916={up || undefined} aria-label="A plan becomes a home">
  <div className={s.planPrevStage}>
   <video ref={drawing} className={s.planPrevFrame} muted playsInline preload="metadata"
    aria-label="A blueprint takes shape in three dimensions" />
   <video ref={film} className={s.planPrevFrame} muted playsInline preload="auto"
    aria-label="The drawing becomes a furnished penthouse overlooking Dubai" />
   <canvas ref={canvas} width={clip.w} height={clip.h} className={s.planCanvas} aria-hidden="true" />
   <Image src={MEDIA + clip.cover} alt="" unoptimized fill loading="lazy"
    style={{ objectFit: up ? 'cover' : 'contain', background: 'var(--forest)', opacity: 'var(--plan-cover, 1)', pointerEvents: 'none' }} />
   <div className={s.planCaps}>
    {PLAN_TITLES.map(c => <div key={c.id} className={s.cap} data-cap={c.id}>
     <p className={`${s.capTitle} ${s.planFill}`} role="img" aria-label={c.title.join(' ')}>{WORDS[c.id].map((line, i) => <span key={i} style={{ ['--i' as string]: i }}><b>
      {line.map(({ o, still }, j) => still ? <Letters key={j} o={o} solid /> : <i key={j} style={{ ['--f' as string]: `clamp(0, var(--fill, 0) * ${Math.max(WORDS[c.id].length, line.filter(w => !w.still).length)} - ${i + line.slice(0, j).filter(w => !w.still).length}, 1)` }}><Letters o={o} /><Letters o={o} solid /></i>)}
     </b></span>)}</p>
    </div>)}
   </div>
   <button type="button" className={s.skip} onClick={skip}>Skip</button>
  </div>
 </section>;
}
