// The picture of a pinned scroll section: draws frame f (a fraction: the neighbour is blended in) of a take on a canvas.
// It plays the film /projects/scroll/<film>/ (scrollFilm.ts); a browser that cannot play a film frame by frame gets the same
// frames as pictures (`picture`), a few at a time and only when the section comes near.
import { follow, openFilm, type ScrollFilm } from './scrollFilm';

const FILMS = '/projects/scroll';
type Shown = { im: CanvasImageSource; w: number; h: number; i: number; tier: number };
export type ScrollFrames = { draw(cx: CanvasRenderingContext2D, f: number): void; get(i: number): Shown | null; exact(i: number): Shown | null; close(): void };

/** big: the screen has more pixels than the 1280 px copy.  first: the page opens on this film; its first frame comes as a picture at once.
 *  changed: a sharper or nearer picture has arrived (for a page that draws only while it scrolls) */
export function scrollFrames({ film: name, el, frames: N, big, picture, first, changed }: { film: string; el: Element; frames: number; big: boolean; picture: (i: number) => string; first?: boolean; changed?: () => void }): ScrollFrames {
 let film: ScrollFilm | null = null, unfollow = () => {}, live = true, shown = '', tell = 0;
 const imgs: HTMLImageElement[] = [];
 const ok = (i?: HTMLImageElement) => !!i && i.complete && i.naturalWidth > 0;
 const load = (i: number, then?: () => void) => { const im = imgs[i] ?? new Image(); if (imgs[i]) { then?.(); return im; } im.decoding = 'async'; im.onload = () => { changed?.(); then?.(); }; im.onerror = () => then?.(); imgs[i] = im; im.src = picture(i); return im; };
 if (first) { const im = new Image(); im.fetchPriority = 'high'; im.onload = () => changed?.(); imgs[0] = im; im.src = picture(0); }
 const pictures = () => {
  const order: number[] = [], seen = new Set<number>(); let next = 0;
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
  const pump = () => { if (live && next < order.length) load(order[next++], pump); };
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); for (let k = 0; k < 6; k++) pump(); } }, { rootMargin: '250% 0px' });
  io.observe(el); unfollow = () => io.disconnect();
 };
 openFilm(`${FILMS}/${name}`, big).then(f => {
  if (!live) return f?.close();
  if (!f) return pictures();
  film = f; unfollow = follow(f, el); changed?.();
  // the decoder has no event for "a new picture": a page that rests asks a few times a second while the section is near
  if (changed) tell = window.setInterval(() => { if (f.near) changed(); }, 120);
 });
 const still = (k: number, i: number): Shown => ({ im: imgs[k], w: imgs[k].naturalWidth, h: imgs[k].naturalHeight, i: k, tier: -1 });
 const get = (i: number): Shown | null => {
  i = Math.max(0, Math.min(N - 1, i));
  if (film) { film.seek(i); const s = film.shot(i); if (s) return { im: s.im, w: s.im.width, h: s.im.height, i: s.i, tier: s.tier }; }
  for (let d = 0; d < N; d++) { if (ok(imgs[i - d])) return still(i - d, i); if (ok(imgs[i + d])) return still(i + d, i); }
  return null;
 };
 const exact = (i: number): Shown | null => { if (film) { const s = film.shot(i); return s && s.i === i ? { im: s.im, w: s.im.width, h: s.im.height, i, tier: s.tier } : null; } return ok(imgs[i]) ? still(i, i) : null; };
 return {
  get, exact,
  draw(cx, f) {
   const a = Math.floor(f), s = get(a); if (!s) return;
   const u = Math.round((f - a) * 20) / 20, n = u > 0 && s.i === a && a + 1 < N ? exact(a + 1) : null, mix = n && n.tier === s.tier ? u : 0, key = `${s.i}/${s.tier}/${mix}`;
   if (key === shown) return; shown = key;
   const cv = cx.canvas, z = film?.size ?? { w: s.w, h: s.h };
   if (cv.width !== z.w || cv.height !== z.h) { cv.width = z.w; cv.height = z.h; }
   cx.globalAlpha = 1; cx.drawImage(s.im, 0, 0, z.w, z.h);
   if (mix) { cx.globalAlpha = mix; cx.drawImage(n!.im, 0, 0, z.w, z.h); cx.globalAlpha = 1; }
  },
  close() { live = false; clearInterval(tell); unfollow(); film?.close(); imgs.forEach(i => { i.onload = i.onerror = null; i.src = ''; }); },
 };
}
/** does this screen show more than 1280 pixels across the picture? */
export const wideScreen = () => Math.max(innerWidth, innerHeight * 16 / 9) * Math.min(devicePixelRatio || 1, 2) > 1280;
