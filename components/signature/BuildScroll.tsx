'use client';
// Scroll 3 · The room furnishes itself (Expertise): camera locked, an empty penthouse salon with its curtains
// closed → carpet, sofas, table, fireplace, chairs, daybed, painting, olive tree, brass mobile → the curtains part on the sunset.
// The same principle as Scroll 1 (a take cut into frames, drawn on a canvas by scroll position), played slowly: SLOW svh of
// scroll per second of film. Media contract (public/projects/signature/README.md): build/manifest.json = { frames, fps, sets }
// + build/<set>/0001.webp… Without a manifest the section is left out.
// Over it the campaign film's message in three beats: the pieces are sketched before they land (experience), each gets a check with its reason
// (what works, what sells), and the open room ends on see, want, yes. All drawing follows --u, the scroll's place in the film in seconds.
import { useEffect, useRef, useState } from 'react';
import { BUILD, MEDIA } from './content';
import BuildStory from './BuildStory';
import { follow, openFilm, type ScrollFilm } from '@/components/films/scrollFilm';
import { useUpright } from './upright';
import s from './signature.module.css';

type Manifest = { frames: number; fps: number; sets: Record<string, [number, number]>; upright?: boolean };
// Phones: the same furnishing in an upright frame. There the pieces arrive faster, so the scroll goes slower through them: the page's second → the film's second.
const PACE = [[0, 0], [.8, .3], [2, .95], [6, 3.4], [7.3, 4.65], [9.7, 9], [10, 10]] as const;
const paced = (u: number) => { const k = Math.max(1, PACE.findIndex(p => p[0] >= u)), [a, x] = PACE[k - 1], [b, y] = PACE[k]; return x + (y - x) * Math.min(1, (u - a) / (b - a)); };
const SLOW = 62;     // svh of scroll per second of film (Scroll 1 runs at 42): furnishing reads better slowly
const HOLD = 150;    // svh the furnished room is held before the pin lets go

export default function BuildScroll() {
 const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), bar = useRef<HTMLSpanElement>(null);
 const up = useUpright();
 const [man, setMan] = useState<Manifest | null | undefined>(undefined);

 useEffect(() => {
  if (up === undefined) return;
  let gone = false;
  if (up && typeof VideoDecoder !== 'undefined') { setMan({ frames: 601, fps: 60, sets: {}, upright: true }); return; }   // the upright film has no pictures to fall back on
  fetch(`${MEDIA}/build/manifest.json`).then(r => r.ok ? r.json() : null).then(m => { if (!gone) setMan(m && m.frames > 0 ? m : null); }).catch(() => { if (!gone) setMan(null); });
  return () => { gone = true; };
 }, [up]);

 useEffect(() => {
  const el = root.current, cv = canvas.current;
  if (!el || !cv || !man) return;
  const ctx = cv.getContext('2d'); if (!ctx) return;
  const N = man.frames, fps = man.fps, dur = (N - 1) / fps, tall = !!man.upright;
  const set = man.sets.md && Math.max(innerWidth, innerHeight * 16 / 9) * Math.min(devicePixelRatio || 1, 2) <= 1500 ? 'md' : 'hd';
  el.style.setProperty('--len', `${dur * SLOW + HOLD + 100}svh`);
  const imgs: (HTMLImageElement | undefined)[] = new Array(N), ready = new Uint8Array(N);
  let u = 0, su = 0, lastU = -1, live = true, cur = 0, target = 0, shown = -1, raf = 0, started = false, next = 0;
  const order: number[] = [], seen = new Uint8Array(N);
  for (const step of [32, 16, 8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!seen[i]) { seen[i] = 1; order.push(i); }
  if (!seen[N - 1]) order.splice(1, 0, N - 1);
  const pump = () => {
   if (!live || next >= order.length) return;
   const i = order[next++], im = new Image();
   im.decoding = 'async';
   im.onload = () => { ready[i] = 1; if (i === 0 || Math.abs(i - cur) < 40) shown = -1; pump(); };
   im.onerror = () => pump();
   im.src = `${MEDIA}/build/${set}/${String(i + 1).padStart(4, '0')}.webp`; imgs[i] = im;
  };
  // the frames are asked for only when the section comes near (it sits far down the page)
  const start = () => { if (started) return; started = true; for (let k = 0; k < 6; k++) pump(); };
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { start(); io.disconnect(); } }, { rootMargin: '150% 0px' });
  // the film where the browser can play it frame by frame, else the pictures
  let film: ScrollFilm | null = null, unfollow = () => {};
  openFilm(`${MEDIA}/scroll-v1/${tall ? 'build-m916' : 'build'}`, !tall && set === 'hd').then(f => { if (!live) return f?.close(); if (!f) { if (tall) wide(); else io.observe(el); return; } film = f; unfollow = follow(f, el); });

  // a browser that cannot play the upright film gets the wide one
  const wide = () => { fetch(`${MEDIA}/build/manifest.json`).then(r => r.ok ? r.json() : null).then(m => { if (live) setMan(m); }).catch(() => {}); };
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
  };
  const read = () => {
   const r = el.getBoundingClientRect(), vh = innerHeight, y = Math.max(0, -r.top);
   const t = Math.min(dur, y / (SLOW * vh / 100));
   target = (tall ? paced(t) : t) * fps;
   const on = r.top < vh * .45 && r.bottom > vh * .5;   // the section fills the screen
   u = y / (SLOW * vh / 100);   // runs on while the furnished room is held
   for (const c of BUILD.captions) el.querySelector(`[data-cap='${c.id}']`)?.toggleAttribute('data-on', on && u >= c.from && u <= c.to);
   el.toggleAttribute('data-done', y >= r.height - vh - 4);
   if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, y / Math.max(1, r.height - vh))})`;
  };
  const tick = () => {
   if (!live) return;
   const d = target - cur; cur = Math.abs(d) < .02 ? target : cur + d * .2;
   su = Math.abs(u - su) < .004 ? u : su + (u - su) * .2; if (su !== lastU) { el.style.setProperty('--u', su.toFixed(3)); lastU = su; }
   draw(Math.round(Math.min(N - 1, Math.max(0, cur))));
   raf = requestAnimationFrame(tick);
  };
  const onScroll = () => read(), onSize = () => { size(); read(); };
  size(); read(); cur = target; su = u; tick();
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onSize);
  return () => { live = false; io.disconnect(); unfollow(); film?.close(); cancelAnimationFrame(raf); removeEventListener('scroll', onScroll); removeEventListener('resize', onSize); };
 }, [man]);

 const skip = () => { const el = root.current; if (el) scrollTo({ top: el.getBoundingClientRect().bottom + scrollY - innerHeight * .2, behavior: 'smooth' }); };

 if (man === null) return null;
 return <section ref={root} className={s.build} data-m916={man?.upright || undefined} aria-label="The room furnishes itself">
  <div className={s.stage}>
   <canvas ref={canvas} className={s.canvas} aria-hidden="true" />
   <BuildStory upright={!!man?.upright} />
   <button type="button" className={s.skip} onClick={skip}>Skip</button>
   <span className={s.bar}><span ref={bar} /></span>
  </div>
 </section>;
}
